import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

import { parseDate } from '../core/calendar';
import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { DATES, EMPLOYEES, placementOf, shiftOn } from './sample';

type Rgb = readonly [number, number, number];

const EMPTY: Rgb = [24, 36, 74];
const DIMMED: Rgb = [32, 46, 89];
const COLORS: Record<string, Rgb> = {
  morning: [169, 199, 240],
  evening: [239, 145, 89],
  night: [77, 111, 208],
};
const EASING_MS = 110;

const CELLS = EMPLOYEES.flatMap((employee, row) =>
  DATES.map((date, column) => ({
    row,
    column,
    kind: shiftOn(employee.id, date)?.kind,
    weekend: parseDate(date).getUTCDay() >= 5,
    at: placementOf(employee.id, date),
  })),
);

@Component({
  selector: 'app-month-canvas',
  template: '<canvas></canvas>',
  styles: `
    :host,
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    :host {
      position: relative;
    }

    canvas {
      position: absolute;
      inset: 0;
    }
  `,
})
export class MonthCanvas {
  readonly filled = input.required<number>();
  readonly part = input.required<number>();

  private readonly language = inject(Language);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ready = signal(false);
  private readonly shades = CELLS.map(() => [...EMPTY]);
  private still = false;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.still = prefersStillness();
      const observer = new ResizeObserver(() => this.resize());
      observer.observe(this.host);
      this.ready.set(true);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });

    effect(() => {
      this.filled();
      this.part();
      this.language.code();

      if (this.ready()) {
        this.wake();
      }
    });
  }

  private wake(): void {
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame((now) => this.draw(now));
    }
  }

  private resize(): void {
    const canvas = this.host.querySelector('canvas')!;
    const density = Math.min(devicePixelRatio, 3);
    canvas.width = Math.round(this.host.clientWidth * density);
    canvas.height = Math.round(this.host.clientHeight * density);
    this.wake();
  }

  private draw(now: number): void {
    const canvas = this.host.querySelector('canvas')!;
    const context = canvas.getContext('2d')!;
    const step = this.still ? 1 : 1 - Math.exp(-Math.max(8, now - this.last) / EASING_MS);
    const gap = Math.max(2, Math.round(canvas.width / 320));
    const width = (canvas.width + gap) / DATES.length;
    const height = (canvas.height + gap) / EMPLOYEES.length;
    const mirrored = this.language.code() === 'ar';
    let moving = false;

    context.clearRect(0, 0, canvas.width, canvas.height);

    CELLS.forEach((cell, index) => {
      const shade = this.shades[index];
      const target = this.colorOf(cell);

      for (let channel = 0; channel < 3; channel++) {
        const distance = target[channel] - shade[channel];
        shade[channel] =
          Math.abs(distance) < 1 ? target[channel] : shade[channel] + distance * step;
        moving ||= shade[channel] !== target[channel];
      }

      const column = mirrored ? DATES.length - 1 - cell.column : cell.column;
      const left = Math.round(column * width);
      const top = Math.round(cell.row * height);
      context.fillStyle = `rgb(${shade.map(Math.round).join(' ')})`;
      context.fillRect(
        left,
        top,
        Math.round((column + 1) * width) - gap - left,
        Math.round((cell.row + 1) * height) - gap - top,
      );
    });

    this.last = now;
    this.frame = moving ? requestAnimationFrame((time) => this.draw(time)) : 0;
  }

  private colorOf(cell: (typeof CELLS)[number]): Rgb {
    if (!cell.kind || cell.at > this.filled()) {
      return EMPTY;
    }

    const dimmed =
      (this.part() === 1 && cell.kind !== 'night') || (this.part() === 2 && !cell.weekend);

    return dimmed ? DIMMED : COLORS[cell.kind];
  }
}
