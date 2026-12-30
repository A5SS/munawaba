import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environment';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export class ApiProblem extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    readonly details: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

@Service()
export class Api {
  private readonly http = inject(HttpClient);

  async send<T>(method: Method, path: string, token?: string, body?: unknown): Promise<T> {
    try {
      return await firstValueFrom(
        this.http.request<T>(method, `${environment.apiUrl}/${path}`, {
          body,
          headers: this.headers(token),
        }),
      );
    } catch (failure) {
      throw toProblem(failure);
    }
  }

  async download(path: string, token: string): Promise<Blob> {
    try {
      return await firstValueFrom(
        this.http.get(`${environment.apiUrl}/${path}`, {
          headers: this.headers(token),
          responseType: 'blob',
        }),
      );
    } catch (failure) {
      throw toProblem(failure);
    }
  }

  private headers(token?: string): Record<string, string> {
    return { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  }
}

function toProblem(failure: unknown): ApiProblem {
  if (!(failure instanceof HttpErrorResponse)) {
    return new ApiProblem('unexpected', 0);
  }

  const codeByStatus: Record<number, string> = {
    0: 'offline',
    401: 'session_ended',
    422: 'invalid_input',
    429: 'too_many_requests',
  };

  return new ApiProblem(
    failure.error?.code ?? codeByStatus[failure.status] ?? 'unexpected',
    failure.status,
    failure.error?.details,
  );
}
