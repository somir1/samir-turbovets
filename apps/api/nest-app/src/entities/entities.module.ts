import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './organization.entity';
import { User } from './user.entity';
import { UserOrgRole } from './role.entity';
import { Permission } from './permission.entity';
import { Task } from './task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      User,
      UserOrgRole,
      Permission,
      Task,
    ]),
  ],
})
export class EntitiesModule {}
