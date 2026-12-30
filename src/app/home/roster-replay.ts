import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

import { BuildStage, ShiftType, Step } from '../core/models';
import { Language } from '../i18n/language';
import { CellMap, tallies, withChanges } from '../roster/cells';
import { playSteps, prefersStillness } from '../roster/replay';
import { RosterGrid } from '../roster/roster-grid';
import sample from './sample-roster.json';

@Component({
  selector: 'app-roster-replay',
  imports: [RosterGrid],
  template: `
    @let text = language.text();
    <div class="bar">
      <p>
        <strong>{{ language.month(month) }}</strong>
        <span>{{ stage() ? text.roster.stage[stage()!] : text.home.replayNote }}</span>
      </p>
      <button type="button" class="link-button" [disabled]="stage() !== null" (click)="play()">
        {{ text.home.replay }}
      </button>
    </div>
    <app-roster-grid
      [month]="month"
      [employees]="employees"
      [shiftTypes]="shiftTypes"
      [cells]="cells()"
      [tallies]="tallies()"
      [fresh]="touched()"
      [settled]="stage() === null"
    />
  `,
  styleUrl: './roster-replay.css',
})
export class RosterReplay {
  protected readonly language = inject(Language);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly stopped = new AbortController();

  protected readonly month = sample.month;
  protected readonly employees = sample.employees;
  protected readonly shiftTypes = sample.shift_types as ShiftType[];
  private readonly steps = sample.steps as Step[];
  private readonly finished = withChanges(
    new Map(),
    this.steps.flatMap((step) => step.changes),
  );

  protected readonly cells = signal<CellMap>(this.finished);
  protected readonly touched = signal<ReadonlySet<string>>(new Set());
  protected readonly stage = signal<BuildStage | null>(null);
  protected readonly tallies = computed(() => tallies(this.cells(), this.shiftTypes));

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersStillness()) {
        return;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            void this.play();
          }
        },
        { threshold: 0.3 },
      );
      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    destroyRef.onDestroy(() => this.stopped.abort());
  }

  protected async play(): Promise<void> {
    await playSteps(
      new Map(),
      this.steps,
      ({ cells, stage, touched }) => {
        this.cells.set(cells);
        this.stage.set(stage);
        this.touched.set(touched);
      },
      this.stopped.signal,
    );
    this.stage.set(null);
    this.touched.set(new Set());
  }
}
