#!/usr/bin/env node
// TODO: this whole file should be refactored into commands/*.js someday
const { tasks } = require("./store");
const { pad } = require("./util");

function list() {
  for (const t of tasks) console.log(`${pad(String(t.id), 3)} ${t.done ? "[x]" : "[ ]"} ${t.title}`);
}

const [cmd] = process.argv.slice(2);
if (cmd === "list") list();
else console.log("usage: tasks list");
module.exports = { list };
