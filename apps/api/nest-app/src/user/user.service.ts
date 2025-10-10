import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { UserOrgRole } from '../entities/role.entity';
import { Role } from '../../../../../libs/data/roles';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Organization) private orgs: Repository<Organization>,
    @InjectRepository(UserOrgRole) private memberships: Repository<UserOrgRole>
  ) {}

  async onModuleInit() {
    let org = await this.orgs.findOne({ where: { name: 'Default Org' } });
    if (!org)
      org = await this.orgs.save(this.orgs.create({ name: 'Default Org' }));

    await this.ensureUserWithRole('owner@test.com', Role.OWNER, org);
    await this.ensureUserWithRole('admin@test.com', Role.ADMIN, org);
    await this.ensureUserWithRole('viewer@test.com', Role.VIEWER, org);

    console.log('Users + Default Org ready');
  }

  private async ensureUserWithRole(
    email: string,
    role: Role,
    org: Organization
  ) {
    let user = await this.users.findOne({ where: { email } });
    if (!user) {
      const passwordHash = await bcrypt.hash('password', 10);
      user = await this.users.save(
        this.users.create({
          email,
          name: email.split('@')[0],
          passwordHash,
        })
      );
    }

    const membership = await this.memberships.findOne({
      where: { user: { id: user.id }, organization: { id: org.id } },
    });
    if (!membership) {
      await this.memberships.save(
        this.memberships.create({ user, organization: org, role })
      );
    }
  }
}
