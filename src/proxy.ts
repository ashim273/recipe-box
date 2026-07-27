import { NextRequest, NextResponse } from "next/server";
import { GATE_COOKIE_NAME, isValidGateCookie } from "@/lib/gate";

export function proxy(request: NextRequest) {
  if (isValidGateCookie(request.cookies.get(GATE_COOKIE_NAME)?.value)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

// Gate everything except the login page itself and static/image assets.
export const config = {
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico).*)"],
};
