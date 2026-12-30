import { ShiftType, Step } from '../core/models';
import { CellMap, tallies, withChanges } from '../roster/cells';
import sample from './sample-roster.json';

export const MONTH = sample.month;
export const EMPLOYEES = sample.employees;
export const SHIFT_TYPES = sample.shift_types as ShiftType[];
export const STEPS = sample.steps as Step[];
export const FINISHED: CellMap = withChanges(
  new Map(),
  STEPS.flatMap((step) => step.changes),
);
export const TALLIES = tallies(FINISHED, SHIFT_TYPES);
