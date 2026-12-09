import { ApiRequest } from './apiRequest';
import { components } from './types';

export class Auth extends ApiRequest {
  public async logout(): Promise<components['schemas']['LogoutResponseDto'] | undefined> {
    return this.endSession();
  }
}
