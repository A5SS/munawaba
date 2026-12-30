import { computed, DestroyRef, effect, inject, Service, signal, untracked } from '@angular/core';

import { ApiProblem } from '../core/api';
import { currentMonth, shiftMonth } from '../core/calendar';
import { BuildResult, BuildStage, Decision, Roster, ShiftRequest, Team } from '../core/models';
import { Pulse } from '../core/pulse';
import { Session } from '../core/session';
import { SupervisorApi } from '../core/supervisor-api';
import { CellMap, cellsFrom, changedKeys, tallies } from './cells';
import { playSteps, prefersStillness } from './replay';

const HIGHLIGHT_TIME = 6000;
const MONTHS_AHEAD = 11;

@Service({ autoProvided: false })
export class RosterStore {
  private readonly api = inject(SupervisorApi);
  private readonly pulse = inject(Pulse);
  private readonly session = inject(Session);
  private replaying?: AbortController;
  private highlightTimer?: ReturnType<typeof setTimeout>;

  readonly month = signal(shiftMonth(currentMonth(), 1));
  readonly team = signal<Team | null>(null);
  readonly roster = signal<Roster | null>(null);
  readonly requests = signal<ShiftRequest[]>([]);
  readonly cells = signal<CellMap>(new Map());
  readonly fresh = signal<ReadonlySet<string>>(new Set());
  readonly stage = signal<BuildStage | null>(null);
  readonly lastBuild = signal<Pick<BuildResult, 'milliseconds' | 'steps'> | null>(null);
  readonly busy = signal(false);
  readonly problem = signal<ApiProblem | null>(null);

  readonly tallies = computed(() => tallies(this.cells(), this.team()?.shift_types ?? []));
  readonly pending = computed(() =>
    this.requests().filter((request) => request.status === 'pending'),
  );
  readonly hasPrevious = computed(() => this.month() > currentMonth());
  readonly hasNext = computed(() => this.month() < shiftMonth(currentMonth(), MONTHS_AHEAD));

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.pulse.follow(destroyRef);
    destroyRef.onDestroy(() => {
      this.replaying?.abort();
      clearTimeout(this.highlightTimer);
    });

    effect(() => {
      const version = this.pulse.version();
      const known = untracked(this.roster)?.version ?? Infinity;

      if (version > known && !untracked(this.busy)) {
        untracked(() => void this.refresh());
      }
    });

    effect(() => {
      if (this.pulse.connected() && untracked(this.problem)?.code === 'offline') {
        untracked(() => void this.refresh());
      }
    });
  }

  load(): Promise<boolean> {
    return this.run(async () => {
      const [team, roster, requests] = await this.fetchAll();
      this.team.set(team);
      this.requests.set(requests);
      this.showRoster(roster, false);
    });
  }

  refresh(): Promise<boolean> {
    return this.run(async () => {
      const [team, roster, requests] = await this.fetchAll();
      this.team.set(team);
      this.requests.set(requests);
      this.showRoster(roster, true);
    });
  }

  moveMonth(by: number): Promise<boolean> {
    this.month.update((month) => shiftMonth(month, by));
    this.lastBuild.set(null);

    return this.load();
  }

  build(): Promise<boolean> {
    return this.run(async () => {
      const result = await this.api.build(this.month());
      const locked = result.roster.assignments.filter((assignment) => assignment.locked);
      this.lastBuild.set(null);

      if (!prefersStillness()) {
        this.replaying = new AbortController();
        this.cells.set(cellsFrom(locked));
        await playSteps(
          this.cells(),
          result.steps,
          ({ cells, stage, touched }) => {
            this.cells.set(cells);
            this.stage.set(stage);
            this.fresh.set(touched);
          },
          this.replaying.signal,
        );
      }

      this.stage.set(null);
      this.fresh.set(new Set());
      this.showRoster(result.roster, false);
      this.lastBuild.set(result);
    });
  }

  skipReplay(): void {
    this.replaying?.abort();
  }

  publish(): Promise<boolean> {
    return this.change(() => this.api.publish(this.month()));
  }

  clear(): Promise<boolean> {
    this.lastBuild.set(null);

    return this.change(() => this.api.clear(this.month()));
  }

  setRamadan(from: string | null, to: string | null): Promise<boolean> {
    return this.change(() => this.api.setRamadan(this.month(), from, to));
  }

  setCell(employeeId: number, date: string, shiftTypeId: number | null): Promise<boolean> {
    return this.change(() => this.api.setCell(this.month(), employeeId, date, shiftTypeId));
  }

  editTeam(edit: () => Promise<unknown>): Promise<boolean> {
    return this.runThenRefresh(edit);
  }

  decide(requestId: number, decision: Decision): Promise<boolean> {
    return this.runThenRefresh(() => this.api.decide(requestId, decision));
  }

  restart(): Promise<boolean> {
    this.session.reset();
    this.lastBuild.set(null);

    return this.load();
  }

  private change(edit: () => Promise<Roster>): Promise<boolean> {
    return this.run(async () => {
      this.showRoster(await edit(), true);
      void this.pulse.check();
    });
  }

  private async runThenRefresh(edit: () => Promise<unknown>): Promise<boolean> {
    const done = await this.run(async () => {
      await edit();
    });

    return done && (await this.refresh());
  }

  private async run(work: () => Promise<void>): Promise<boolean> {
    this.busy.set(true);
    this.problem.set(null);

    try {
      await work();

      return true;
    } catch (failure) {
      this.stage.set(null);
      this.problem.set(failure instanceof ApiProblem ? failure : new ApiProblem('unexpected', 0));

      return false;
    } finally {
      this.busy.set(false);
    }
  }

  private fetchAll(): Promise<[Team, Roster, ShiftRequest[]]> {
    return Promise.all([this.api.team(), this.api.roster(this.month()), this.api.requests()]);
  }

  private showRoster(roster: Roster, highlight: boolean): void {
    const cells = cellsFrom(roster.assignments);

    if (highlight) {
      this.highlight(changedKeys(this.cells(), cells));
    }

    this.roster.set(roster);
    this.cells.set(cells);
  }

  private highlight(keys: Set<string>): void {
    if (keys.size === 0) {
      return;
    }

    clearTimeout(this.highlightTimer);
    this.fresh.set(keys);
    this.highlightTimer = setTimeout(() => this.fresh.set(new Set()), HIGHLIGHT_TIME);
  }
}
