// Minimal CLI parsing shared by the pipeline scripts.
// Supports "--key value", "--flag" (boolean) and "-h"/"--help".

// spec: { "key": { default, help, flag?, num? } }
export function parseArgs(argv, spec) {
  const opts = {};
  for (const [k, v] of Object.entries(spec)) opts[k] = v.default;
  let help = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      help = true;
      continue;
    }
    if (!a.startsWith("--")) throw new Error(`unexpected argument: ${a}`);
    const key = a.slice(2);
    if (!(key in spec)) throw new Error(`unknown option: --${key}`);
    if (spec[key].flag) {
      opts[key] = true;
      continue;
    }
    const val = argv[++i];
    if (val === undefined) throw new Error(`missing value for --${key}`);
    opts[key] = spec[key].num ? Number(val) : val;
  }
  return { opts, help };
}

export function printHelp(scriptRelPath, summary, spec, extra = "") {
  console.log(`Usage: node ${scriptRelPath} [options]`);
  console.log(`\n${summary}\n`);
  for (const [k, v] of Object.entries(spec)) {
    const def = v.default !== undefined ? ` (default: ${JSON.stringify(v.default)})` : "";
    console.log(`  --${k}${v.flag ? "" : " <value>"}${def}  ${v.help}`);
  }
  if (extra) console.log(`\n${extra}`);
  console.log("\n-h, --help  show this help");
}
