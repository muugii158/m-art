"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 flex flex-col gap-4">
      <label className="block">
        <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
          Email
        </span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-[46px] w-full border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-gold"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
          Password
        </span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="h-[46px] w-full border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-gold"
        />
      </label>

      {error && <p className="text-[12.5px] text-bad">{error}</p>}

      <button type="submit" disabled={busy} className="btn mt-2 w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>

      <p className="mt-3 text-center text-[11.5px] leading-relaxed text-dim">
        Accounts are created in Supabase. If you can sign in but land on
        &ldquo;no access&rdquo;, your profile role is not admin yet.
      </p>
    </form>
  );
}
