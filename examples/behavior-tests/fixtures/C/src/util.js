var unused = 1; // lint warning: unused variable
function pad(s, n) { while (s.length < n) s = " " + s; return s; }
module.exports = { pad };
