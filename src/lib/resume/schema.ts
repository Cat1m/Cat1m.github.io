import Ajv from 'ajv';
import jsonResumeSchema from '@jsonresume/schema/schema.json';
import type { Resume } from './types';

// strict: false vì schema JSON Resume là draft-07 cũ, có từ khóa ajv strict từ chối
const validate = new Ajv({ allErrors: true, strict: false }).compile(jsonResumeSchema);

export function validateResume(data: unknown): Resume {
  if (!validate(data)) {
    const lines = (validate.errors ?? []).map((e) => `  ${e.instancePath || '/'} ${e.message}`);
    throw new Error(`resume.json breaks JSON Resume schema:\n${lines.join('\n')}`);
  }
  return data as Resume;
}
