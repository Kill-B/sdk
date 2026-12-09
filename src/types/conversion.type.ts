import { components, paths } from './schema';

export type CreateConversionInput = components['schemas']['CreateConversionInputDto'];
export type CreateConversionResponse = components['schemas']['CreateConversionResponseDto'];
export type GetConversionQueryResponse = components['schemas']['GetConversionQueryResponseDto'];
export type ConversionQuery = NonNullable<paths['/api/v2/conversions']['get']['parameters']['query']>;
export type ConversionDocumentResponse = components['schemas']['ConversionDocumentResponseDto'];
