import 'server-only';
import { headers } from 'next/headers';
import { createHash } from 'node:crypto';

export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
export const hashIp = (ip: string) => createHash('sha256').update(ip + (process.env.IP_SALT ?? 'missindianz')).digest('hex').slice(0, 32);
