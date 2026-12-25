// In-memory stand-in for the ClawHub backend: one benign staged plugin.
import { createHash } from "node:crypto";
import { createServer } from "node:http";
const port = 8787, base = `http://127.0.0.1:${port}`;
const contents = {
  "package.json": JSON.stringify({ name: "proof-plugin", version: "1.0.0", type: "module", main: "index.js", openclaw: { extensions: ["./index.js"] } }, null, 2),
  "openclaw.plugin.json": JSON.stringify({ id: "proof-plugin", name: "Proof plugin", version: "1.0.0", configSchema: { type: "object", properties: {} } }, null, 2),
  "index.js": "export default { id: 'proof-plugin', register() {} };\n",
};
const files = Object.entries(contents).map(([path, text]) => ({
  path, size: Buffer.byteLength(text), sha256: createHash("sha256").update(text).digest("hex"), url: `${base}/files/${path}`, contentType: "text/plain",
}));
let claimed = false;
createServer(async (req, res) => {
  if (req.url.startsWith("/files/")) return res.end(contents[req.url.slice(7)]);
  let body = ""; for await (const chunk of req) body += chunk;
  const { path, args } = JSON.parse(body);
  const input = args[0] ?? {};
  let value = null;
  if (path.endsWith("claimPrePublicationChecks") && !claimed) {
    claimed = true;
    value = {
      attemptId: "proofattempt00000000000000000001", claimId: "proof-claim", kind: "package", slug: "proof-plugin", displayName: "Proof plugin", version: "1.0.0",
      artifactFingerprint: "f".repeat(64), files, checkClaimExpiresAt: Date.now() + 70 * 60_000, createdAt: Date.now(),
      scanContext: { package: { name: "proof-plugin", family: "code-plugin" }, release: { version: "1.0.0" } },
    };
  } else if (path.endsWith("completePrePublicationChecks")) value = { status: input.clawscan?.status === "clean" ? "finalized" : "pending_checks" };
  console.log(JSON.stringify({ backend: path, ...(path.includes("complete") ? { trufflehog: input.trufflehog?.status, clawscan: input.clawscan, response: value } : { claimed: Boolean(value) }) }));
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ status: "success", value, logLines: [] }));
}).listen(port, "127.0.0.1", () => console.log("backend ready"));
