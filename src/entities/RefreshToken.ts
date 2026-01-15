// import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
// import { User } from './User';

// @Entity('refresh_tokens')
// export class RefreshToken {
//   @PrimaryGeneratedColumn('uuid')
//   id!: string;

//   @ManyToOne(() => User, (user) => (user as any).refreshTokens, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user!: User;

//   @Column()
//   userId!: string;

//   @Column({ unique: true })
//   tokenHash!: string;

//   @Column({ type: 'timestamptz' })
//   expiresAt!: Date;

//   @Column({ default: false })
//   revoked!: boolean;

//   @Column({
//     type: 'uuid', // ✅ Explicitly define as UUID type
//     nullable: true
//   })
//   replacedByTokenId?: string | null;

//   @CreateDateColumn()
//   createdAt!: Date;
// }



import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import type { User } from './User';
import { User as UserEntity } from './User';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => UserEntity, (user) => user.refreshTokens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ unique: true })
  tokenHash!: string;

  @Column({ type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ default: false })
  revoked!: boolean;

  // Self-referencing relation for token rotation
  @ManyToOne(() => RefreshToken, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'replacedByTokenId' })
  replacedByToken?: RefreshToken | null;

  @Column({ type: 'uuid', nullable: true, name: 'replacedByTokenId' })
  replacedId?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}