import { BuildStage, Step } from '../core/models';
import { CellMap, withChanges } from './cells';

export interface ReplayFrame {
  cells: CellMap;
  stage: BuildStage;
  touched: Set<string>;
}

const DURATION = 7000;

export function playSteps(
  start: CellMap,
  steps: readonly Step[],
  show: (frame: ReplayFrame) => void,
  stop: AbortSignal,
): Promise<void> {
  if (steps.length === 0 || stop.aborted) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const startedAt = performance.now();
    let cells = start;
    let played = 0;

    const advance = (now: number) => {
      if (stop.aborted) {
        resolve();
        return;
      }

      const due = Math.min(steps.length, Math.ceil(((now - startedAt) / DURATION) * steps.length));

      if (due > played) {
        const batch = steps.slice(played, due);
        const changes = batch.flatMap((step) => step.changes);
        cells = withChanges(cells, changes);
        played = due;
        show({
          cells,
          stage: batch[batch.length - 1].stage,
          touched: new Set(changes.map((change) => `${change.employee_id}/${change.date}`)),
        });
      }

      if (played < steps.length) {
        requestAnimationFrame(advance);
      } else {
        resolve();
      }
    };

    requestAnimationFrame(advance);
  });
}

export function prefersStillness(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
