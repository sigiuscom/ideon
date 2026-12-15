import { readFileSync } from "node:fs";

const audit = JSON.parse(readFileSync(process.argv[2], "utf8"));
// Transitive advisories through @boxyhq/saml-jackson: it pins mssql 12.2.1,
// which pulls tedious 19.x. npm's only fix is a breaking downgrade of
// saml-jackson to 0.4.2, so these stay allowlisted until upstream bumps.
const allowed = new Set([
  "@boxyhq/saml-jackson",
  "mssql",
  "node-forge",
  "tedious",
]);

const vulnerabilities = Object.entries(audit.vulnerabilities ?? {}).filter(
  ([name, vulnerability]) =>
    !allowed.has(name) &&
    ["high", "critical"].includes(vulnerability.severity),
);

if (vulnerabilities.length === 0) {
  console.log(
    "Only known unpatched audit entries remain via @boxyhq/saml-jackson.",
  );
  process.exit(0);
}

for (const [name, vulnerability] of vulnerabilities) {
  console.error(`${name}: ${vulnerability.severity} ${vulnerability.range}`);
}
process.exit(1);
