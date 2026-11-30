import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  handleNeonRequest,
  MAX_NEON_BODY_BYTES,
  ServerRateLimiter,
  type NeonServerRequestBody,
} from './_neonCore.js';

const globalRateLimiter = new ServerRateLimiter(15, 60_000);

async function readJsonBody(req: IncomingMessage): Promise<{ rawBytes: number; parsed: NeonServerRequestBody }> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_NEON_BODY_BYTES + 1024) {
      return { rawBytes: total, parsed: {} };
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return { rawBytes: total, parsed: {} };
  try {
    return { rawBytes: total, parsed: JSON.parse(raw) as NeonServerRequestBody };
  } catch {
    return { rawBytes: total, parsed: {} };
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined;

  let rawBodyBytes = 0;
  let body: NeonServerRequestBody = {};
  if (method === 'POST') {
    const read = await readJsonBody(req);
    rawBodyBytes = read.rawBytes;
    body = read.parsed;
  }

  const result = await handleNeonRequest({
    method,
    authHeader,
    rawBodyBytes,
    body,
    rateLimiter: globalRateLimiter,
  });

  res.statusCode = result.httpStatus;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(result.body));
}
