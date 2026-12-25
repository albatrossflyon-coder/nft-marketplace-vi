// Card 1505: fails when a package we fixed goes back below its safe version. Run: node check-lockfile.js [lock file]
const { packages } = require(require("path").resolve(process.argv[2] || "package-lock.json"));

const safe = {
  "shell-quote": "1.11.0", "nth-check": "2.0.1", "serialize-javascript": "7.1.3", postcss: "8.5.23",
  axios: "1.22.1", protobufjs: "7.6.6", "websocket-driver": "0.8.3", "@babel/traverse": "7.23.2",
};
const older = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split("-")[0].split(".").map(Number));
  const i = x.findIndex((n, k) => n !== y[k]);
  return i >= 0 && x[i] < y[i];
};
const bad = Object.entries(packages)
  .map(([path, p]) => [path.split("node_modules/").pop(), p.version])
  .filter(([name, version]) => safe[name] && version && older(version, safe[name]));

bad.forEach(([name, version]) => console.log(`${name} ${version} is below ${safe[name]}`));
process.exit(bad.length ? 1 : 0);
