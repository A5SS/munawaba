import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { BalanceChart } from './balance-chart';
import { Photo } from './photo';
import { ProductTour } from './product-tour';
import { QuestionList } from './question-list';
import { RosterReplay } from './roster-replay';
import { RulesTable } from './rules-table';

@Component({
  selector: 'app-home-page',
  imports: [BalanceChart, Photo, ProductTour, QuestionList, RosterReplay, RouterLink, RulesTable],
  templateUrl: './home-page.html',
  styleUrls: ['./home-page.css', './home-scenes.css'],
})
export class HomePage {
  protected readonly language = inject(Language);
  protected readonly sectorPhotos = ['nurses', 'hotel', 'factory', 'control'];
  protected readonly screens = computed(() => `screens/${this.language.code()}`);
}
