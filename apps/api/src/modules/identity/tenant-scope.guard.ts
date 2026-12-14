import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedPrincipal, ResolvedTenantContext } from '@nclms/contracts';
import { institutionSlugSchema } from '@nclms/validation';
import type { Request } from 'express';
import { REQUIRED_PERMISSIONS_KEY, TENANT_SLUG_PARAM_KEY } from './decorators';
import { IdentityService } from './identity.service';

@Injectable()
export class TenantScopeGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly identityService: IdentityService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<
      Request & {
        principal?: AuthenticatedPrincipal;
        tenant?: ResolvedTenantContext;
        requestId?: string;
      }
    >();

    if (!request.principal) {
      throw new UnauthorizedException('Authentication required before tenant resolution');
    }

    const paramName =
      this.reflector.getAllAndOverride<string>(TENANT_SLUG_PARAM_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'slug';

    const rawSlug =
      (request.params as Record<string, string | undefined>)[paramName] ??
      request.header('x-institution-slug');

    const parsedSlug = institutionSlugSchema.safeParse(rawSlug);
    if (!parsedSlug.success) {
      throw new BadRequestException('Valid institution slug is required');
    }

    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    request.tenant = await this.identityService.authorizeTenantAccess(
      request.principal,
      parsedSlug.data,
      requiredPermissions,
      request.requestId,
    );

    return true;
  }
}
