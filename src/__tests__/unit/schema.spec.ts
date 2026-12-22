import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const schema = readFileSync(join(__dirname, '../../types/schema.ts'), 'utf8');
const pathsInterface = schema.split(/^export interface paths \{$/m)[1]?.split(/^\}$/m)[0] ?? '';

const operations = pathsInterface
  .split(/^ {4}(?=\S.*: \{$)/m)
  .slice(1)
  .flatMap(block => {
    const path = /^"?([^":]+)"?: \{/.exec(block)?.[1];
    return [...block.matchAll(/^ {8}(get|put|post|delete|options|head|patch|trace): /gm)].map(
      match => `${match[1]?.toUpperCase()} ${path}`,
    );
  });

describe('generated API types', () => {
  it('should declare exactly the operations of the public API', () => {
    expect(operations.sort()).toEqual([
      'DELETE /api/v2/accounts/{id}',
      'DELETE /api/v2/api-keys/{id}',
      'DELETE /api/v2/beneficiaries/{id}',
      'DELETE /api/v2/users/{id}',
      'DELETE /api/v2/webhooks',
      'GET /api/v2/accounts',
      'GET /api/v2/accounts/bulk/status/{jobId}',
      'GET /api/v2/accounts/bulk/template',
      'GET /api/v2/accounts/export',
      'GET /api/v2/accounts/userId/{userId}',
      'GET /api/v2/accounts/{id}',
      'GET /api/v2/api-keys',
      'GET /api/v2/banks',
      'GET /api/v2/beneficiaries',
      'GET /api/v2/beneficiaries/lookup',
      'GET /api/v2/beneficiaries/{id}',
      'GET /api/v2/channeling-operation-types',
      'GET /api/v2/conversions',
      'GET /api/v2/conversions/{id}',
      'GET /api/v2/customers/balances',
      'GET /api/v2/customers/liquidities',
      'GET /api/v2/customers/pairs',
      'GET /api/v2/customers/profile',
      'GET /api/v2/open-api-json',
      'GET /api/v2/payins',
      'GET /api/v2/payins/{id}',
      'GET /api/v2/payouts',
      'GET /api/v2/payouts/{id}',
      'GET /api/v2/quotations/{id}',
      'GET /api/v2/ramps',
      'GET /api/v2/ramps/{id}',
      'GET /api/v2/ramps/{id}/receipt-json',
      'GET /api/v2/ramps/{id}/status-history',
      'GET /api/v2/users',
      'GET /api/v2/users/{id}',
      'GET /api/v2/virtual-accounts',
      'GET /api/v2/webhooks',
      'PATCH /api/v2/accounts/{id}',
      'PATCH /api/v2/quotations/{id}',
      'PATCH /api/v2/ramps/{id}',
      'PATCH /api/v2/users/{id}',
      'PATCH /api/v2/webhooks',
      'POST /api/v2/accounts',
      'POST /api/v2/accounts/bulk/upload',
      'POST /api/v2/api-keys',
      'POST /api/v2/auth/login',
      'POST /api/v2/auth/login-ip/confirm',
      'POST /api/v2/auth/login-ip/details',
      'POST /api/v2/auth/logout',
      'POST /api/v2/auth/refresh',
      'POST /api/v2/conversions',
      'POST /api/v2/conversions/{id}/documents',
      'POST /api/v2/customers/balances',
      'POST /api/v2/customers/pairs/configure',
      'POST /api/v2/customers/pre-fund/create',
      'POST /api/v2/faker/cash-in',
      'POST /api/v2/faker/cash-out',
      'POST /api/v2/payins',
      'POST /api/v2/payouts',
      'POST /api/v2/payouts/batch',
      'POST /api/v2/quotations',
      'POST /api/v2/quotations/simulation',
      'POST /api/v2/ramps',
      'POST /api/v2/ramps/{id}/documents',
      'POST /api/v2/users',
      'POST /api/v2/users/company/document',
      'POST /api/v2/users/person/document',
      'POST /api/v2/virtual-accounts',
      'POST /api/v2/webhooks',
    ]);
  });
});
