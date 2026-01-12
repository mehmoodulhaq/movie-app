// import { MigrationInterface, QueryRunner } from 'typeorm';

// export class Init1680000000000 implements MigrationInterface {
//   name = 'Init1680000000000';

//   public async up(queryRunner: QueryRunner): Promise<void> {
//     await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

//     await queryRunner.query(`
//       CREATE TABLE "users" (
//         "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
//         "email" character varying NOT NULL UNIQUE,
//         "name" character varying NOT NULL,
//         "password" character varying NOT NULL,
//         "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
//         "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
//       );
//     `);

//     await queryRunner.query(`
//       CREATE TABLE "movies" (
//         "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
//         "title" character varying NOT NULL,
//         "publishingYear" integer,
//         "poster" character varying,
//         "userId" uuid,
//         "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
//         "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
//         CONSTRAINT "FK_movies_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
//       );
//     `);

//     await queryRunner.query(`
//       CREATE TABLE "refresh_tokens" (
//         "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
//         "userId" uuid,
//         "tokenHash" character varying NOT NULL UNIQUE,
//         "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL,
//         "revoked" boolean DEFAULT false,
//         "replacedByTokenId" uuid,
//         "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
//         CONSTRAINT "FK_refresh_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
//       );
//     `);

//     await queryRunner.query(`
//       CREATE INDEX "IDX_refresh_tokenHash" ON "refresh_tokens" ("tokenHash");
//     `);
//   }

//   public async down(queryRunner: QueryRunner): Promise<void> {
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_tokenHash"`);
//     await queryRunner.query(`DROP TABLE IF EXISTS "refresh_tokens"`);
//     await queryRunner.query(`DROP TABLE IF EXISTS "movies"`);
//     await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
//     // Note: do not drop extension automatically in case other DB objects rely on it
//   }
// }


import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1680000000000 implements MigrationInterface {
  name = 'Init1680000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL UNIQUE,
        "name" character varying NOT NULL,
        "password" character varying NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
      );
    `);

    // Create movies table
    await queryRunner.query(`
      CREATE TABLE "movies" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "publishingYear" integer NOT NULL,
        "poster" character varying NOT NULL,
        "userId" uuid NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        CONSTRAINT "FK_movies_user" 
          FOREIGN KEY ("userId") 
          REFERENCES "users"("id") 
          ON DELETE CASCADE
      );
    `);

    // Create refresh_tokens table
    await queryRunner.query(`
      CREATE TABLE "refresh_tokens" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "tokenHash" character varying NOT NULL UNIQUE,
        "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL,
        "revoked" boolean DEFAULT false,
        "replacedByTokenId" uuid,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        CONSTRAINT "FK_refresh_tokens_user" 
          FOREIGN KEY ("userId") 
          REFERENCES "users"("id") 
          ON DELETE CASCADE,
        CONSTRAINT "FK_refresh_tokens_replacedByToken" 
          FOREIGN KEY ("replacedByTokenId") 
          REFERENCES "refresh_tokens"("id") 
          ON DELETE SET NULL
      );
    `);

    // Create indexes for better performance
    await queryRunner.query(`
      CREATE INDEX "IDX_refresh_tokens_tokenHash" ON "refresh_tokens" ("tokenHash");
      CREATE INDEX "IDX_refresh_tokens_userId" ON "refresh_tokens" ("userId");
      CREATE INDEX "IDX_refresh_tokens_expiresAt" ON "refresh_tokens" ("expiresAt");
      CREATE INDEX "IDX_refresh_tokens_revoked" ON "refresh_tokens" ("revoked");
      CREATE INDEX "IDX_movies_userId" ON "movies" ("userId");
      CREATE INDEX "IDX_users_email" ON "users" ("email");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_email"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_movies_userId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_tokens_revoked"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_tokens_expiresAt"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_tokens_userId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_tokens_tokenHash"`);

    // Drop tables in reverse order (due to foreign key constraints)
    await queryRunner.query(`DROP TABLE IF EXISTS "refresh_tokens"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "movies"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);

    // Note: Do not drop uuid-ossp extension as other objects might depend on it
  }
}