import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';
// import { Role } from '@data';
import { Role } from '../../../../../libs/data/roles';

@Entity()
@Unique(['user', 'organization'])
export class UserOrgRole {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (u) => u.memberships, { eager: true })
  user!: User;

  @ManyToOne(() => Organization, { eager: true })
  organization!: Organization;

  @Column({ type: 'simple-enum', enum: Role })
  role!: Role;
}
