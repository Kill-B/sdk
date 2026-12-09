import { components, paths } from './schema';

export type CreatePayinInput = components['schemas']['CreatePayinInputDto'];
export type CreatePayinResponse = components['schemas']['CreatePayinResponseDto'];
export type GetPayinQueryResponse = components['schemas']['GetPayinQueryResponseDto'];
export type PayinQuery = NonNullable<paths['/api/v2/payins']['get']['parameters']['query']>;
