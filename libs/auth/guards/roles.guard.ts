import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '../decorator/roles.decorator';
import { Role } from '@data/roles';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowed || allowed.length === 0) return true;

    const req: Request = context.switchToHttp().getRequest();
    const roleHeader = (
      req.headers['x-role'] as string | undefined
    )?.toUpperCase() as Role | undefined;

    if (!roleHeader || !allowed.includes(roleHeader)) {
      throw new ForbiddenException('You do not have permission');
    }
    return true;
  }
}
