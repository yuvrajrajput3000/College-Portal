import bcrypt from "bcryptjs";
import db from "../config/db.js";

const hash = await bcrypt.hash("Admin@123", 10);
await db.query(
  "UPDATE users SET password = ? WHERE role = 'admin'",
  [hash]
);
console.log("✅ Admin password set ho gaya!");
process.exit(0);