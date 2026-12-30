import { daysBetween, monthDays, ramadanDays, shiftMonth } from './calendar';

describe('calendar', () => {
  it('lists every day of a month and marks Friday and Saturday as the weekend', () => {
    const days = monthDays('2027-01');

    expect(days).toHaveLength(31);
    expect(days.slice(0, 3).map((day) => day.weekend)).toEqual([true, true, false]);
    expect(monthDays('2028-02')).toHaveLength(29);
  });

  it('moves between months across a year', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });

  it('lists the days of a period', () => {
    expect(daysBetween('2027-01-30', '2027-02-01')).toEqual([
      '2027-01-30',
      '2027-01-31',
      '2027-02-01',
    ]);
    expect(daysBetween('2027-02-01', '2027-01-30')).toEqual([]);
  });

  it('finds Ramadan in the Umm al-Qura calendar', () => {
    expect(ramadanDays('2027-01')).toBeNull();
    expect(ramadanDays('2027-02')).toEqual({ from: '2027-02-08', to: '2027-02-28' });
    expect(ramadanDays('2027-03')?.from).toBe('2027-03-01');
  });
});
