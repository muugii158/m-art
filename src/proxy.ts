import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Everything except API routes, the admin panel, Next internals and
  // static files. The admin panel has no language prefix — it is one
  // interface for the people who run the gallery.
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
};
