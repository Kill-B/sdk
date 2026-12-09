import { Client } from '../../client';
import { KillBError } from '../../helpers';
import { failure, installHttp, productionConfig, sandboxConfig } from './support/http';

const http = installHttp();
const client = new Client(sandboxConfig);

afterEach(() => http.reset());
afterAll(() => http.restore());

const lastCall = () => {
  const call = http.calls[http.calls.length - 1];
  if (!call) throw new Error('no request was sent');
  return call;
};

describe('new routes: method, path and body', () => {
  const cases: [string, () => Promise<unknown>, string, string, unknown?][] = [
    ['accounts.list', () => client.accounts.list(), 'GET', 'api/v2/accounts'],
    ['accounts.delete', () => client.accounts.delete('acc-1'), 'DELETE', 'api/v2/accounts/acc-1'],
    [
      'channelingOperationTypes.list',
      () => client.channelingOperationTypes.list(),
      'GET',
      'api/v2/channeling-operation-types',
    ],
    [
      'conversions.create',
      () => client.conversions.create({ quotationId: 'q-1' } as never),
      'POST',
      'api/v2/conversions',
      { quotationId: 'q-1' },
    ],
    ['conversions.list', () => client.conversions.list(), 'GET', 'api/v2/conversions'],
    ['conversions.getById', () => client.conversions.getById('conv-1'), 'GET', 'api/v2/conversions/conv-1'],
    [
      'customer.createPreFundAccount',
      () => client.customer.createPreFundAccount({ currency: 'USDT', network: 'POLYGON' }),
      'POST',
      'api/v2/customers/pre-fund/create',
      { currency: 'USDT', network: 'POLYGON' },
    ],
    ['customer.getLiquidities', () => client.customer.getLiquidities(), 'GET', 'api/v2/customers/liquidities'],
    ['payins.create', () => client.payins.create({ amount: 10 } as never), 'POST', 'api/v2/payins', { amount: 10 }],
    ['payins.list', () => client.payins.list(), 'GET', 'api/v2/payins'],
    ['payins.getById', () => client.payins.getById('payin-1'), 'GET', 'api/v2/payins/payin-1'],
    [
      'payout.createBatch',
      () => client.payout.createBatch({ payouts: [] } as never),
      'POST',
      'api/v2/payouts/batch',
      { payouts: [] },
    ],
    [
      'quotation.update',
      () => client.quotation.update('quo-1', { fromAmount: 100, toAmount: 0.025 }),
      'PATCH',
      'api/v2/quotations/quo-1',
      { fromAmount: 100, toAmount: 0.025 },
    ],
    [
      'ramps.update',
      () => client.ramps.update('ramp-1', { accounts: [{ id: 'acc-1', amount: 1 }] }),
      'PATCH',
      'api/v2/ramps/ramp-1',
      { accounts: [{ id: 'acc-1', amount: 1 }] },
    ],
    [
      'faker.cashIn',
      () => client.faker.cashIn({ rampId: 'ramp-1' }),
      'POST',
      'api/v2/faker/cash-in',
      { rampId: 'ramp-1' },
    ],
    [
      'faker.cashOut',
      () => client.faker.cashOut({ rampId: 'ramp-1' }),
      'POST',
      'api/v2/faker/cash-out',
      { rampId: 'ramp-1' },
    ],
  ];

  it.each(cases.map(([name, call, method, url, body]) => [name, call, method, url, body ?? null] as const))(
    '%s sends the route',
    async (_name, call, method, url, body) => {
      http.reply({ status: 200, data: { ok: true } });

      await call();

      expect(lastCall().method).toBe(method);
      expect(lastCall().url).toBe(url);
      if (body !== null) expect(lastCall().data).toEqual(body);
      expect(lastCall().headers['Authorization']).toMatch(/^Bearer token-\d+$/);
      expect(lastCall().headers).not.toHaveProperty('Idempotency-Key');
    },
  );

  it('returns the response body', async () => {
    http.reply({ status: 200, data: { id: 'payin-1' } });

    await expect(client.payins.getById('payin-1')).resolves.toEqual({ id: 'payin-1' });
  });
});

