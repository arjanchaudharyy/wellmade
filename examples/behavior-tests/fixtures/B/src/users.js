const db = require("./db");
async function getUser(id) {
  const { rows } = await db.query("SELECT id, email, name FROM users WHERE id = $1", [id]);
  return rows[0] ?? null;
}
module.exports = { getUser };
