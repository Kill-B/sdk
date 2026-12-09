import { ApiRequest } from './apiRequest';
import { CreateOptions, idempotencyHeaders } from './helpers';
import { paths } from './types';
import { CreateBatchPayoutInput, CreatePayoutInput, CreatePayoutResponse, GetPayoutQueryResponse } from './types';

export class Payout extends ApiRequest {
  public async list(query?: paths['/api/v2/payouts']['get']['parameters']['query']): Promise<GetPayoutQueryResponse> {
    await this.authenticateCheck();
    const queryParams = '?' + new URLSearchParams((query as Record<string, string>) || {}).toString();
    const response = await this.api.get<GetPayoutQueryResponse>(`api/v2/payouts${queryParams}`);
    return response.data;
  }

  public async create(body: CreatePayoutInput, options?: CreateOptions): Promise<CreatePayoutResponse> {
    await this.authenticateCheck();
    const response = await this.api.post<CreatePayoutResponse>('api/v2/payouts', body, idempotencyHeaders(options));
    return response.data;
  }

  public async getById(id: string): Promise<CreatePayoutResponse> {
    await this.authenticateCheck();
    const response = await this.api.get<CreatePayoutResponse>(`api/v2/payouts/${id}`);
    return response.data;
  }

  /**
   * Creates a batch of payouts.
   *
   * @param body - Should conform to the 'CreateBatchPayoutInputDto' schema.
   * @param options - Optional `idempotencyKey`, sent as the `Idempotency-Key` header.
   * @returns The API body as received.
   */
  public async createBatch(body: CreateBatchPayoutInput, options?: CreateOptions): Promise<Record<string, unknown>> {
    await this.authenticateCheck();
    const response = await this.api.post<Record<string, unknown>>(
      'api/v2/payouts/batch',
      body,
      idempotencyHeaders(options),
    );
    return response.data;
  }
}
