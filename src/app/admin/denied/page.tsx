import { signOut } from "../actions";

export const dynamic = "force-dynamic";

export default function DeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-[440px] text-center">
        <h1 className="font-display text-3xl">No access</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted">
          You are signed in, but this account is not an admin. Run this in the
          Supabase SQL editor with your own email address, then sign in again:
        </p>
        <pre className="mt-6 overflow-x-auto border border-line bg-bg2 p-4 text-left text-[12px] text-gold-soft">
{`update public.profiles
   set role = 'admin'
 where email = 'you@example.com';`}
        </pre>
        <form action={signOut} className="mt-8">
          <button type="submit" className="btn-ghost">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
