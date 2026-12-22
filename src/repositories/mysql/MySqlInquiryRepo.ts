/** Hostinger MySQL durable storage for public website enquiries only.
 * Uses prepared statements and explicit table migration; no schema mutation at runtime.
 * The wider legacy operations platform still has separate storage adapters.
 */
import { randomUUID } from 'node:crypto';
import { createPool, type Pool, type RowDataPacket } from 'mysql2/promise';
import type { Inquiry } from '@/src/domain/types';
import type { InquiryRepo } from '@/src/repositories/interfaces';
import { matchesFilter } from '@/src/repositories/memory/_util';

interface InquiryRow extends RowDataPacket {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  interest_type: string;
  message: string | null;
  consent_granted: number;
  consent_wording: string | null;
  consent_at: string | null;
  consent_ip: string | null;
  handled: number;
  created_at: string;
}

/** Preserve millisecond precision, storing UTC in MySQL DATETIME(3). */
function toSqlUtc(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid inquiry timestamp');
  return date.toISOString().slice(0, 23).replace('T', ' ');
}

function fromSqlUtc(value: string | null): string | undefined {
  return value ? new Date(value.replace(' ', 'T') + 'Z').toISOString() : undefined;
}

function fromRow(row: InquiryRow): Inquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    company: row.company ?? undefined,
    interestType: row.interest_type as Inquiry['interestType'],
    message: row.message ?? undefined,
    consentGranted: Boolean(row.consent_granted),
    consentWording: row.consent_wording ?? undefined,
    consentAt: fromSqlUtc(row.consent_at),
    consentIp: row.consent_ip ?? undefined,
    handled: Boolean(row.handled),
    createdAt: fromSqlUtc(row.created_at)!,
  };
}

const SQL_INSERT = `INSERT INTO website_inquiries
(id, name, email, phone, company, interest_type, message, consent_granted,
 consent_wording, consent_at, consent_ip, handled, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const SQL_LIST = `SELECT id, name, email, phone, company, interest_type, message,
consent_granted, consent_wording, consent_at, consent_ip, handled, created_at
FROM website_inquiries ORDER BY created_at DESC`;

/** Reuse a small pool across incoming Node requests; do not open a pool per form. */
let sharedPool: Pool | null = null;
export function hostingerMySqlPool(databaseUrl: string): Pool {
  const parsed = new URL(databaseUrl);
  if (parsed.protocol !== 'mysql:' || !parsed.username || !parsed.password || !parsed.pathname.slice(1)) {
    throw new Error('DATABASE_URL must be a complete mysql:// connection string');
  }
  if (!sharedPool) {
    sharedPool = createPool({
      uri: databaseUrl,
      waitForConnections: true,
      connectionLimit: 3,
      queueLimit: 50,
      dateStrings: true,
      connectTimeout: 8000,
      timezone: 'Z',
    });
  }
  return sharedPool;
}

/** Dependency-injected pool interface permits safe offline SQL tests. */
export type InquirySqlClient = Pick<Pool, 'execute'>;
export class MySqlInquiryRepo implements InquiryRepo {
  constructor(private readonly client: InquirySqlClient) {}

  async append(input: Omit<Inquiry, 'id'>): Promise<Inquiry> {
    const inquiry: Inquiry = { id: randomUUID(), ...input };
    // No silent fallback: an unreachable database must not show a fake success message.
    await this.client.execute(SQL_INSERT, [
      inquiry.id,
      inquiry.name,
      inquiry.email,
      inquiry.phone ?? null,
      inquiry.company ?? null,
      inquiry.interestType,
      inquiry.message ?? null,
      inquiry.consentGranted ? 1 : 0,
      inquiry.consentWording ?? null,
      toSqlUtc(inquiry.consentAt),
      inquiry.consentIp ?? null,
      inquiry.handled ? 1 : 0,
      toSqlUtc(inquiry.createdAt),
    ]);
    return inquiry;
  }

  async list(filter?: Partial<Inquiry>): Promise<Inquiry[]> {
    const [rows] = await this.client.execute<InquiryRow[]>(SQL_LIST);
    const all = rows.map(fromRow);
    return filter ? all.filter((row) => matchesFilter(row, filter)) : all;
  }
}
