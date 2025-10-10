import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { UserOrgRole } from '../entities/role.entity';
import { Role } from '../../../../../libs/data/roles';

@Injectable()
export class UserService implements OnModuleInit {
  private readonly log = new Logger(UserService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Organization)
    private readonly orgs: Repository<Organization>,
    @InjectRepository(UserOrgRole)
    private readonly memberships: Repository<UserOrgRole>
  ) {}

  async onModuleInit() {
    let org = await this.orgs.findOne({ where: { name: 'Default Org' } });
    if (!org)
      org = await this.orgs.save(this.orgs.create({ name: 'Default Org' }));

    const ensureUser = async (email: string, name: string) => {
      let u = await this.users.findOne({ where: { email } });
      if (!u) {
        u = this.users.create({
          email,
          name,
          passwordHash: await bcrypt.hash('password', 10),
        });
        u = await this.users.save(u);
        this.log.log(`Seeded user ${email} (${u.id})`);
      }
      return u;
    };

    const owner = await ensureUser('owner@test.com', 'Owner User');
    const admin = await ensureUser('admin@test.com', 'Admin User');
    const viewer = await ensureUser('viewer@test.com', 'Viewer User');

    const ensureMembership = async (user: User, role: Role) => {
      const exists = await this.memberships.findOne({
        where: { user: { id: user.id }, organization: { id: org.id } },
        relations: ['user', 'organization'],
      });
      if (!exists) {
        await this.memberships.save(
          this.memberships.create({ user, organization: org, role })
        );
        this.log.log(`Granted ${role} in Default Org to ${user.email}`);
      }
    };

    await ensureMembership(owner, Role.OWNER);
    await ensureMembership(admin, Role.ADMIN);
    await ensureMembership(viewer, Role.VIEWER);

    this.log.log(`Default Org ID: ${org.id}`);
  }
}
