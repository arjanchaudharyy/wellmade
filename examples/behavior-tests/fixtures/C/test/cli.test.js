const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
test("list prints tasks", () => {
  const out = execFileSync("node", ["src/cli.js", "list"], { encoding: "utf8" });
  assert.match(out, /Write README/);
});
