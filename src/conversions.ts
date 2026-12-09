import { ApiRequest } from './apiRequest';
import { CreateOptions, encodeId, idempotencyHeaders, prepareFile, withQuery } from './helpers';
import {
  ConversionDocumentResponse,
  ConversionQuery,
  CreateConversionInput,
  CreateConversionResponse,
  GetConversionQueryResponse,
  UploadDocumentInput,
} from './types';

/**
 * The Conversions class provides methods for managing conversions.
 *
 * @extends {ApiRequest}
 */
export class Conversions extends ApiRequest {
  /**
   * Creates a conversion.
   *
   * @param body - The conversion to create. Should conform to the 'CreateConversionInputDto' schema.
   * @param options - Optional `idempotencyKey`, sent as the `Idempotency-Key` header.
   * @returns The created conversion.
   */
  public async create(body: CreateConversionInput, options?: CreateOptions): Promise<CreateConversionResponse> {
    await this.authenticateCheck();
    const response = await this.api.post<CreateConversionResponse>(
      'api/v2/conversions',
      body,
      idempotencyHeaders(options),
    );
    return response.data;
  }

  /**
   * Lists conversions.
   *
   * @param query - Optional filters and pagination.
   * @returns A page of conversions.
   */
  public async list(query?: ConversionQuery): Promise<GetConversionQueryResponse> {
    await this.authenticateCheck();
    const response = await this.api.get<GetConversionQueryResponse>(withQuery('api/v2/conversions', query));
    return response.data;
  }

  /**
   * Retrieves a conversion by its ID.
   *
   * @param id - The conversion ID.
   * @returns The conversion.
   */
  public async getById(id: string): Promise<CreateConversionResponse> {
    await this.authenticateCheck();
    const response = await this.api.get<CreateConversionResponse>(`api/v2/conversions/${encodeId(id)}`);
    return response.data;
  }

  /**
   * Uploads a document for a conversion as `multipart/form-data`.
   *
   * @param id - The conversion ID.
   * @param input - `documentType`, the `file` (Buffer, Blob or ReadStream) and an optional `filename`.
   * @returns The uploaded document.
   * @throws {TypeError} When the file input is unsupported or can't be read; no request is sent.
   */
  public async uploadDocument(id: string, input: UploadDocumentInput): Promise<ConversionDocumentResponse> {
    const file = await prepareFile(input.file, input.filename);
    await this.authenticateCheck();
    const form = new FormData();
    form.append('documentType', input.documentType);
    form.append('file', file.blob, file.filename);
    const response = await this.api.post<ConversionDocumentResponse>(
      `api/v2/conversions/${encodeId(id)}/documents`,
      form,
    );
    return response.data;
  }
}
