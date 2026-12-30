import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { ProductTour } from './product-tour';
import { QuestionList } from './question-list';
import { RosterReplay } from './roster-replay';
import { RulesTable } from './rules-table';
import { TOOLS } from './tools';

@Component({
  selector: 'app-home-page',
  imports: [ProductTour, QuestionList, RosterReplay, RouterLink, RulesTable],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  protected readonly language = inject(Language);
  protected readonly tools = TOOLS;
  protected readonly screens = computed(() => `screens/${this.language.code()}`);
}
