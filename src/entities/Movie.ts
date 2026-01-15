// // import 'reflect-metadata';
// import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
// import { User } from './User';

// @Entity('movies')
// export class Movie {
//   @PrimaryGeneratedColumn('uuid')
//   id!: string;

//   @Column({ nullable: false })
//   title!: string;

//   @Column()
//   publishingYear!: number;

//   @Column()
//   poster!: string;

//   @ManyToOne(() => User, (user: User) => user.movies, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user!: User;

//   @Column()
//   userId!: string;

//   @CreateDateColumn()
//   createdAt!: Date;

//   @UpdateDateColumn()
//   updatedAt!: Date;
// }


import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import type { User } from './User';
import { User as UserEntity } from './User';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: false })
  title!: string;

  @Column({ type: 'timestamptz', nullable: false })
  publishingYear!: Date;

  @Column({ nullable: false })
  poster!: string;

  @ManyToOne(() => UserEntity, (user) => user.movies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'uuid' })
  userId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}