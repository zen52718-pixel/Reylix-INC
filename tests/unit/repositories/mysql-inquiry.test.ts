import { describe, expect, it, vi } from 'vitest';
import { MySqlInquiryRepo } from '@/src/repositories/mysql/MySqlInquiryRepo';
import type { InquirySqlClient } from '@/src/repositories/mysql/MySqlInquiryRepo';
import type { Inquiry } from '@/src/domain/types';

const input: Omit<Inquiry, 'id'> = {
  name: 'Example Contact',
  email: 'fake@example.invalid',
  company: 'Test Co',
  interestType: 'client',
  message: 'Test only',
  consentGranted: true,
  consentAt: '2026-12-22T10:11:12.345Z',
  consentWording: 'I agree',
  handled: false,
  createdAt: '2026-12-22T10:11:12.345Z',
};

function fakeClient(execute: ReturnType<typeof vi.fn>): InquirySqlClient {
  return { execute } as unknown as InquirySqlClient;
}

describe('Hostinger MySQL inquiry repository', () => {
  it('uses parameterized SQL, stores consent fields and UTC times', async () => {
    const execute = vi.fn().mockResolvedValue([{ affectedRows: 1 }, []]);
    const result = await new MySqlInquiryRepo(fakeClient(execute)).append(input);
    expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(execute).toHaveBeenCalledOnce();
    const [sql, values] = execute.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain('VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    expect(sql).not.toContain(input.email);
    expect(values).toHaveLength(13);
    expect(values[2]).toBe(input.email);
    expect(values[7]).toBe(1);
    expect(values[9]).toBe('2026-12-22 10:11:12.345');
    expect(values[12]).toBe('2026-12-22 10:11:12.345');
  });

  it('does not acknowledge a submitted inquiry when MySQL persistence fails', async () => {
    const execute = vi.fn().mockRejectedValue(new Error('connection unavailable'));
    await expect(new MySqlInquiryRepo(fakeClient(execute)).append(input)).rejects.toThrow('connection unavailable');
  });

  it('reads rows, restores timestamps and supports filters', async () => {
    const execute = vi.fn().mockResolvedValue([[
      {
        id:'3e3d937f-2ec1-40c7-af6c-23619d791d25', name:input.name, email:input.email,
        phone:null, company:'Test Co',interest_type:'client',message:'Test only',consent_granted:1,
        consent_wording:'I agree',consent_at:'2026-12-22 10:11:12.345',consent_ip:null,
        handled:0,created_at:'2026-12-22 10:11:12.345',
      },
    ], []]);
    const repo = new MySqlInquiryRepo(fakeClient(execute));
    expect((await repo.list({ interestType: 'publisher' }))).toEqual([]);
    const result = await repo.list({ email: input.email });
    expect(result).toHaveLength(1);
    expect(result[0]!.consentAt).toBe(input.consentAt);
    expect(result[0]!.createdAt).toBe(input.createdAt);
    expect(result[0]!.consentGranted).toBe(true);
    expect(result[0]!.handled).toBe(false);
  });
});
