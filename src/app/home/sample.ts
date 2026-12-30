import { ShiftType, Step } from '../core/models';
import { cellKey, CellMap, tallies, withChanges } from '../roster/cells';
import sample from './sample-roster.json';

const MONTH = sample.month;
const STEPS = sample.steps as Step[];

export const EMPLOYEES = sample.employees;
export const SHIFT_TYPES = sample.shift_types as ShiftType[];
export const DATES = Array.from(
  { length: 31 },
  (_, index) => `${MONTH}-${String(index + 1).padStart(2, '0')}`,
);
export const FINISHED: CellMap = withChanges(
  new Map(),
  STEPS.flatMap((step) => step.changes),
);
export const TALLIES = tallies(FINISHED, SHIFT_TYPES);

const placedAt = new Map(
  STEPS.flatMap((step, index) =>
    step.changes.map((change) => [
      cellKey(change.employee_id, change.date),
      (index + 1) / STEPS.length,
    ]),
  ),
);

export function shiftOn(employeeId: number, date: string): ShiftType | undefined {
  const id = FINISHED.get(cellKey(employeeId, date))?.shiftTypeId;
  return SHIFT_TYPES.find((type) => type.id === id);
}

export function placementOf(employeeId: number, date: string): number {
  return placedAt.get(cellKey(employeeId, date)) ?? 0;
}
