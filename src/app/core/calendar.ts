const DAY = 86_400_000;

export interface MonthDay {
  date: string;
  number: number;
  weekday: number;
  weekend: boolean;
}

export function parseDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function shiftDate(date: string, days: number): string {
  return new Date(parseDate(date).getTime() + days * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): string[] {
  const length = Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY) + 1;

  return Array.from({ length: Math.max(0, length) }, (_, index) => shiftDate(from, index));
}

export function monthDays(month: string): MonthDay[] {
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();

  return Array.from({ length: last }, (_, index) => {
    const date = shiftDate(`${month}-01`, index);
    const weekday = parseDate(date).getUTCDay();

    return { date, number: index + 1, weekday, weekend: weekday >= 5 };
  });
}

export function shiftMonth(month: string, by: number): string {
  const [year, number] = month.split('-').map(Number);

  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

export function today(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
}

export function currentMonth(): string {
  return today().slice(0, 7);
}

export function ramadanDays(month: string): { from: string; to: string } | null {
  const islamicMonth = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    month: 'numeric',
    timeZone: 'UTC',
  });
  const dates = monthDays(month)
    .map((day) => day.date)
    .filter((date) => islamicMonth.format(parseDate(date)).startsWith('9'));

  return dates.length > 0 ? { from: dates[0], to: dates[dates.length - 1] } : null;
}
