import { UploadFile } from '../helpers/upload.helper';
import { components } from './schema';

export type { UploadFile } from '../helpers/upload.helper';

export interface UploadDocumentInput {
  documentType: string;
  file: UploadFile;
  filename?: string;
}

export type DocumentFields = {
  frontDocument: string | UploadFile;
  backDocument?: string | UploadFile;
  frontFilename?: string;
  backFilename?: string;
};

export type UploadPersonDocumentInput = Omit<
  components['schemas']['UploadPersonDocumentDto'],
  'frontDocument' | 'backDocument'
> &
  DocumentFields;

export type UploadCompanyDocumentInput = Omit<
  components['schemas']['UploadBusinessDocumentDto'],
  'frontDocument' | 'backDocument'
> &
  DocumentFields;
