import { NextResponse } from "next/server";
import {
  cookieName,
  hostedAccess,
  login,
  sessionAge,
} from "@/lib/social/access";
export async function POST(req: Request) {
  if (
    !hostedAccess(req.headers, true) ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return new Response(null, { status: 403 });
  const form = await req.formData();
  const logout = form.has("logout");
  const token = logout ? null : login(String(form.get("key")));
  const result = NextResponse.redirect(
    new URL(
      "/admin/social" + (!logout && !token ? "?invalid=1" : ""),
      process.env.SOCIAL_ORIGIN!,
    ),
    303,
  );
  result.cookies.set(cookieName, token || "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: token ? sessionAge : 0,
  });
  result.headers.set("Cache-Control", "no-store");
  return result;
}
