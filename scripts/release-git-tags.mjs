// Publishes each client package to its own immutable git tag whose tree root IS
// the built package (dist + package.json), so the packages install over plain
// npm:  npm install github:korzhy/fastchat-client#widget-v0.1.0
//
// npm's git installer reads the ref's root package.json, which is why each tag
// is a synthesized root-level package rather than a monorepo subdirectory.
// Inter-package file: deps are rewritten to the matching git ref.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, cpSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const dryRun = process.argv.includes("--dry-run");

const GIT_REPO = "github:korzhy/fastchat-client";
const PACKAGES = ["core", "widget", "admin-kit"];

const sh = process.platform === "win32";
const git = (args) => execFileSync("git", args, { cwd: repoRoot, stdio: "pipe" }).toString().trim();
const npm = (args, cwd) => execFileSync(sh ? "npm.cmd" : "npm", args, { cwd, stdio: "inherit", shell: sh });

const tagFor = (pkgDir) => {
  const meta = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  const shortName = meta.name.replace(/^@fastchat\//, "");
  return { meta, shortName, tag: `${shortName}-v${meta.version}` };
};

const gitSpecForDep = (depName) => {
  const short = depName.replace(/^@fastchat\//, "");
  const { tag } = tagFor(resolve(repoRoot, "packages", short));
  return `${GIT_REPO}#${tag}`;
};

console.log("Building all packages...");
npm(["run", "build"], repoRoot);

const created = [];
for (const pkg of PACKAGES) {
  const pkgDir = resolve(repoRoot, "packages", pkg);
  const { meta, tag } = tagFor(pkgDir);

  const stage = mkdtempSync(join(tmpdir(), `fcclient-${pkg}-`));
  cpSync(join(pkgDir, "dist"), join(stage, "dist"), { recursive: true });

  const published = { ...meta };
  for (const field of ["dependencies", "peerDependencies"]) {
    const deps = published[field];
    if (!deps) continue;
    for (const dep of Object.keys(deps)) {
      if (dep.startsWith("@fastchat/") && String(deps[dep]).startsWith("file:")) {
        deps[dep] = gitSpecForDep(dep);
      }
    }
  }
  delete published.devDependencies;
  delete published.scripts;
  writeFileSync(join(stage, "package.json"), JSON.stringify(published, null, 2) + "\n");

  console.log(`\n=== ${meta.name}@${meta.version} -> tag ${tag} ===`);
  if (dryRun) {
    console.log(`  (dry run) deps: ${JSON.stringify(published.dependencies ?? {})}`);
    continue;
  }

  const tmpIndex = join(stage, ".git-index");
  const env = { ...process.env, GIT_INDEX_FILE: tmpIndex, GIT_WORK_TREE: stage };
  const runGit = (args) => execFileSync("git", args, { cwd: repoRoot, env, stdio: "pipe" }).toString().trim();

  runGit(["add", "--all"]);
  const tree = runGit(["write-tree"]);
  const commit = runGit(["commit-tree", tree, "-m", `Release ${meta.name}@${meta.version}`]);
  git(["tag", "-f", tag, commit]);
  git(["push", "-f", "origin", `refs/tags/${tag}`]);
  created.push(tag);
  rmSync(stage, { recursive: true, force: true });
}

if (!dryRun) console.log(`\nPushed tags: ${created.join(", ")}`);
