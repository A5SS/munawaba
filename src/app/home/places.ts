import { Component, inject, signal } from '@angular/core';

import { Language } from '../i18n/language';
import { Photo } from './photo';

@Component({
  selector: 'app-places',
  imports: [Photo],
  template: `
    @let home = language.text().home;
    @for (photo of photos; track photo) {
      <app-photo [name]="photo" [class.shown]="current() === $index" />
    }
    <div class="page">
      <h2>{{ home.sectorsTitle }}</h2>
      <ul>
        @for (sector of home.sectors; track $index) {
          <li>
            <button
              type="button"
              [attr.aria-expanded]="current() === $index"
              (click)="current.set($index)"
              (pointerenter)="current.set($index)"
              (focus)="current.set($index)"
            >
              {{ sector[0] }}
            </button>
            <p [hidden]="current() !== $index">{{ sector[1] }}</p>
          </li>
        }
      </ul>
    </div>
  `,
  styleUrl: './places.css',
})
export class Places {
  protected readonly language = inject(Language);

  protected readonly photos = ['nurses', 'hotel', 'factory', 'control'];
  protected readonly current = signal(0);
}
