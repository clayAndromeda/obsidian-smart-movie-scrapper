import { execSync } from "child_process";
import { readFileSync } from "fs";

function run(cmd) {
	console.log(`> ${cmd}`);
	execSync(cmd, { stdio: "inherit" });
}

// Read version from package.json
const pkg = JSON.parse(readFileSync("package.json", "utf-8"));
const version = pkg.version;
// Obsidian/BRATはタグ名とmanifest.jsonのversionの一致を要求するため "v" は付けない
const tag = version;

console.log(`\nDeploying ${tag}...\n`);

run("git add package.json manifest.json versions.json");
run(`git commit -m "${tag}"`);
run(`git tag ${tag}`);
run("git push");
run("git push --tags");

console.log(`\n✅ ${tag} pushed. GitHub Actions will create the release.`);
