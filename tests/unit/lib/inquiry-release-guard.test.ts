import { describe, expect, it } from 'vitest';
import { inquiryReleaseBlockers } from '@/src/lib/inquiry-release-guard';

describe('production inquiry release safety', () => {
  const configured = {
    production: true,
    inquiryBackend: 'mysql' as const,
    hasDatabaseUrl: true,
    hasEmailNotifier: true,
  };

  it('does not claim ready with only memory persistence', () => {
    expect(inquiryReleaseBlockers({ ...configured, inquiryBackend: 'memory' })).toContain(
      'Hostinger MySQL inquiry persistence is required',
    );
  });

  it('blocks missing database URL and missing email notifier', () => {
    expect(inquiryReleaseBlockers({ ...configured, hasDatabaseUrl: false, hasEmailNotifier: false }))
      .toHaveLength(2);
  });

  it('permits a fully configured production candidate to proceed to connection checks', () => {
    expect(inquiryReleaseBlockers(configured)).toEqual([]);
  });

  it('keeps development and unit-test fixtures isolated from production requirements', () => {
    expect(inquiryReleaseBlockers({ ...configured, production: false, inquiryBackend: 'memory', hasDatabaseUrl: false, hasEmailNotifier: false })).toEqual([]);
  });
});
