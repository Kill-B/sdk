import { ApiRequest } from './apiRequest';
import { components } from './types';

export class Customer extends ApiRequest {
  /**
   * Retrieves the balances for the customer.
   *
   * This method sends a GET request to the '/customers/balances' endpoint. The response contains
   * an array of balance details conforming to the 'GetBalancesResponseDto' schema.
   *
   * @returns {Promise<components['schemas']['GetBalancesResponseDto'][]>} A promise that resolves to an array of balance details.
   */
  public async getBalances() {
    await this.authenticateCheck();
    const response = await this.api.get<components['schemas']['GetBalancesResponseDto'][]>('api/v2/customers/balances');
    return response.data;
  }

  /**
   * Creates a pre-fund account for a currency and network.
   *
   * @param body - Should conform to the 'CreatePreFundAccountDto' schema.
   * @returns The created pre-fund account.
   */
  public async createPreFundAccount(
    body: components['schemas']['CreatePreFundAccountDto'],
  ): Promise<components['schemas']['CreatePreFundAccountResponseDto']> {
    await this.authenticateCheck();
    const response = await this.api.post<components['schemas']['CreatePreFundAccountResponseDto']>(
      'api/v2/customers/pre-fund/create',
      body,
    );
    return response.data;
  }

  /**
   * Retrieves the customer's liquidities.
   *
   * @returns The liquidity per currency.
   */
  public async getLiquidities(): Promise<components['schemas']['GetCustomerLiquidityResponseDto'][]> {
    await this.authenticateCheck();
    const response =
      await this.api.get<components['schemas']['GetCustomerLiquidityResponseDto'][]>('api/v2/customers/liquidities');
    return response.data;
  }
}
