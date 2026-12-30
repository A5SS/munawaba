import { Component, inject } from '@angular/core';

import { Language } from '../i18n/language';

@Component({
  selector: 'app-question-list',
  template: `
    @for (question of language.text().home.questions; track $index) {
      <details name="questions" [open]="$first">
        <summary>{{ question[0] }}</summary>
        <p>{{ question[1] }}</p>
      </details>
    }
  `,
  styleUrl: './question-list.css',
})
export class QuestionList {
  protected readonly language = inject(Language);
}
