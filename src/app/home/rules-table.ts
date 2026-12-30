import { Component, inject } from '@angular/core';

import { Language } from '../i18n/language';
import { LAW_URL } from '../ui/law';

@Component({
  selector: 'app-rules-table',
  template: `
    @let home = language.text().home;
    <table>
      <thead>
        <tr>
          @for (title of home.rulesHead; track title) {
            <th scope="col">{{ title }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (rule of home.lawRules; track rule[0]) {
          <tr>
            <th scope="row">{{ rule[0] }}</th>
            <td>{{ rule[1] }}</td>
            <td class="source">{{ home.article(rule[2]) }}</td>
          </tr>
        }
      </tbody>
      <tbody class="settings">
        @for (rule of home.settingRules; track rule[0]) {
          <tr>
            <th scope="row">{{ rule[0] }}</th>
            <td>{{ rule[1] }}</td>
            <td class="source">{{ home.setting }}</td>
          </tr>
        }
      </tbody>
    </table>
    <p>
      {{ home.lawNote }}
      <a [href]="lawUrl" target="_blank" rel="noopener">{{ home.lawLink }}</a>
    </p>
  `,
  styleUrl: './rules-table.css',
})
export class RulesTable {
  protected readonly language = inject(Language);
  protected readonly lawUrl = LAW_URL;
}
