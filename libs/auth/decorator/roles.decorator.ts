import { Role } from '@data/roles';
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export function RolesAllowed(roles: Role[]) {
  return SetMetadata(ROLES_KEY, roles);
}
