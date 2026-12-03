import postgres from 'postgres';
import 'dotenv/config.js';

const sql = postgres({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT) || 5432,
    database: process.env.PGDB || 'test',
    username: process.env.PGUSER || 'server_user',
    password: process.env.PGPASSWORD || 'server_user',
});

export default sql;