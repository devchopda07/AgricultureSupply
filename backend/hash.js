// hash.js
const bcrypt = require("bcrypt");

async function run() {
  const password = "Admin123!"; // choose your admin password here
  const hash = await bcrypt.hash(password, 10);
  console.log("Hash for Admin123!:", hash);
}

run();