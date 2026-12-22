/** Readiness differs from liveness: database must be reachable when enabled.
 * No error strings, credentials, hostnames, or query data are returned publicly.
 */
import { NextResponse } from 'next/server';
import { loadEnv } from '@/src/config/env';
import { mailNotifierConfig } from '@/src/lib/mail-setup';
import { hostingerMySqlPool } from '@/src/repositories/mysql/MySqlInquiryRepo';

export const dynamic = 'force-dynamic';
const CACHE_CONTROL = { 'Cache-Control': 'no-store' };
export async function GET() {
  try {
    const env = loadEnv();
    // Production launch readiness requires durable inquiries and a configured
    // notification transport; liveness healthz remains separate.
    if (env.INQUIRY_STORAGE_BACKEND !== 'mysql' || !env.DATABASE_URL ||
        !mailNotifierConfig(env)) {
      return NextResponse.json({ status: 'unavailable' }, { status: 503, headers: CACHE_CONTROL });
    }
    // Verify schema exists, not just server connectivity.
    await hostingerMySqlPool(env.DATABASE_URL).query('SELECT 1 FROM website_inquiries LIMIT 0');
    return NextResponse.json(
      { status: 'ready', inquiryBackend: env.INQUIRY_STORAGE_BACKEND },
      { headers: CACHE_CONTROL },
    );
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers: CACHE_CONTROL });
  }
}
