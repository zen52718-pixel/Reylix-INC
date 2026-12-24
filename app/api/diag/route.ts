import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/**
 * TEMPORARY. Every check in this project has run either in a container with no GPU or in a
 * browser pane that is not the owner's, so four rounds of "fixed" were judged against a
 * machine that is not his. This lets his own browser report what it actually does, so the
 * next change is aimed at the real fault instead of a guess. Delete once that is known.
 *
 * It stores nothing identifying: a GPU string, frame timings, viewport, and how long the
 * scenes took to come up. No IP, no cookie, no body beyond those numbers.
 */
export const dynamic = 'force-dynamic';

const READ_TOKEN = 'rx-diag-7c41';
const MAX = 25;

type Report = Record<string, unknown> & { at: string };
const store: Report[] = [];

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  if (!body || typeof body !== 'object') return NextResponse.json({ ok: false }, { status: 400 });
  const text = JSON.stringify(body);
  // A report is a few hundred bytes; anything larger is not one of ours.
  if (text.length > 8000) return NextResponse.json({ ok: false }, { status: 413 });
  store.push({ ...(body as Record<string, unknown>), at: new Date().toISOString() });
  while (store.length > MAX) store.shift();
  return NextResponse.json({ ok: true });
}

export function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get('t') !== READ_TOKEN) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  return NextResponse.json({ ok: true, count: store.length, reports: store });
}
