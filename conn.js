import "dotenv/config";
import pg from "pg";

const { Client } = pg;

const client = new Client({
    connectionString: "postgresql://postgres:xrTGbi2BdPrtISIQ@db.tesppuowqxbcarragoeb.supabase.co:5432/postgres",
    ssl: {
        rejectUnauthorized: true, // REQUIRED for Supabase
    },
});

(async () => {
    try {
        console.log("Connecting to DB...");
        await client.connect();

        console.log("✅ Connected successfully");

        const res = await client.query("SELECT now()");
        console.log("DB time:", res.rows[0]);

    } catch (err) {
        console.error("❌ Connection failed");
        console.error(err.message);
    } finally {
        await client.end();
    }
})();
