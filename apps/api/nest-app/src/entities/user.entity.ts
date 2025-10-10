import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserOrgRole } from './user-org-role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  name!: string;

  @Column()
  passwordHash!: string;

  @OneToMany(() => UserOrgRole, (m) => m.user)
  memberships!: UserOrgRole[];
}
