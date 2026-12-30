import { Assignment, ShiftType } from '../core/models';
import { cellKey, cellsFrom, changedKeys, tallies, withChanges } from './cells';

const assignment = (employee: number, date: string, shift: number, locked = false) =>
  ({ employee_id: employee, date, shift_type_id: shift, locked }) as Assignment;

describe('roster cells', () => {
  const cells = cellsFrom([
    assignment(1, '2027-01-01', 3),
    assignment(1, '2027-01-03', 1, true),
    assignment(2, '2027-01-02', 1),
  ]);

  it('counts shifts, nights and weekends per employee', () => {
    const types = [
      { id: 1, kind: 'morning' },
      { id: 3, kind: 'night' },
    ] as ShiftType[];

    expect(tallies(cells, types)).toEqual(
      new Map([
        [1, { shifts: 2, nights: 1, weekends: 1 }],
        [2, { shifts: 1, nights: 0, weekends: 1 }],
      ]),
    );
  });

  it('applies a move without touching the earlier cells', () => {
    const next = withChanges(cells, [
      { employee_id: 1, date: '2027-01-01', shift_type_id: null },
      { employee_id: 2, date: '2027-01-01', shift_type_id: 3 },
    ]);

    expect(next.has(cellKey(1, '2027-01-01'))).toBe(false);
    expect(next.get(cellKey(2, '2027-01-01'))?.shiftTypeId).toBe(3);
    expect(cells.has(cellKey(1, '2027-01-01'))).toBe(true);
    expect(changedKeys(cells, next)).toEqual(new Set(['1/2027-01-01', '2/2027-01-01']));
  });
});
