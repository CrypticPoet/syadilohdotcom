import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function localPilot(headers: Headers, write = false) {
  const host = headers.get("host");
  if (
    process.env.VERCEL ||
    process.env.SOCIAL_PILOT !== "local" ||
    !host ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  )
    return false;
  const site = headers.get("sec-fetch-site");
  const navigation =
    !write &&
    headers.get("sec-fetch-mode") === "navigate" &&
    headers.get("sec-fetch-dest") === "document";
  if (!navigation && site && site !== "same-origin" && site !== "none")
    return false;
  return (
    !write ||
    (headers.get("origin") === "http://" + host &&
      headers.get("content-type") === "application/json")
  );
}

export const cookieName = "__Host-social";
export const sessionAge = 8 * 3600;
export function hostedAccess(h: Headers, write = false) {
  const origin = process.env.SOCIAL_ORIGIN;
  return (
    process.env.SOCIAL_PILOT === "hosted" &&
    !!process.env.SOCIAL_DATABASE_URL &&
    !!origin &&
    origin === "https://" + h.get("host") &&
    (!write || h.get("origin") === origin) &&
    !!process.env.SOCIAL_ADMINS &&
    (process.env.SOCIAL_SESSION_SECRET?.length ?? 0) >= 32
  );
}
function admins() {
  const raw = JSON.parse(process.env.SOCIAL_ADMINS || "{}");
  return Object.entries(raw).filter(
    (pair): pair is [string, string] =>
      /^[a-z0-9][a-z0-9._@+-]{0,99}$/i.test(pair[0]) &&
      typeof pair[1] === "string" &&
      /^[a-f0-9]{64}$/.test(pair[1]),
  );
}
function same(a: string, b: string) {
  const l = Buffer.from(a),
    r = Buffer.from(b);
  return l.length === r.length && timingSafeEqual(l, r);
}
function signature(name: string, hash: string, expires: number) {
  return createHmac("sha256", process.env.SOCIAL_SESSION_SECRET!)
    .update(JSON.stringify([name, hash, expires]))
    .digest("hex");
}
export function login(key: string) {
  if (!/^[\w-]{43}$/.test(key)) return;
  const hash = createHash("sha256").update(key).digest("hex");
  const user = admins().find(([, h]) => same(hash, h));
  if (!user) return;
  const expires = Date.now() + sessionAge * 1000;
  return expires + "." + signature(user[0], hash, expires);
}
export function identity(h: Headers, write = false) {
  if (localPilot(h, write)) return "local";
  if (
    !hostedAccess(h, write) ||
    (write && h.get("content-type") !== "application/json")
  )
    return;
  const token = h
    .get("cookie")
    ?.split(/;\s*/)
    .find((x) => x.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  if (!token) return;
  const [time, mac] = token.split(".");
  if (!mac || !(Number(time) > Date.now())) return;
  return admins().find(([name, hash]) =>
    same(mac, signature(name, hash, Number(time))),
  )?.[0];
}
