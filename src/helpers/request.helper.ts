export type QueryInput = Record<string, string | number | boolean | undefined | null> | object;

export interface CreateOptions {
  idempotencyKey?: string;
}

export const encodeId = (id: string): string => encodeURIComponent(id);

export const withQuery = (path: string, query?: QueryInput): string => {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    params.append(key, String(value));
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
};

export const idempotencyHeaders = (options?: CreateOptions): { headers?: Record<string, string> } =>
  options?.idempotencyKey ? { headers: { 'Idempotency-Key': options.idempotencyKey } } : {};
