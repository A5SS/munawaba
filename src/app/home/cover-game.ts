import { Component, computed, inject, signal } from '@angular/core';

import { Language } from '../i18n/language';
import { DATES, EMPLOYEES, shiftOn, TALLIES } from './sample';

type Verdict = 'busy' | 'rest' | 'exempt' | 'more' | 'best';

const ABSENT = 10;
const OPEN_DATE = DATES[5];
const NEXT_DATE = DATES[6];
const FEWEST_NIGHTS = 4;

@Component({
  selector: 'app-cover-game',
  template: `
    @let home = language.text().home;
    <div class="words">
      <h2>{{ home.coverTitle }}</h2>
      <p>{{ home.coverLead }}</p>
      <div class="verdict" aria-live="polite" [class.good]="passes()" [class.bad]="!passes()">
        @if (answer(); as answer) {
          <strong>{{ answer[0] }}</strong>
          <p>{{ answer[1] }}</p>
        }
      </div>
    </div>
    <div class="board">
      <div class="line days" aria-hidden="true">
        <span></span>
        @for (date of dates; track date) {
          <span [class.open]="date === openDate">{{ language.weekday(date) }}</span>
        }
      </div>
      <div class="line absent">
        <span>{{ language.nameOf(absent) }}</span>
        @for (cell of cellsOf(absent.id); track $index) {
          <i [class]="cell.kind" [class.open]="cell.open">{{ cell.open ? '' : cell.name }}</i>
        }
      </div>
      @for (person of people; track person.id) {
        <button
          type="button"
          class="line"
          [attr.aria-pressed]="picked() === person.id"
          (click)="picked.set(person.id)"
        >
          <span>{{ language.nameOf(person) }}</span>
          @for (cell of cellsOf(person.id); track $index) {
            <i [class]="cell.kind" [class.open]="cell.open">{{ cell.name }}</i>
          }
        </button>
        @if (picked() === person.id && answer(); as answer) {
          <div class="reply" aria-hidden="true" [class.good]="passes()" [class.bad]="!passes()">
            <strong>{{ answer[0] }}</strong>
            <p>{{ answer[1] }}</p>
          </div>
        }
      }
    </div>
  `,
  styleUrl: './cover-game.css',
})
export class CoverGame {
  protected readonly language = inject(Language);

  protected readonly openDate = OPEN_DATE;
  protected readonly dates = DATES.slice(3, 8);
  protected readonly absent = EMPLOYEES.find((employee) => employee.id === ABSENT)!;
  protected readonly people = [2, 4, 12, 5, 7].map((id) =>
    EMPLOYEES.find((employee) => employee.id === id)!,
  );

  protected readonly picked = signal<number | null>(null);
  private readonly verdict = computed(() => {
    const id = this.picked();
    return id === null ? null : this.judge(id);
  });
  protected readonly passes = computed(() => ['best', 'more'].includes(this.verdict() ?? ''));
  protected readonly answer = computed(() => {
    const verdict = this.verdict();
    return verdict && this.language.text().home.coverAnswers[verdict];
  });

  protected cellsOf(id: number) {
    const names = this.language.text().home.shiftNames;

    return this.dates.map((date) => {
      const open = date === OPEN_DATE;
      const covers = open && id === this.picked() && this.passes();
      const kind = covers ? 'night' : (shiftOn(id, date)?.kind ?? 'off');

      return { open, kind, name: kind === 'off' ? '' : names[kind] };
    });
  }

  private judge(id: number): Verdict {
    const nights = TALLIES.get(id)?.nights ?? 0;
    const next = shiftOn(id, NEXT_DATE);

    if (shiftOn(id, OPEN_DATE)) {
      return 'busy';
    }

    if (nights === 0) {
      return 'exempt';
    }

    if (next && next.kind !== 'night') {
      return 'rest';
    }

    return nights === FEWEST_NIGHTS ? 'best' : 'more';
  }
}
