export type ShiftKind = 'morning' | 'evening' | 'night';
export type RuleKind = 'monthly_nights' | 'avoid_shift' | 'weekday_off' | 'keep_apart';
export type RequestKind = 'leave' | 'withdraw' | 'swap';
export type RequestStatus = 'pending' | 'approved' | 'declined' | 'cancelled';
export type HoursStandard = 'daily' | 'weekly';
export type BuildStage = 'fill' | 'repair' | 'improve';

export interface Employee {
  id: number;
  name: string;
  name_en: string;
}

export interface ShiftType {
  id: number;
  kind: ShiftKind;
  starts_at: string;
  ends_at: string;
  break_minutes: number;
  ramadan_starts_at: string;
  ramadan_ends_at: string;
  ramadan_break_minutes: number;
  needed_on_weekdays: number;
  needed_on_weekends: number;
}

export interface RuleDraft {
  kind: RuleKind;
  employee_id?: number | null;
  other_employee_id?: number | null;
  shift_type_id?: number | null;
  weekday?: number | null;
  limit?: number | null;
}

export interface Rule extends RuleDraft {
  id: number;
}

export interface TeamSettings {
  hours_standard: HoursStandard;
  min_rest_hours: number;
  max_consecutive_days: number;
}

export interface Team {
  settings: TeamSettings;
  employees: Employee[];
  shift_types: ShiftType[];
  rules: Rule[];
  ai: { available: boolean; remaining: number };
}

export interface Assignment {
  employee_id: number;
  date: string;
  shift_type_id: number;
  locked?: boolean;
}

export interface Breach {
  code: string;
  article: number | null;
  details: Record<string, number>;
}

export interface CellBreaches {
  employee_id: number;
  date: string;
  breaches: Breach[];
}

export interface Shortage {
  date: string;
  shift_type_id: number;
  missing: number;
  obstacles: Record<string, number>;
}

export interface Load {
  employee_id: number;
  shifts: number;
  nights: number;
  weekends: number;
  worked: number;
}

export interface Roster {
  month: string;
  published: boolean;
  ramadan_from: string | null;
  ramadan_to: string | null;
  version: number;
  assignments: Assignment[];
  leave: { employee_id: number; date: string }[];
  loads: Load[];
  breaches: CellBreaches[];
  shortages: Shortage[];
}

export interface Change {
  employee_id: number;
  date: string;
  shift_type_id: number | null;
}

export interface Step {
  stage: BuildStage;
  changes: Change[];
}

export interface BuildResult {
  seed: number;
  milliseconds: number;
  steps: Step[];
  roster: Roster;
}

export interface ShiftRequest {
  id: number;
  employee_id: number;
  colleague_id: number | null;
  kind: RequestKind;
  status: RequestStatus;
  starts_on: string;
  ends_on: string;
  colleague_date: string | null;
  note: string | null;
}

export interface Reason {
  code: string;
  details: Record<string, number>;
}

export interface Replacement {
  employee_id: number;
  changes: Change[];
  reasons: Reason[];
}

export interface AffectedDuty {
  date: string;
  shift_type_id: number;
  options: Replacement[];
  obstacles: Record<string, number>;
}

export interface Proposal {
  duties: AffectedDuty[];
  changes: Change[];
  breaches: CellBreaches[];
}

export interface Decision {
  approve: boolean;
  replacement_id?: number | null;
  leave_open?: boolean;
  accept_breaches?: boolean;
}

export interface MySchedule {
  month: string;
  published: boolean;
  ramadan_from: string | null;
  ramadan_to: string | null;
  version: number;
  employee_id: number;
  employees: Employee[];
  shift_types: ShiftType[];
  assignments: Assignment[];
  requests: ShiftRequest[];
  leave: { starts_on: string; ends_on: string }[];
}

export type NewRequest =
  | { kind: 'leave'; starts_on: string; ends_on: string; note?: string }
  | { kind: 'withdraw'; starts_on: string; note?: string }
  | {
      kind: 'swap';
      starts_on: string;
      colleague_id: number;
      colleague_date: string;
      note?: string;
    };
