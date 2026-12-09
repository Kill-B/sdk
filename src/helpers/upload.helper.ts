import { ReadStream } from 'node:fs';
import { basename } from 'node:path';

export type UploadFile = Buffer | Blob | ReadStream;

export interface PreparedFile {
  blob: Blob;
  filename: string;
}

const DEFAULT_FILENAME = 'document';

const readStream = async (stream: ReadStream): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  try {
    for await (const chunk of stream) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  } catch {
    throw new TypeError(`Cannot read the file ${basename(String(stream.path))}`);
  }
  return Buffer.concat(chunks);
};

export const isUploadFile = (input: unknown): input is UploadFile =>
  Buffer.isBuffer(input) || input instanceof Blob || input instanceof ReadStream;

export const prepareFile = async (input: unknown, filename?: string): Promise<PreparedFile> => {
  if (Buffer.isBuffer(input))
    return { blob: new Blob([new Uint8Array(input)]), filename: filename || DEFAULT_FILENAME };
  if (input instanceof Blob) return { blob: input, filename: filename || DEFAULT_FILENAME };
  if (input instanceof ReadStream) {
    const content = await readStream(input);
    return { blob: new Blob([new Uint8Array(content)]), filename: filename || basename(String(input.path)) };
  }
  throw new TypeError('Unsupported file input: use a Buffer, a Blob or a ReadStream');
};
