import { inject, Service } from '@angular/core';

import { Api } from './api';
import { MySchedule, NewRequest, ShiftRequest } from './models';
import { Session } from './session';

@Service()
export class MemberApi {
  private readonly api = inject(Api);
  private readonly session = inject(Session);

  schedule(employeeId: number, month: string): Promise<MySchedule> {
    return this.session.asMember(employeeId, (token) =>
      this.api.send<MySchedule>('GET', `my-schedule/${month}`, token),
    );
  }

  request(employeeId: number, request: NewRequest): Promise<ShiftRequest> {
    return this.session.asMember(employeeId, (token) =>
      this.api.send<ShiftRequest>('POST', 'requests', token, request),
    );
  }

  cancel(employeeId: number, requestId: number): Promise<ShiftRequest> {
    return this.session.asMember(employeeId, (token) =>
      this.api.send<ShiftRequest>('DELETE', `requests/${requestId}`, token),
    );
  }
}
