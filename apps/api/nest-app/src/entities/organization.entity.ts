import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @ManyToOne(() => Organization, (o) => o.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  parent?: Organization | null;

  @OneToMany(() => Organization, (o) => o.parent)
  children!: Organization[];
}
