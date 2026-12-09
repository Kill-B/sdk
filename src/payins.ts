import { ApiRequest } from './apiRequest';
import { CreateOptions, encodeId, idempotencyHeaders, withQuery } from './helpers';
import { CreatePayinInput, CreatePayinResponse, GetPayinQueryResponse, PayinQuery } from './types';

/**
 * The Payins class provides methods for managing payins.
 *
 * @extends {ApiRequest}
 */
export class Payins extends ApiRequest {
  /**
   * Creates a payin.
   *
   * @param body - The payin to create. Should conform to the 'CreatePayinInputDto' schema.
   * @param options - Optional `idempotencyKey`, sent as the `Idempotency-Key` header.
   * @returns The created payin.
   */
  public async create(body: CreatePayinInput, options?: CreateOptions): Promise<CreatePayinResponse> {
    await this.authenticateCheck();
    const response = await this.api.post<CreatePayinResponse>('api/v2/payins', body, idempotencyHeaders(options));
    return response.data;
  }

  /**
   * Lists payins.
   *
   * @param query - Optional filters and pagination.
   * @returns A page of payins.
   */
  public async list(query?: PayinQuery): Promise<GetPayinQueryResponse> {
    await this.authenticateCheck();
    const response = await this.api.get<GetPayinQueryResponse>(withQuery('api/v2/payins', query));
    return response.data;
  }

  /**
   * Retrieves a payin by its ID.
   *
   * @param id - The payin ID.
   * @returns The payin.
   */
  public async getById(id: string): Promise<CreatePayinResponse> {
    await this.authenticateCheck();
    const response = await this.api.get<CreatePayinResponse>(`api/v2/payins/${encodeId(id)}`);
    return response.data;
  }
}
