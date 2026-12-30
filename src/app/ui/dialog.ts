import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideX } from '@lucide/angular';

import { Language } from '../i18n/language';

@Component({
  selector: 'app-dialog',
  imports: [LucideX],
  template: `
    <dialog #dialog closedby="any" [attr.aria-label]="heading()" (close)="closed.emit()">
      <div class="body">
        <header>
          <h2>{{ heading() }}</h2>
          <button
            type="button"
            class="button icon-only"
            [attr.aria-label]="language.text().close"
            (click)="dialog.close()"
          >
            <svg lucideX size="18"></svg>
          </button>
        </header>
        <ng-content />
      </div>
    </dialog>
  `,
  styleUrl: './dialog.css',
})
export class Dialog {
  protected readonly language = inject(Language);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly heading = input.required<string>();
  readonly closed = output();

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  close(): void {
    this.dialog().nativeElement.close();
  }
}
