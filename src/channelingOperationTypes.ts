import { ApiRequest } from './apiRequest';
import { components } from './types';

/**
 * The ChannelingOperationTypes class lists the channeling operation types a conversion can use.
 *
 * @extends {ApiRequest}
 */
export class ChannelingOperationTypes extends ApiRequest {
  /**
   * Lists the active channeling operation types.
   *
   * @returns The catalog of channeling operation types.
   */
  public async list(): Promise<components['schemas']['GetChannelingOperationTypesResponseDto']> {
    await this.authenticateCheck();
    const response = await this.api.get<components['schemas']['GetChannelingOperationTypesResponseDto']>(
      'api/v2/channeling-operation-types',
    );
    return response.data;
  }
}
