import { Client } from '../../client';
import { KillBError } from '../../helpers';
import { failure, installHttp, sandboxConfig } from './support/http';

const http = installHttp();

afterEach(async () => {
  http.reset();
  await new Client(sandboxConfig).logout().catch(() => undefined);
  http.reset();
});
afterAll(() => http.restore());

const logoutCalls = () => http.calls.filter(call => call.url === 'api/v2/auth/logout');

describe('Client.logout', () => {
  it('sends no request and returns undefined when there is no token', async () => {
    const client = new Client(sandboxConfig);

    await expect(client.logout()).resolves.toBeUndefined();

    expect(http.calls).toHaveLength(0);
  });

  it('logs out with the cached token, returns the response and logs in again on the next call', async () => {
    const client = new Client(sandboxConfig);
    await client.accounts.list();
    const loginsBefore = http.state.loginCount;
    http.reply({ status: 201, data: { success: true, message: 'Logged out successfully' } });

    await expect(client.logout()).resolves.toEqual({ success: true, message: 'Logged out successfully' });

    expect(logoutCalls()).toHaveLength(1);
    expect(logoutCalls()[0]?.method).toBe('POST');
    expect(logoutCalls()[0]?.headers['Authorization']).toBe(`Bearer token-${loginsBefore}`);

    await client.accounts.list();
    expect(http.state.loginCount).toBe(loginsBefore + 1);
  });

  it.each([401, 503])('drops the token when the API answers %s and rethrows', async status => {
    const client = new Client(sandboxConfig);
    await client.accounts.list();
    const loginsBefore = http.state.loginCount;
    http.reply({ status, data: { errorCode: 'GENERAL.0001', message: 'error' } });

    const error = await failure(client.logout());

    expect(error).toBeInstanceOf(KillBError);
    expect(error.status).toBe(status);
    await client.accounts.list();
    expect(http.state.loginCount).toBe(loginsBefore + 1);
  });

  it('drops the token on a timeout or network error and rethrows', async () => {
    const client = new Client(sandboxConfig);
    await client.accounts.list();
    const loginsBefore = http.state.loginCount;
    http.reply({ networkError: true });

    const error = await failure(client.logout());

    expect(error).toBeInstanceOf(KillBError);
    expect(error.status).toBeUndefined();
    await client.accounts.list();
    expect(http.state.loginCount).toBe(loginsBefore + 1);
  });

  it('sends no request when the cached token has expired', async () => {
    const client = new Client(sandboxConfig);
    http.state.loginExpiresIn = -1000;
    await client.accounts.list();
    http.calls.length = 0;

    await expect(client.logout()).resolves.toBeUndefined();

    expect(logoutCalls()).toHaveLength(0);
  });

  it('logs out every client in the process', async () => {
    const first = new Client(sandboxConfig);
    const second = new Client(sandboxConfig);
    await first.accounts.list();
    const loginsBefore = http.state.loginCount;
    http.reply({ status: 201, data: { success: true, message: 'ok' } });

    await second.logout();
    await first.accounts.list();

    expect(http.state.loginCount).toBe(loginsBefore + 1);
  });
});
