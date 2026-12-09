import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import db from './src/config/db.js';

async function check() {
  const [rows] = await db.query('SELECT * FROM approved_students');
  console.log("ALL approved_students:");
  console.log(rows);
  process.exit(0);
}
check();
