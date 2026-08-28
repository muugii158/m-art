import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Use these instead of next/link and next/navigation so every link
// keeps the visitor in the language they are browsing in.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
