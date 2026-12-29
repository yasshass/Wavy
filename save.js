// The free host can restart at any time and forgets everything. So each phone keeps a
// sealed copy of the table: it cannot be read there, nor changed, only handed back.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

export const MAX_SAVE = 60_000;

export function createSeal(secret = process.env.TABLE_KEY) {
  const key = secret ? createHash('sha256').update(secret).digest() : randomBytes(32);
  return {
    /** Without a fixed key, copies made before a restart cannot be opened after it. */
    lasting: Boolean(secret),
    seal(data) {
      const iv = randomBytes(12);
      const c = createCipheriv('aes-256-gcm', key, iv);
      const body = Buffer.concat([c.update(deflateRawSync(JSON.stringify(data))), c.final()]);
      return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
    },
    /** The data, or null when it was not sealed by this key or was altered. */
    open(text) {
      if (typeof text !== 'string' || text.length > MAX_SAVE) return null;
      try {
        const raw = Buffer.from(text, 'base64url');
        const d = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12), { authTagLength: 16 });
        d.setAuthTag(raw.subarray(12, 28));
        return JSON.parse(inflateRawSync(Buffer.concat([d.update(raw.subarray(28)), d.final()])));
      } catch {
        return null;
      }
    },
  };
}
