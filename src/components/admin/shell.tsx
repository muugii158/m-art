import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut } from "@/app/admin/actions";
import type { AdminUser } from "@/lib/admin";

const icons = {
  grid: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
  ),
  layout: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="3" width="18" height="18" /><path d="M3 9h18M9 9v12" /></svg>
  ),
  image: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="4" width="18" height="16" /><path d="m3 16 5-5 4 4 3-3 6 6" /><circle cx="8.5" cy="9" r="1.4" /></svg>
  ),
  users: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="9" cy="8" r="3.4" /><path d="M3 20c0-3.4 2.7-5.6 6-5.6s6 2.2 6 5.6M16 5.2a3.4 3.4 0 0 1 0 6.6M17 14.6c2.4.5 4 2.5 4 5.4" /></svg>
  ),
  tag: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 3h8l10 10-8 8L3 11Z" /><circle cx="7.5" cy="7.5" r="1.4" /></svg>
  ),
  bag: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 7h16l-1.4 13H5.4Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
  ),
};

const NAV = [
  { href: "/admin", label: "Dashboard", icon: icons.grid },
  { href: "/admin/site", label: "Site editor", icon: icons.layout },
  { href: "/admin/artworks", label: "Artworks", icon: icons.image },
  { href: "/admin/artists", label: "Artists", icon: icons.users },
  { href: "/admin/categories", label: "Categories", icon: icons.tag },
  { href: "/admin/orders", label: "Orders", icon: icons.bag },
];

function Logomark() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="var(--gold)" strokeWidth="1.5" aria-hidden>
      <path d="M11 4v9H4m0 6h9v9m6 0v-9h9m0-6h-9V4" />
      <rect x="11" y="11" width="10" height="10" />
    </svg>
  );
}

export function AdminShell({
  user,
  active,
  title,
  actions,
  children,
}: {
  user: AdminUser;
  active: string;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-[238px] flex-shrink-0 border-r border-line bg-bg2">
        <div className="flex items-center gap-3 border-b border-line px-5 py-6">
          <Logomark />
          <div>
            <div className="font-display text-xl leading-none tracking-[0.28em]">
              M·ART
            </div>
            <div className="mt-1 text-[8px] tracking-[0.3em] text-gold-soft">
              ADMIN
            </div>
          </div>
        </div>

        <nav className="py-4">
          {NAV.map((item) => {
            const on =
              item.href === "/admin"
                ? active === "Dashboard"
                : active === item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 border-l-2 px-5 py-3 text-[13.5px] ${
                  on
                    ? "border-gold bg-gold/8 text-gold-soft"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-line px-5 py-4 text-xs text-dim">
          Signed in as
          <div className="mt-1 text-[13px] text-ink">
            {user.fullName || user.email}
          </div>
          <form action={signOut} className="mt-3">
            <button type="submit" className="text-[12px] text-gold-soft">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-grow">
        <header className="flex h-[66px] items-center justify-between border-b border-line bg-bg2 px-7">
          <h1 className="font-display text-2xl">{title}</h1>
          <div className="flex items-center gap-4">
            {actions}
            <ThemeToggle />
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
