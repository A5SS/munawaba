import { computed, DestroyRef, effect, inject, Service, signal, untracked } from '@angular/core';

import { ApiProblem } from '../core/api';
import { today } from '../core/calendar';
import { MemberApi } from '../core/member-api';
import { MySchedule, NewRequest } from '../core/models';
import { Pulse } from '../core/pulse';

const HIGHLIGHT_TIME = 6000;

@Service({ autoProvided: false })
export class ScheduleStore {
  private readonly api = inject(MemberApi);
  private readonly pulse = inject(Pulse);
  private employeeId = 0;
  private month = '';
  private highlightTimer?: ReturnType<typeof setTimeout>;

  readonly schedule = signal<MySchedule | null>(null);
  readonly fresh = signal<ReadonlySet<string>>(new Set());
  readonly problem = signal<ApiProblem | null>(null);
  readonly busy = signal(false);
  readonly sent = signal(false);

  readonly shifts = computed(() => {
    const schedule = this.schedule();

    return (schedule?.assignments ?? []).filter(
      (assignment) => assignment.employee_id === schedule?.employee_id,
    );
  });

  readonly upcoming = computed(() => this.shifts().filter((shift) => shift.date >= today()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.pulse.follow(destroyRef);
    destroyRef.onDestroy(() => clearTimeout(this.highlightTimer));

    effect(() => {
      const version = this.pulse.version();
      const known = untracked(this.schedule)?.version ?? Infinity;

      if (version > known) {
        untracked(() => void this.refresh());
      }
    });

    effect(() => {
      if (this.pulse.connected() && untracked(this.problem)?.code === 'offline') {
        untracked(() => void this.refresh());
      }
    });
  }

  open(employeeId: number, month: string): Promise<void> {
    this.employeeId = employeeId;
    this.month = month;
    this.sent.set(false);
    this.fresh.set(new Set());

    return this.fetch(false);
  }

  refresh(): Promise<void> {
    return this.fetch(true);
  }

  async send(request: NewRequest): Promise<boolean> {
    return this.act(async () => {
      await this.api.request(this.employeeId, request);
      this.sent.set(true);
    });
  }

  async cancel(requestId: number): Promise<boolean> {
    return this.act(async () => {
      await this.api.cancel(this.employeeId, requestId);
      this.sent.set(false);
    });
  }

  private async act(work: () => Promise<void>): Promise<boolean> {
    this.busy.set(true);
    this.problem.set(null);

    try {
      await work();
      await this.refresh();
      void this.pulse.check();

      return true;
    } catch (failure) {
      this.report(failure);

      return false;
    } finally {
      this.busy.set(false);
    }
  }

  private async fetch(highlight: boolean): Promise<void> {
    const { employeeId, month } = this;

    try {
      const schedule = await this.api.schedule(employeeId, month);

      if (employeeId !== this.employeeId || month !== this.month) {
        return;
      }

      const before = new Map(this.shifts().map((shift) => [shift.date, shift.shift_type_id]));
      const wasPublished = this.schedule()?.published;
      this.schedule.set(schedule);
      this.problem.set(null);

      if (highlight && wasPublished) {
        this.highlightChanges(before);
      }
    } catch (failure) {
      this.report(failure);
    }
  }

  private highlightChanges(before: Map<string, number>): void {
    const after = new Map(this.shifts().map((shift) => [shift.date, shift.shift_type_id]));
    const changed = [...new Set([...before.keys(), ...after.keys()])].filter(
      (date) => before.get(date) !== after.get(date),
    );

    if (changed.length === 0) {
      return;
    }

    this.sent.set(false);
    clearTimeout(this.highlightTimer);
    this.fresh.set(new Set(changed));
    this.highlightTimer = setTimeout(() => this.fresh.set(new Set()), HIGHLIGHT_TIME);
  }

  private report(failure: unknown): void {
    this.problem.set(failure instanceof ApiProblem ? failure : new ApiProblem('unexpected', 0));
  }
}
