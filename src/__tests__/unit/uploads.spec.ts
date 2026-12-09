import { createReadStream, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { Client } from '../../client';
import { KillBError } from '../../helpers';
import { failure, installHttp, sandboxConfig } from './support/http';

const http = installHttp();
const client = new Client(sandboxConfig);
const folder = mkdtempSync(join(tmpdir(), 'killb-sdk-upload-'));
const filePath = join(folder, 'invoice.pdf');
writeFileSync(filePath, 'file-content');

afterEach(() => http.reset());
afterAll(() => http.restore());

const sentForm = (): FormData => {
  const call = http.calls[http.calls.length - 1];
  if (!call) throw new Error('no request was sent');
  expect(call.data).toBeInstanceOf(FormData);
  return call.data as FormData;
};

const fileField = (form: FormData, field: string) => form.get(field) as File;

describe('ramp and conversion uploads', () => {
  const uploads: [string, (input: never) => Promise<unknown>, string][] = [
    ['ramps', input => client.ramps.uploadDocument('ramp-1', input), 'api/v2/ramps/ramp-1/documents'],
    ['conversions', input => client.conversions.uploadDocument('conv-1', input), 'api/v2/conversions/conv-1/documents'],
  ];

  it.each(uploads)('%s sends documentType and file as multipart', async (_name, upload, url) => {
    await upload({ documentType: 'INVOICE', file: Buffer.from('abc'), filename: 'a.pdf' } as never);

    const call = http.calls[0];
    expect(call?.method).toBe('POST');
    expect(call?.url).toBe(url);
    const form = sentForm();
    expect(form.get('documentType')).toBe('INVOICE');
    expect(fileField(form, 'file').name).toBe('a.pdf');
    expect(await fileField(form, 'file').text()).toBe('abc');
  });

  it.each(uploads)('%s names a Buffer or Blob "document" by default', async (_name, upload) => {
    await upload({ documentType: 'INVOICE', file: new Blob(['abc']) } as never);

    expect(fileField(sentForm(), 'file').name).toBe('document');
  });

  it.each(uploads)("%s names a ReadStream after the path's base name", async (_name, upload) => {
    await upload({ documentType: 'INVOICE', file: createReadStream(filePath) } as never);

    const file = fileField(sentForm(), 'file');
    expect(file.name).toBe('invoice.pdf');
    expect(await file.text()).toBe('file-content');
  });

  it.each(uploads)('%s rejects an unreadable path with TypeError and sends no request', async (_name, upload) => {
    const loginsBefore = http.state.loginCount;

    const error = await failure(
      upload({
        documentType: 'INVOICE',
        file: createReadStream(join(folder, 'missing.pdf')),
      } as never),
    );

    expect(error).toBeInstanceOf(TypeError);
    expect(http.calls).toHaveLength(0);
    expect(http.state.loginCount).toBe(loginsBefore);
  });

  it.each(uploads)('%s rejects an unsupported input with TypeError and sends no request', async (_name, upload) => {
    const error = await failure(upload({ documentType: 'INVOICE', file: 'not-a-file' } as never));

    expect(error).toBeInstanceOf(TypeError);
    expect(http.calls).toHaveLength(0);
  });

  it.each(uploads)('%s surfaces API errors as KillBError', async (_name, upload) => {
    http.reply({ status: 404, data: { errorCode: 'RAMP.0001', message: ['not found'] } });

    const error = await failure(upload({ documentType: 'INVOICE', file: Buffer.from('abc') } as never));

    expect(error).toBeInstanceOf(KillBError);
    expect(error.status).toBe(404);
    expect(error.errorCode).toBe('RAMP.0001');
  });
});

describe('person and company uploads', () => {
  const uploads: [string, (input: never) => Promise<unknown>, string][] = [
    ['person', input => client.users.uploadPersonDocument(input), 'api/v2/users/person/document'],
    ['company', input => client.users.uploadCompanyDocument(input), 'api/v2/users/company/document'],
  ];

  it.each(uploads)('%s still accepts string inputs', async (_name, upload, url) => {
    await upload({ userId: 'user-1', documentType: 'PASSPORT', frontDocument: 'front', backDocument: 'back' } as never);

    expect(http.calls[0]?.url).toBe(url);
    const form = sentForm();
    expect(form.get('userId')).toBe('user-1');
    expect(form.get('documentType')).toBe('PASSPORT');
    expect(form.get('frontDocument')).toBe('front');
    expect(form.get('backDocument')).toBe('back');
  });

  it.each(uploads)('%s sends files with the given filenames', async (_name, upload) => {
    await upload({
      userId: 'user-1',
      documentType: 'PASSPORT',
      frontDocument: Buffer.from('front'),
      backDocument: createReadStream(filePath),
      frontFilename: 'front.jpg',
    } as never);

    const form = sentForm();
    expect(fileField(form, 'frontDocument').name).toBe('front.jpg');
    expect(fileField(form, 'backDocument').name).toBe('invoice.pdf');
  });

  it.each(uploads)('%s omits backDocument when not given', async (_name, upload) => {
    await upload({ userId: 'user-1', documentType: 'PASSPORT', frontDocument: new Blob(['x']) } as never);

    const form = sentForm();
    expect(fileField(form, 'frontDocument').name).toBe('document');
    expect(form.has('backDocument')).toBe(false);
  });

  it.each(uploads)('%s rejects an unsupported input with TypeError and sends no request', async (_name, upload) => {
    const error = await failure(upload({ userId: 'user-1', documentType: 'PASSPORT', frontDocument: 42 } as never));

    expect(error).toBeInstanceOf(TypeError);
    expect(http.calls).toHaveLength(0);
  });

  it.each(uploads)('%s surfaces API errors as KillBError', async (_name, upload) => {
    http.reply({ status: 400, data: { errorCode: 'USER.0003', message: ['invalid'] } });

    const error = await failure(
      upload({ userId: 'user-1', documentType: 'PASSPORT', frontDocument: 'front' } as never),
    );

    expect(error).toBeInstanceOf(KillBError);
    expect(error.status).toBe(400);
    expect(error.errorCode).toBe('USER.0003');
  });
});
