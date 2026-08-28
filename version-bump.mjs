import { readFileSync, writeFileSync } from "fs";

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const { version } = packageJson;

const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
manifest.version = version;
writeFileSync("manifest.json", JSON.stringify(manifest, null, "\t") + "\n");

// versions.json はバージョン -> 必要な最低Obsidianバージョンの対応表
const versions = JSON.parse(readFileSync("versions.json", "utf8"));
versions[version] = manifest.minAppVersion;
const versionsLine = Object.entries(versions)
	.map(([v, minApp]) => `"${v}": "${minApp}"`)
	.join(", ");
writeFileSync("versions.json", `{ ${versionsLine} }\n`);

console.log(`Bumped manifest.json / versions.json to ${version}`);
