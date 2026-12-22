/**
 * Hostinger release safety gate for public contact and publisher forms.
 *
 * Production must fail closed rather than say success while records are stored in
 * process RAM or notifications are silently discarded. Local development and
 * automated unit tests use their existing isolated adapters.
 */
import { loadEnv } from '@/src/config/env';
import { mailNotifierConfig } from '@/src/lib/mail-setup';

export interface InquiryReleaseConfig {
  production: boolean;
  inquiryBackend: 'memory' | 'mysql';
  hasDatabaseUrl: boolean;
  hasEmailNotifier: boolean;
}

export function inquiryReleaseBlockers(config: InquiryReleaseConfig): string[] {
  if (!config.production) return [];
  const blockers: string[] = [];
  if (config.inquiryBackend !== 'mysql' || !config.hasDatabaseUrl) {
    blockers.push('Hostinger MySQL inquiry persistence is required');
  }
  if (!config.hasEmailNotifier) {
    blockers.push('Working mail notifier configuration is required');
  }
  return blockers;
}

/**
 * Pure configuration check: actual DB connectivity and SMTP delivery still
 * require explicit integration checks before any production deployment.
 */
export function assertProductionInquiryReady(): void {
  if (process.env.NODE_ENV !== 'production') return;
  const env = loadEnv();
  const blockers = inquiryReleaseBlockers({
    production: true,
    inquiryBackend: env.INQUIRY_STORAGE_BACKEND,
    hasDatabaseUrl: Boolean(env.DATABASE_URL),
    hasEmailNotifier: Boolean(mailNotifierConfig(env)),
  });
  if (blockers.length) {
    throw new Error(`Public inquiry submissions disabled: ${blockers.join('; ')}`);
  }
}
