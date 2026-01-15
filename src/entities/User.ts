


import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import type { Movie } from './Movie';
import { Movie as MovieEntity } from './Movie';
import type { RefreshToken } from './RefreshToken';
import { RefreshToken as RefreshTokenEntity } from './RefreshToken';

// Using thunks for relations to ensure compatibility with minified production builds

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  name!: string;

  @Column({ length: 255 })
  password!: string;

  @OneToMany(() => MovieEntity, (movie) => movie.user, { cascade: true })
  movies!: Movie[];

  @OneToMany(() => RefreshTokenEntity, (refreshToken) => refreshToken.user, { cascade: true })
  refreshTokens!: RefreshToken[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}