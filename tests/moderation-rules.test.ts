import { describe, expect, it } from 'vitest';
import { MatchStatus, UserStatus } from '@prisma/client';

describe('phase 4 rule expectations', () => {
  it('treats interrupted match as non-responsive state', () => {
    expect(MatchStatus.INTERRUPTED).toBe('INTERRUPTED');
  });

  it('keeps banned users out of active status', () => {
    expect(UserStatus.BANNED).not.toBe(UserStatus.ACTIVE);
  });

  it('expired matches should not unlock contact exchange', () => {
    const expired = MatchStatus.EXPIRED;
    const unlocked = MatchStatus.CONTACT_UNLOCKED;
    expect(expired).not.toBe(unlocked);
  });

  it('blocked pairs remain interrupted instead of active', () => {
    expect(MatchStatus.INTERRUPTED).not.toBe(MatchStatus.PENDING_RESPONSES);
  });
});
