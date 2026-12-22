import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const schema = readFileSync(join(__dirname, '../../types/schema.ts'), 'utf8');
const paths = [...schema.matchAll(/^ {4}"(\/api\/v2\/[^"]+)": \{/gm)].map(match => String(match[1]));

describe('generated API types', () => {
  it('should declare the customer routes', () => {
    expect(paths).toEqual(
      expect.arrayContaining(['/api/v2/auth/login', '/api/v2/accounts', '/api/v2/payouts', '/api/v2/ramps']),
    );
  });

  it('should declare only routes of the public API resources', () => {
    const resources = new Set(paths.map(path => path.split('/')[3]));

    expect([...resources].sort()).toEqual([
      'accounts',
      'api-keys',
      'auth',
      'banks',
      'beneficiaries',
      'channeling-operation-types',
      'conversions',
      'customers',
      'faker',
      'open-api-json',
      'payins',
      'payouts',
      'quotations',
      'ramps',
      'users',
      'virtual-accounts',
      'webhooks',
    ]);
  });

  it('should declare only the public auth routes', () => {
    expect(paths.filter(path => path.startsWith('/api/v2/auth/')).sort()).toEqual([
      '/api/v2/auth/login',
      '/api/v2/auth/login-ip/confirm',
      '/api/v2/auth/login-ip/details',
      '/api/v2/auth/logout',
      '/api/v2/auth/refresh',
    ]);
  });
});
