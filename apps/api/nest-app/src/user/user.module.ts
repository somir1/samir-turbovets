import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { UserOrgRole } from '../entities/role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Organization, UserOrgRole])],
  providers: [UserService],
})
export class UserModule {}
