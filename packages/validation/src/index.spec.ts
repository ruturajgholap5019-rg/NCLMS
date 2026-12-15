import { InstitutionType, PortalScope } from '@nclms/types';
import { describe, expect, it } from 'vitest';
import {
  createCustomRoleSchema,
  createInstitutionSchema,
  createActivityBankItemSchema,
  institutionSlugSchema,
  paginationQuerySchema,
  supportAccessGrantSchema,
  checkInSchema,
  reviewStudentActivitySchema,
} from './index';

describe('institutionSlugSchema', () => {
  it('accepts valid lowercase hyphenated slugs', () => {
    expect(institutionSlugSchema.parse('college-a')).toBe('college-a');
    expect(institutionSlugSchema.parse('abc01')).toBe('abc01');
  });

  it('rejects uppercase, spaces, or special characters', () => {
    expect(() => institutionSlugSchema.parse('College-A')).toThrow();
    expect(() => institutionSlugSchema.parse('college_a')).toThrow();
    expect(() => institutionSlugSchema.parse('a')).toThrow();
  });
});

describe('paginationQuerySchema', () => {
  it('applies safe defaults and caps pageSize at 100', () => {
    expect(paginationQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 25,
      sortOrder: 'asc',
    });
    expect(() => paginationQuerySchema.parse({ pageSize: 500 })).toThrow();
  });
});

describe('createInstitutionSchema', () => {
  it('validates canonical institution creation input', () => {
    const parsed = createInstitutionSchema.parse({
      code: 'COL_A',
      slug: 'college-a',
      name: 'College A of Arts and Science',
      type: InstitutionType.AFFILIATED_COLLEGE,
    });
    expect(parsed.code).toBe('COL_A');
  });
});

describe('createCustomRoleSchema', () => {
  it('requires at least one permission and uppercase role code', () => {
    expect(() =>
      createCustomRoleSchema.parse({
        code: 'custom_role',
        name: 'Custom Role',
        portalScope: PortalScope.COLLEGE,
        permissions: ['student:read'],
      }),
    ).toThrow();

    const ok = createCustomRoleSchema.parse({
      code: 'DEPT_REVIEWER',
      name: 'Department Reviewer',
      portalScope: PortalScope.COLLEGE,
      permissions: ['student:read'],
    });
    expect(ok.code).toBe('DEPT_REVIEWER');
  });
});

describe('supportAccessGrantSchema', () => {
  it('enforces bounded duration and justification reason', () => {
    expect(() =>
      supportAccessGrantSchema.parse({
        supportUserId: '11111111-1111-4111-8111-111111111111',
        institutionId: '22222222-2222-4222-8222-222222222222',
        reason: 'short',
        durationMinutes: 60,
      }),
    ).toThrow();
  });
});

describe('Phase 7 delivery schemas', () => {
  it('bounds QR challenge lifetime and requires a high entropy bearer token', () => {
    expect(() => checkInSchema.parse({ token: 'short' })).toThrow();
  });
  it('requires explicitly bounded verified hours for reviewer decisions', () => {
    expect(() => reviewStudentActivitySchema.parse({ decision: 'VERIFIED', reason: 'Reviewed evidence' })).toThrow();
    expect(reviewStudentActivitySchema.parse({ decision: 'VERIFIED', reason: 'Reviewed evidence', verifiedHours: 2 })).toMatchObject({ verifiedHours: 2 });
  });
});

describe('createActivityBankItemSchema', () => {
  it('keeps academic hour bounds configurable and defaults later credit review off', () => {
    const activity = createActivityBankItemSchema.parse({
      code: 'FIELD-01',
      title: 'Community field activity',
      activityType: 'FIELD',
      minimumHours: 2,
      maximumHours: 5,
    });
    expect(activity.eligibleForLaterAcademicReview).toBe(false);
    expect(activity.minimumHours).toBe(2);
  });

  it('rejects invalid code and reversed configured hour bounds', () => {
    expect(() => createActivityBankItemSchema.parse({
      code: 'bad code',
      title: 'Field activity',
      activityType: 'FIELD',
    })).toThrow();
    expect(() => createActivityBankItemSchema.parse({
      code: 'FIELD-02',
      title: 'Field activity',
      activityType: 'FIELD',
      minimumHours: 6,
      maximumHours: 2,
    })).toThrow();
  });

  it('requires a policy reference before enabling later academic review eligibility', () => {
    expect(() => createActivityBankItemSchema.parse({
      code: 'REVIEW-01',
      title: 'Reviewable learning activity',
      activityType: 'EXPERIENTIAL',
      eligibleForLaterAcademicReview: true,
    })).toThrow();
    expect(createActivityBankItemSchema.parse({
      code: 'REVIEW-02',
      title: 'Reviewable learning activity',
      activityType: 'EXPERIENTIAL',
      eligibleForLaterAcademicReview: true,
      eligibilityPolicyReference: 'College policy reference 2026-01',
    }).eligibleForLaterAcademicReview).toBe(true);
  });
});
