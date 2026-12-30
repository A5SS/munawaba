import { Component, inject, signal } from '@angular/core';

import { ApiProblem } from '../core/api';
import { RuleDraft } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { RuleText } from './rule-text';

@Component({
  selector: 'app-written-rules',
  providers: [RuleText],
  templateUrl: './written-rules.html',
  styleUrl: './forms.css',
})
export class WrittenRules {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  protected readonly ruleText = inject(RuleText);
  private readonly api = inject(SupervisorApi);

  protected readonly reading = signal(false);
  protected readonly drafts = signal<RuleDraft[] | null>(null);
  protected readonly unclear = signal<string[]>([]);
  protected readonly problem = signal<string | null>(null);

  protected async read(event: Event, text: string): Promise<void> {
    event.preventDefault();
    this.reading.set(true);
    this.problem.set(null);
    this.drafts.set(null);

    try {
      const { rules, unclear, remaining } = await this.api.readRules(text);
      this.drafts.set(rules);
      this.unclear.set(unclear);
      this.store.team.update((team) => team && { ...team, ai: { ...team.ai, remaining } });
    } catch (failure) {
      this.problem.set(failure instanceof ApiProblem ? failure.code : 'unexpected');
    } finally {
      this.reading.set(false);
    }
  }

  protected async accept(draft: RuleDraft): Promise<void> {
    if (await this.store.editTeam(() => this.api.addRule(draft))) {
      this.ignore(draft);
    }
  }

  protected ignore(draft: RuleDraft): void {
    this.drafts.update((drafts) => drafts && drafts.filter((other) => other !== draft));
  }
}
