import { LoginForm } from "./login-form";
import { hasSupabase } from "@/lib/content";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <div className="text-center">
          <div className="font-display text-3xl tracking-[0.3em]">M·ART</div>
          <div className="mt-2 text-[9px] tracking-[0.34em] text-muted">
            GALLERY ADMIN
          </div>
        </div>

        {hasSupabase ? (
          <LoginForm />
        ) : (
          <p className="mt-10 text-center text-sm leading-relaxed text-muted">
            Supabase is not connected yet. Add
            NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the
            environment, then reload.
          </p>
        )}
      </div>
    </div>
  );
}
