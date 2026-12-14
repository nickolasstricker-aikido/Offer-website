// Runs after `next build` (see `npm run build:zen`).
//
// A standalone build only copies the modules Next traced into .next/standalone. Zen is
// preloaded with `node -r`, so Next never sees it and it has to be copied in by hand.
// Standalone output also leaves out public/ and .next/static, so pages render unstyled
// without them.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const standalone = path.join(root, ".next", "standalone");

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true, dereference: true });
  console.log(`copy-zen: ${path.relative(root, from)} -> ${path.relative(root, to)}`);
}

copy(path.join(root, "node_modules", "@aikidosec", "firewall"), path.join(standalone, "node_modules", "@aikidosec", "firewall"));
copy(path.join(root, "public"), path.join(standalone, "public"));
copy(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"));
