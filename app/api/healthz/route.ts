import { NextResponse } from 'next/server';
import { getStorageBackend } from '@/src/config/env';

/**
 * Liveness probe. Deliberately uses getStorageBackend() rather than loadEnv(): the probe
 * must answer even when the deployment is only partially configured, which is exactly
 * when someone is looking at it.
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'reylix',
    storageBackend: getStorageBackend(),
    // Configuration only; does not imply a successful database connection.
    inquiryBackend: process.env.INQUIRY_STORAGE_BACKEND === 'mysql' ? 'mysql' : 'memory',
    time: new Date().toISOString(),
  });
}
