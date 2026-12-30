import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { CoverGame } from './cover-game';
import { DayHero } from './day-hero';
import { MonthScroll } from './month-scroll';
import { Photo } from './photo';
import { Places } from './places';
import { ProductTour } from './product-tour';
import { QuestionList } from './question-list';
import { RulesTable } from './rules-table';

@Component({
  selector: 'app-home-page',
  imports: [
    CoverGame,
    DayHero,
    MonthScroll,
    Photo,
    Places,
    ProductTour,
    QuestionList,
    RouterLink,
    RulesTable,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  protected readonly language = inject(Language);
  protected readonly dawn = computed(() => `photos/dawn-${this.language.code()}`);
}
