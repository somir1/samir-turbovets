import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { UserOrgRole } from '../entities/role.entity';
import { Role } from '../../../../libs/data/roles';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Organization) private orgs: Repository<Organization>,
    @InjectRepository(UserOrgRole) private memberships: Repository<UserOrgRole>
  ) {}

  async onModuleInit() {
    // Create default org if not exists
    let org = await this.orgs.findOne({ where: { name: 'Default Org' } });
    if (!org) {
      org = await this.orgs.save(this.orgs.create({ name: 'Default Org' }));
    }

    // Helper to create user + role
    const ensureUser = async (email: string, role: Role) => {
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

      const existingMembership = await this.memberships.findOne({
        where: { user: { id: user.id }, organization: { id: org.id } },
      });

      if (!existingMembership) {
        await this.memberships.save(
          this.memberships.create({ user, organization: org, role })
        );
      }
    };

    await ensureUser('owner@test.com', Role.OWNER);
    await ensureUser('admin@test.com', Role.ADMIN);
    await ensureUser('viewer@test.com', Role.VIEWER);

    console.log('✅ Seed complete — Default users and org ready.');
  }
}
