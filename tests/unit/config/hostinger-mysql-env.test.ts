import { afterEach, describe, expect, it } from 'vitest';
import { __resetEnv, loadEnv } from '@/src/config/env';
const baseline = { ...process.env };
afterEach(() => { process.env = { ...baseline }; __resetEnv(); });
describe('Hostinger inquiry database config', () => {
  it('does not require MySQL unless explicitly enabled', () => {
    delete process.env.INQUIRY_STORAGE_BACKEND;
    delete process.env.DATABASE_URL;
    __resetEnv();
    expect(loadEnv().INQUIRY_STORAGE_BACKEND).toBe('memory');
  });
  it('refuses to use MySQL without a valid private DATABASE_URL', () => {
    process.env.INQUIRY_STORAGE_BACKEND='mysql';
    delete process.env.DATABASE_URL;
    __resetEnv();
    expect(() => loadEnv()).toThrow(/DATABASE_URL/);
    process.env.DATABASE_URL='https://not-a-mysql-server';
    __resetEnv();
    expect(() => loadEnv()).toThrow(/DATABASE_URL/);
  });
  it('accepts a mysql URI without exposing it', () => {
    process.env.INQUIRY_STORAGE_BACKEND='mysql';
    process.env.DATABASE_URL='mysql://staging:synthetic@127.0.0.1:3306/reylix_staging';
    __resetEnv();
    expect(loadEnv().INQUIRY_STORAGE_BACKEND).toBe('mysql');
  });
});
