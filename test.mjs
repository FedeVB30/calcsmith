// Smoke tests: every calculator computes sane results with its default values,
// and the build produces a page per calculator. Run with: npm test
import { readdirSync, readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { execSync } from "child_process";

const ROOT = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const ok = (cond, msg) => {
  if (cond) console.log("  ok:", msg);
  else { console.error("  FAIL:", msg); failures++; }
};

console.log("1) Calculators compute with default values");
const files = readdirSync(join(ROOT, "calculators")).filter(f => f.endsWith(".mjs"));
for (const f of files) {
  const c = (await import(pathToFileURL(join(ROOT, "calculators", f)).href)).default;
  const values = {};
  for (const fld of c.fields) {
    values[fld.id] = fld.type === "select"
      ? (fld.default ?? fld.options[0].value)
      : (fld.default ?? 1);
  }
  let rows = null, threw = false;
  try { rows = c.compute(values); } catch (e) { threw = true; }
  ok(!threw, `${c.slug}: compute() does not throw`);
  ok(Array.isArray(rows) && rows.length > 0, `${c.slug}: returns at least one result row`);
  if (Array.isArray(rows)) for (const r of rows) {
    ok(typeof r.label === "string" && r.label.length > 0, `${c.slug}: row has a label`);
    ok(typeof r.value === "string" || isFinite(r.value), `${c.slug}: "${r.label}" value is finite or text`);
  }
}

console.log("2) Build produces the site");
execSync("node build.js", { cwd: ROOT, stdio: "pipe" });
ok(existsSync(join(ROOT, "dist", "index.html")), "dist/index.html exists");
ok(existsSync(join(ROOT, "dist", "sitemap.xml")), "dist/sitemap.xml exists");
ok(existsSync(join(ROOT, "dist", "formulas.js")), "dist/formulas.js exists");
for (const f of files) {
  const c = (await import(pathToFileURL(join(ROOT, "calculators", f)).href)).default;
  const page = join(ROOT, "dist", c.slug, "index.html");
  ok(existsSync(page), `dist/${c.slug}/index.html exists`);
  if (existsSync(page)) {
    const html = readFileSync(page, "utf8");
    ok(html.includes(`<h1>`) && html.includes("data-config"), `${c.slug}: page has h1 and form config`);
  }
}
const formulas = readFileSync(join(ROOT, "dist", "formulas.js"), "utf8");
ok(!formulas.includes("compute("), "formulas.js: methods were converted to plain functions");

console.log(failures === 0 ? "\nAll tests passed." : `\n${failures} test(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
