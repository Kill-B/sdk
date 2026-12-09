import axios, { AxiosAdapter, AxiosError, AxiosResponse } from 'axios';

import { KillBError } from '../../../helpers';

export interface CapturedRequest {
  method: string;
  url: string;
  headers: Record<string, unknown>;
  data: unknown;
}

export type Reply = { status: number; data?: unknown } | { networkError: true };

export const sandboxConfig = {
  testEnv: true,
  credentials: { email: 'test@example.com', password: 'test-password' },
};

export const productionConfig = { ...sandboxConfig, testEnv: false };

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
};

const LOGIN_PATH = 'api/v2/auth/login';

export const installHttp = () => {
  const original = axios.defaults.adapter;
  const calls: CapturedRequest[] = [];
  const replies: Reply[] = [];
  const state = { loginExpiresIn: 3600000, loginCount: 0 };

  const adapter: AxiosAdapter = async config => {
    const url = config.url ?? '';
    const request = { path: `/${url}` };
    if (url === LOGIN_PATH) {
      state.loginCount += 1;
      return {
        data: { accessToken: `token-${state.loginCount}`, expiresIn: state.loginExpiresIn },
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
        request,
      };
    }
    const data = typeof config.data === 'string' ? parseJson(config.data) : config.data;
    calls.push({ method: (config.method ?? '').toUpperCase(), url, headers: config.headers.toJSON(), data });
    const reply = replies.shift() ?? { status: 200, data: {} };
    if ('networkError' in reply) throw new AxiosError('timeout of 30000ms exceeded', 'ECONNABORTED', config, request);
    const response: AxiosResponse = {
      data: reply.data,
      status: reply.status,
      statusText: '',
      headers: {},
      config,
      request,
    };
    if (reply.status >= 400) {
      throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, request, response);
    }
    return response;
  };

  axios.defaults.adapter = adapter;

  return {
    calls,
    state,
    reply: (...next: Reply[]) => replies.push(...next),
    reset: () => {
      calls.length = 0;
      replies.length = 0;
      state.loginExpiresIn = 3600000;
    },
    restore: () => {
      axios.defaults.adapter = original;
    },
  };
};

export const failure = (promise: Promise<unknown>): Promise<KillBError> =>
  promise.then(
    () => {
      throw new Error('expected the call to fail');
    },
    (error: KillBError) => error,
  );
