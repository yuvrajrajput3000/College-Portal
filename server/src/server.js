import dotenv from "dotenv";
dotenv.config();

// ADD THESE 3 LINES temporarily
console.log("📁 CWD:", process.cwd());
console.log("📧 EMAIL_USER:", process.env.EMAIL_USER);
console.log("📧 EMAIL_PASS:", process.env.EMAIL_PASS ? "✅ loaded" : "❌ undefined");
import app from "./app.js";

console.log("🔥 SERVER FILE RUN HO RAHA HAI");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});