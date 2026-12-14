import { BadRequestException, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { IdentityService } from './identity.service';
import { TenantScopeGuard } from './tenant-scope.guard';

describe('TenantScopeGuard', () => {
  let reflector: Reflector;
  let identityServiceMock: { authorizeTenantAccess: jest.Mock };
  let guard: TenantScopeGuard;

  beforeEach(() => {
    reflector = new Reflector();
    identityServiceMock = {
      authorizeTenantAccess: jest.fn().mockResolvedValue({
        institutionId: 'inst-1',
        institutionSlug: 'college-a',
      }),
    };
    guard = new TenantScopeGuard(reflector, identityServiceMock as unknown as IdentityService);
  });

  function mockContext(req: Record<string, unknown>): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => req,
      }),
      getHandler: () => (() => {}),
      getClass: () => class {},
    } as unknown as ExecutionContext;
  }

  it('rejects unauthenticated requests with 401', async () => {
    const ctx = mockContext({ params: { slug: 'college-a' }, header: () => undefined });
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects invalid institution slug with 400', async () => {
    const ctx = mockContext({
      principal: { userId: 'u1' },
      params: { slug: 'INVALID_SLUG!' },
      header: () => undefined,
    });
    await expect(guard.canActivate(ctx)).rejects.toThrow(BadRequestException);
  });

  it('resolves tenant context via IdentityService and attaches req.tenant', async () => {
    const req: Record<string, unknown> = {
      principal: { userId: 'u1' },
      params: { slug: 'college-a' },
      header: () => undefined,
      requestId: 'req-1',
    };
    const ok = await guard.canActivate(mockContext(req));
    expect(ok).toBe(true);
    expect(req.tenant).toEqual({
      institutionId: 'inst-1',
      institutionSlug: 'college-a',
    });
  });
});
