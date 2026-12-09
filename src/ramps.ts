import { ApiRequest } from './apiRequest';
import { encodeId, prepareFile } from './helpers';
import { components, paths, UploadDocumentInput } from './types';

/**
 * The Ramps class provides methods for managing ramps.
 *
 * It extends the ApiRequest class, inheriting its methods and properties.
 * It provides methods to create and list ramps.
 * Each method first checks if the user is authenticated before making the API request.
 *
 * @extends {ApiRequest}
 */
export class Ramps extends ApiRequest {
  /**
   * Creates a new ramp.
   *
   * This method sends a POST request to the '/ramps' endpoint with the provided body.
   * The body should conform to the 'CreateRampInputDto' schema.
   *
   * @param body - The data for the new ramp. Should conform to the 'CreateRampInputDto' schema.
   * @returns A promise that resolves to the created ramp data, conforming to the 'CreateRampResponseDto' schema.
   */
  public async create(
    body: components['schemas']['CreateRampInputDto'],
  ): Promise<components['schemas']['CreateRampResponseDto']> {
    await this.authenticateCheck();
    const response = await this.api.post<components['schemas']['CreateRampResponseDto']>('api/v2/ramps', body);
    return response.data;
  }

  /**
   * Lists all ramps.
   *
   * This method sends a GET request to the '/ramps' endpoint with the provided query parameters.
   *
   * @param query - The query parameters for the GET request. Optional.
   * @returns A promise that resolves to the list of ramps, conforming to the 'GetRampQueryResponseDto' schema.
   */
  public async list(
    query?: paths['/api/v2/ramps']['get']['parameters']['query'],
  ): Promise<components['schemas']['GetRampQueryResponseDto']> {
    await this.authenticateCheck();
    const queryParams = '?' + new URLSearchParams((query as Record<string, string>) || {}).toString();
    const response = await this.api.get<components['schemas']['GetRampQueryResponseDto']>(`api/v2/ramps${queryParams}`);
    return response.data;
  }

  /**
   * Retrieves a ramp by its ID.
   *
   * This method sends a GET request to the '/ramps/{id}' endpoint to fetch the details of a specific ramp.
   * The ID of the ramp is passed as a parameter.
   * The response contains the ramp details conforming to the 'CreateRampResponseDto' schema.
   *
   * @param {string} id - The ID of the ramp to retrieve.
   * @returns {Promise<components['schemas']['CreateRampResponseDto']>} A promise that resolves to the ramp details.
   */
  public async getById(id: string): Promise<components['schemas']['CreateRampResponseDto']> {
    await this.authenticateCheck();
    const response = await this.api.get<components['schemas']['CreateRampResponseDto']>(`api/v2/ramps/${id}`);
    return response.data;
  }

  /**
   * Edits a ramp.
   *
   * @param id - The ramp ID.
   * @param body - The changes. Should conform to the 'PatchRampInputDto' schema.
   * @returns The updated ramp.
   */
  public async update(
    id: string,
    body: components['schemas']['PatchRampInputDto'],
  ): Promise<components['schemas']['CreateRampResponseDto']> {
    await this.authenticateCheck();
    const response = await this.api.patch<components['schemas']['CreateRampResponseDto']>(
      `api/v2/ramps/${encodeId(id)}`,
      body,
    );
    return response.data;
  }

  /**
   * Uploads a document for a ramp as `multipart/form-data`.
   *
   * @param id - The ramp ID.
   * @param input - `documentType`, the `file` (Buffer, Blob or ReadStream) and an optional `filename`.
   * @returns The uploaded document.
   * @throws {TypeError} When the file input is unsupported or can't be read; no request is sent.
   */
  public async uploadDocument(
    id: string,
    input: UploadDocumentInput,
  ): Promise<components['schemas']['RampDocumentResponseDto']> {
    const file = await prepareFile(input.file, input.filename);
    await this.authenticateCheck();
    const form = new FormData();
    form.append('documentType', input.documentType);
    form.append('file', file.blob, file.filename);
    const response = await this.api.post<components['schemas']['RampDocumentResponseDto']>(
      `api/v2/ramps/${encodeId(id)}/documents`,
      form,
    );
    return response.data;
  }
}
