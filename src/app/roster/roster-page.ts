import { Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideDownload,
  LucideInbox,
  LucidePrinter,
  LucideRotateCcw,
  LucideSmartphone,
  LucideTrash2,
  LucideUsers,
} from '@lucide/angular';

import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { MySchedule } from '../my-schedule/my-schedule';
import { RequestsPanel } from '../panels/requests-panel';
import { TeamPanel } from '../panels/team-panel';
import { Dialog } from '../ui/dialog';
import { CellEditor } from './cell-editor';
import { CellPosition, RosterGrid } from './roster-grid';
import { RosterStatus } from './roster-status';
import { RosterStore } from './roster-store';

type Panel = 'requests' | 'team';
type Confirmation = 'rebuild' | 'clear' | 'restart';

@Component({
  selector: 'app-roster-page',
  imports: [
    CellEditor,
    Dialog,
    LucideChevronLeft,
    LucideChevronRight,
    LucideDownload,
    LucideInbox,
    LucidePrinter,
    LucideRotateCcw,
    LucideSmartphone,
    LucideTrash2,
    LucideUsers,
    MySchedule,
    RequestsPanel,
    RosterGrid,
    RosterStatus,
    TeamPanel,
  ],
  providers: [RosterStore],
  templateUrl: './roster-page.html',
  styleUrl: './roster-page.css',
})
export class RosterPage {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);
  private readonly grid = viewChild(RosterGrid);

  protected readonly panel = signal<Panel | null>(null);
  protected readonly employeeView = signal(false);
  protected readonly watched = signal<number | null>(null);
  protected readonly editing = signal<CellPosition | null>(null);
  protected readonly confirming = signal<Confirmation | null>(null);

  protected readonly watchedEmployee = computed(
    () => this.watched() ?? this.store.team()?.employees[0]?.id,
  );

  protected readonly confirmation = computed(() => {
    const text = this.language.text().roster;
    const questions = {
      rebuild: { heading: text.rebuild, body: text.confirmRebuild },
      clear: { heading: text.clear, body: text.confirmClear },
      restart: { heading: text.restart, body: text.confirmRestart },
    };
    const kind = this.confirming();

    return kind && questions[kind];
  });

  constructor() {
    void this.store.load();

    effect(() => {
      const first = [...this.store.fresh()].map((key) => key.split('/')[1]).sort()[0];

      if (first && this.store.stage() === null) {
        this.grid()?.reveal(first);
      }
    });
  }

  protected togglePanel(panel: Panel): void {
    this.panel.update((open) => (open === panel ? null : panel));
  }

  protected build(): void {
    if (this.store.roster()?.published) {
      this.confirming.set('rebuild');
    } else {
      void this.store.build();
    }
  }

  protected confirm(dialog: Dialog): void {
    const actions = {
      rebuild: () => this.store.build(),
      clear: () => this.store.clear(),
      restart: () => this.store.restart(),
    };
    const kind = this.confirming();
    dialog.close();

    if (kind === 'restart') {
      this.watched.set(null);
    }

    if (kind) {
      void actions[kind]();
    }
  }

  protected edit(position: CellPosition): void {
    if (!this.store.busy()) {
      this.editing.set(position);
    }
  }

  protected print(): void {
    window.print();
  }

  protected async exportWorkbook(): Promise<void> {
    const month = this.store.month();
    const url = URL.createObjectURL(await this.api.workbook(month, this.language.code()));
    const link = document.createElement('a');
    link.href = url;
    link.download = `munawaba-${month}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
