import { inject, Service } from '@angular/core';

import { Api, ApiProblem } from './api';

const STORAGE_KEY = 'munawaba-session';

interface StoredSession {
  supervisor?: string;
  members: Record<number, string>;
}

@Service()
export class Session {
  private readonly api = inject(Api);
  private stored = this.read();
  private opening?: Promise<string>;

  async asSupervisor<T>(use: (token: string) => Promise<T>): Promise<T> {
    return this.forgettingExpired(async () => use(await this.supervisorToken()));
  }

  async asMember<T>(employeeId: number, use: (token: string) => Promise<T>): Promise<T> {
    return this.forgettingExpired(async () => use(await this.memberToken(employeeId)));
  }

  reset(): void {
    this.stored = { members: {} };
    this.save();
  }

  private async forgettingExpired<T>(attempt: () => Promise<T>): Promise<T> {
    try {
      return await attempt();
    } catch (problem) {
      if (problem instanceof ApiProblem && problem.status === 401) {
        this.reset();
      }

      throw problem;
    }
  }

  private supervisorToken(): Promise<string> {
    if (this.stored.supervisor) {
      return Promise.resolve(this.stored.supervisor);
    }

    this.opening ??= this.openWorkspace().finally(() => (this.opening = undefined));

    return this.opening;
  }

  private async openWorkspace(): Promise<string> {
    const { token } = await this.api.send<{ token: string }>('POST', 'workspaces');
    this.stored = { supervisor: token, members: {} };
    this.save();

    return token;
  }

  private async memberToken(employeeId: number): Promise<string> {
    const supervisor = await this.supervisorToken();

    if (!this.stored.members[employeeId]) {
      const { token } = await this.api.send<{ token: string }>('POST', 'passes', supervisor, {
        employee_id: employeeId,
      });
      this.stored.members[employeeId] = token;
      this.save();
    }

    return this.stored.members[employeeId];
  }

  private read(): StoredSession {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '') as StoredSession;
    } catch {
      return { members: {} };
    }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stored));
  }
}