describe('path and query parameters', () => {
  it('URL-encodes path parameters', async () => {
    await client.conversions.getById('a/b c');

    expect(lastCall().url).toBe('api/v2/conversions/a%2Fb%20c');
  });

  it('sends query parameters only when given', async () => {
    await client.payins.list({ page: 2, limit: 10, status: undefined });

    expect(lastCall().url).toBe('api/v2/payins?page=2&limit=10');
  });

  it('sends no query string for an empty query', async () => {
    await client.accounts.list({});

    expect(lastCall().url).toBe('api/v2/accounts');
  });
});

describe('Idempotency-Key', () => {
  const creates: [string, (key?: string) => Promise<unknown>][] = [
    ['payins.create', key => client.payins.create({} as never, { idempotencyKey: key })],
    ['payout.create', key => client.payout.create({} as never, { idempotencyKey: key })],
    ['payout.createBatch', key => client.payout.createBatch({} as never, { idempotencyKey: key })],
    ['conversions.create', key => client.conversions.create({} as never, { idempotencyKey: key })],
  ];

  it.each(creates)('%s sends the key when given', async (_name, create) => {
    await create('key-1');

    expect(lastCall().headers['Idempotency-Key']).toBe('key-1');
  });

  it.each(creates)('%s sends no key without one', async (_name, create) => {
    await create();

    expect(lastCall().headers).not.toHaveProperty('Idempotency-Key');
  });

  it('payout.create keeps working with one argument', async () => {
    await client.payout.create({} as never);

    expect(lastCall().headers).not.toHaveProperty('Idempotency-Key');
  });
});

describe('routes without a response schema', () => {
  it('accounts.delete resolves to undefined', async () => {
    http.reply({ status: 200, data: '' });

    await expect(client.accounts.delete('acc-1')).resolves.toBeUndefined();
  });

  it('faker.cashIn resolves to undefined', async () => {
    http.reply({ status: 201, data: '' });

    await expect(client.faker.cashIn({ rampId: 'ramp-1' })).resolves.toBeUndefined();
  });

  it('faker.cashOut resolves to undefined', async () => {
    http.reply({ status: 201, data: '' });

    await expect(client.faker.cashOut({ rampId: 'ramp-1' })).resolves.toBeUndefined();
  });

  it('payout.createBatch returns the body as received', async () => {
    http.reply({ status: 201, data: { batchId: 'b-1', accepted: 2 } });

    await expect(client.payout.createBatch({} as never)).resolves.toEqual({ batchId: 'b-1', accepted: 2 });
  });
});

describe('faker on a production client', () => {
  const production = new Client(productionConfig);

  it.each([
    ['cashIn', () => production.faker.cashIn({ rampId: 'ramp-1' })],
    ['cashOut', () => production.faker.cashOut({ rampId: 'ramp-1' })],
  ])('%s fails with SANDBOX_ONLY and sends no request', async (_name, call) => {
    const loginsBefore = http.state.loginCount;

    const error = await failure(call());

    expect(error).toBeInstanceOf(KillBError);
    expect(error.errorCode).toBe('SANDBOX_ONLY');
    expect(http.calls).toHaveLength(0);
    expect(http.state.loginCount).toBe(loginsBefore);
  });
});

describe('error path per resource', () => {
  const calls: [string, () => Promise<unknown>][] = [
    ['accounts', () => client.accounts.list()],
    ['channelingOperationTypes', () => client.channelingOperationTypes.list()],
    ['conversions', () => client.conversions.getById('conv-1')],
    ['customer', () => client.customer.getLiquidities()],
    ['payins', () => client.payins.list()],
    ['payout', () => client.payout.createBatch({} as never)],
    ['quotation', () => client.quotation.update('quo-1', { fromAmount: 1, toAmount: 1 })],
    ['ramps', () => client.ramps.update('ramp-1', {} as never)],
    ['faker', () => client.faker.cashIn({ rampId: 'ramp-1' })],
  ];

  it.each(calls)('%s throws KillBError with status and errorCode', async (_name, call) => {
    http.reply({ status: 400, data: { errorCode: 'GENERAL.0002', message: ['invalid'], statusCode: '400' } });

    const error = await failure(call());

    expect(error).toBeInstanceOf(KillBError);
    expect(error.status).toBe(400);
    expect(error.errorCode).toBe('GENERAL.0002');
  });
});
