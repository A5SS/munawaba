import { DestroyRef, DOCUMENT, inject, Service, signal } from '@angular/core';

import { SupervisorApi } from './supervisor-api';

const INTERVAL = 2500;

@Service()
export class Pulse {
  private readonly api = inject(SupervisorApi);
  private readonly document = inject(DOCUMENT);
  private readonly latest = signal(0);
  private listeners = 0;
  private timer?: ReturnType<typeof setInterval>;

  readonly version = this.latest.asReadonly();
  readonly connected = signal(true);

  follow(destroyRef: DestroyRef): void {
    this.listeners++;
    this.timer ??= setInterval(() => this.check(), INTERVAL);

    destroyRef.onDestroy(() => {
      if (--this.listeners === 0) {
        clearInterval(this.timer);
        this.timer = undefined;
      }
    });
  }

  async check(): Promise<void> {
    if (this.document.hidden) {
      return;
    }

    try {
      this.latest.set((await this.api.pulse()).version);
      this.connected.set(true);
    } catch {
      this.connected.set(false);
    }
  }
}
