import { parseDate } from '../core/calendar';
import { Assignment, Change, ShiftType } from '../core/models';

export interface Cell {
  shiftTypeId: number;
  locked: boolean;
}

export type CellMap = ReadonlyMap<string, Cell>;

export interface Tally {
  shifts: number;
  nights: number;
  weekends: number;
}

export function cellKey(employeeId: number, date: string): string {
  return `${employeeId}/${date}`;
}

export function cellsFrom(assignments: readonly Assignment[]): CellMap {
  return new Map(
    assignments.map((assignment) => [
      cellKey(assignment.employee_id, assignment.date),
      { shiftTypeId: assignment.shift_type_id, locked: assignment.locked ?? false },
    ]),
  );
}

export function withChanges(cells: CellMap, changes: readonly Change[]): CellMap {
  const next = new Map(cells);

  for (const change of changes) {
    const key = cellKey(change.employee_id, change.date);

    if (change.shift_type_id === null) {
      next.delete(key);
    } else {
      next.set(key, { shiftTypeId: change.shift_type_id, locked: false });
    }
  }

  return next;
}

export function changedKeys(before: CellMap, after: CellMap): Set<string> {
  const keys = new Set([...before.keys(), ...after.keys()]);

  return new Set(
    [...keys].filter((key) => before.get(key)?.shiftTypeId !== after.get(key)?.shiftTypeId),
  );
}

export function tallies(cells: CellMap, shiftTypes: readonly ShiftType[]): Map<number, Tally> {
  const night = shiftTypes.find((type) => type.kind === 'night')?.id;
  const result = new Map<number, Tally>();

  for (const [key, cell] of cells) {
    const [employee, date] = key.split('/');
    const tally = result.get(Number(employee)) ?? { shifts: 0, nights: 0, weekends: 0 };

    result.set(Number(employee), {
      shifts: tally.shifts + 1,
      nights: tally.nights + Number(cell.shiftTypeId === night),
      weekends: tally.weekends + Number(parseDate(date).getUTCDay() >= 5),
    });
  }

  return result;
}
