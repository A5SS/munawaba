export function hours(minutes: number): string {
  return String(Math.round((minutes / 60) * 10) / 10);
}
