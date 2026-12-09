import { ApiRequest } from './apiRequest';
import { components } from './types';

/**
 * The Faker class simulates a ramp's cash-in or cash-out. Sandbox only: on a production client every
 * method fails with a `KillBError` (errorCode `SANDBOX_ONLY`) before any request.
 *
 * @extends {ApiRequest}
 */
export class Faker extends ApiRequest {
  /**
   * Simulates the cash-in of a ramp.
   *
   * @param body - The `rampId`.
   */
  public async cashIn(body: components['schemas']['FakerCashInDto']): Promise<void> {
    this.assertSandbox('api/v2/faker/cash-in');
    await this.authenticateCheck();
    await this.api.post('api/v2/faker/cash-in', body);
  }

  /**
   * Simulates the cash-out of a ramp.
   *
   * @param body - The `rampId`.
   */
  public async cashOut(body: components['schemas']['FakerCashOutDto']): Promise<void> {
    this.assertSandbox('api/v2/faker/cash-out');
    await this.authenticateCheck();
    await this.api.post('api/v2/faker/cash-out', body);
  }
}
