import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { LAW_URL } from '../ui/law';
import { RosterReplay } from './roster-replay';
import { TOOLS } from './tools';

@Component({
  selector: 'app-home-page',
  imports: [RosterReplay, RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  protected readonly language = inject(Language);
  protected readonly lawUrl = LAW_URL;
  protected readonly tools = TOOLS;
  protected readonly screens = computed(() => `screens/${this.language.code()}`);
}
