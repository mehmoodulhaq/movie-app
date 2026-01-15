import type { MigrationInterface, QueryRunner } from "typeorm";

export class FixMovieYearType1768319281754 implements MigrationInterface {
    name = 'FixMovieYearType1768319281754'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "movies" DROP COLUMN "publishingYear"`);
        await queryRunner.query(`ALTER TABLE "movies" ADD "publishingYear" TIMESTAMP WITH TIME ZONE NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "movies" DROP COLUMN "publishingYear"`);
        await queryRunner.query(`ALTER TABLE "movies" ADD "publishingYear" integer NOT NULL`);
    }

}
