import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environment';
import { Api } from './api';
import { Session } from './session';

describe('Session', () => {
  let http: HttpTestingController;
  const url = (path: string) => `${environment.apiUrl}/${path}`;
  const settled = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('opens one workspace for simultaneous requests', async () => {
    const session = TestBed.inject(Session);
    const tokens = Promise.all([
      session.asSupervisor(async (token) => token),
      session.asSupervisor(async (token) => token),
    ]);

    http.expectOne(url('workspaces')).flush({ token: 'supervisor' });

    expect(await tokens).toEqual(['supervisor', 'supervisor']);
  });

  it('asks for an employee pass once', async () => {
    localStorage.setItem(
      'munawaba-session',
      JSON.stringify({ supervisor: 'supervisor', members: {} }),
    );
    const session = TestBed.inject(Session);
    const first = session.asMember(7, async (token) => token);
    await settled();

    const request = http.expectOne(url('passes'));
    expect(request.request.headers.get('Authorization')).toBe('Bearer supervisor');
    request.flush({ token: 'employee' });

    expect(await first).toBe('employee');
    expect(await session.asMember(7, async (token) => token)).toBe('employee');
  });

  it('forgets an expired workspace', async () => {
    localStorage.setItem('munawaba-session', JSON.stringify({ supervisor: 'old', members: {} }));
    const api = TestBed.inject(Api);
    const attempt = TestBed.inject(Session).asSupervisor((token) => api.send('GET', 'team', token));
    const refused = expect(attempt).rejects.toMatchObject({ code: 'session_ended' });
    await settled();
    http.expectOne(url('team')).flush(null, { status: 401, statusText: 'Unauthorized' });

    await refused;
    expect(localStorage.getItem('munawaba-session')).toBe('{"members":{}}');
  });

  it('reports a lost connection', async () => {
    const attempt = TestBed.inject(Api).send('GET', 'team');
    const refused = expect(attempt).rejects.toMatchObject({ code: 'offline' });
    http.expectOne(url('team')).error(new ProgressEvent('error'));

    await refused;
  });
});
