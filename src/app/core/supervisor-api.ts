import { inject, Service } from '@angular/core';

import { Api } from './api';
import {
  Breach,
  BuildResult,
  Decision,
  Employee,
  Proposal,
  Roster,
  Rule,
  RuleDraft,
  ShiftRequest,
  ShiftType,
  Team,
  TeamSettings,
} from './models';
import { Session } from './session';

export interface RuleReading {
  rules: RuleDraft[];
  unclear: string[];
  remaining: number;
}

@Service()
export class SupervisorApi {
  private readonly api = inject(Api);
  private readonly session = inject(Session);

  team = () => this.send<Team>('GET', 'team');
  updateSettings = (settings: Partial<TeamSettings>) => this.send<void>('PATCH', 'team', settings);
  addEmployee = (names: Pick<Employee, 'name' | 'name_en'>) =>
    this.send<Employee>('POST', 'employees', names);
  renameEmployee = ({ id, name, name_en }: Employee) =>
    this.send<Employee>('PUT', `employees/${id}`, { name, name_en });
  removeEmployee = (id: number) => this.send<void>('DELETE', `employees/${id}`);
  updateShiftType = (type: ShiftType) =>
    this.send<ShiftType>('PUT', `shift-types/${type.id}`, type);
  addRule = (rule: RuleDraft) => this.send<Rule>('POST', 'rules', rule);
  removeRule = (id: number) => this.send<void>('DELETE', `rules/${id}`);
  readRules = (text: string) => this.send<RuleReading>('POST', 'rules/read', { text });

  roster = (month: string) => this.send<Roster>('GET', `rosters/${month}`);
  build = (month: string) => this.send<BuildResult>('POST', `rosters/${month}/build`);
  publish = (month: string) => this.send<Roster>('POST', `rosters/${month}/publish`);
  clear = (month: string) => this.send<Roster>('DELETE', `rosters/${month}/assignments`);
  setRamadan = (month: string, from: string | null, to: string | null) =>
    this.send<Roster>('PATCH', `rosters/${month}`, { ramadan_from: from, ramadan_to: to });
  cellBreaches = (month: string, employeeId: number, date: string) =>
    this.send<{ breaches_by_shift: Record<number, Breach[]> }>(
      'GET',
      `rosters/${month}/cell?employee_id=${employeeId}&date=${date}`,
    );
  setCell = (month: string, employeeId: number, date: string, shiftTypeId: number | null) =>
    this.send<Roster>('PUT', `rosters/${month}/cell`, {
      employee_id: employeeId,
      date,
      shift_type_id: shiftTypeId,
      accept_breaches: true,
    });
  workbook = (month: string, language: string) =>
    this.session.asSupervisor((token) =>
      this.api.download(`rosters/${month}/export?lang=${language}`, token),
    );

  requests = () => this.send<ShiftRequest[]>('GET', 'requests');
  proposal = (id: number) => this.send<Proposal>('GET', `requests/${id}/proposal`);
  decide = (id: number, decision: Decision) =>
    this.send<ShiftRequest>('POST', `requests/${id}/decision`, decision);
  pulse = () => this.send<{ version: number }>('GET', 'pulse');

  private send<T>(
    ...[method, path, body]: [Parameters<Api['send']>[0], string, unknown?]
  ): Promise<T> {
    return this.session.asSupervisor((token) => this.api.send<T>(method, path, token, body));
  }
}
