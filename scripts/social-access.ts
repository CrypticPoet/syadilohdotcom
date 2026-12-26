import { createHash, randomBytes } from "node:crypto";
const names = process.argv.slice(2);
if (
  !names.length ||
  new Set(names).size !== names.length ||
  names.some(
    (n) =>
      !/^[a-z0-9][a-z0-9._@+-]{0,99}$/i.test(n) ||
      ["local", "worker", "constructor"].includes(n),
  )
) {
  throw Error(
    "Pass unique admin names, e.g. npm run social:access -- editor reviewer",
  );
}
const make = () => randomBytes(32).toString("base64url");
const admins: Record<string, string> = {};
console.log("Private sign-in keys. Give each admin only their own key.");
for (const name of names) {
  const key = make();
  admins[name] = createHash("sha256").update(key).digest("hex");
  console.log(name, key);
}
console.log("\nServer secrets for a new environment");
console.log("SOCIAL_ADMINS=" + JSON.stringify(admins));
console.log("SOCIAL_SESSION_SECRET=" + make());
console.log("STHGILF_PUBLISH_TOKEN=" + make());
