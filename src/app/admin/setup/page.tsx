export const dynamic = "force-dynamic";

export default function SetupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-[520px]">
        <h1 className="font-display text-3xl">Connect Supabase first</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted">
          The admin panel needs the database. Add these two environment
          variables — locally in <code>.env.local</code>, and on Vercel under
          Settings → Environment Variables — then redeploy.
        </p>
        <pre className="mt-6 overflow-x-auto border border-line bg-bg2 p-4 text-[12px] text-gold-soft">
{`NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>`}
        </pre>
        <p className="mt-6 text-[12.5px] leading-relaxed text-dim">
          Use the anon public key, never the service role key — anything with a
          NEXT_PUBLIC_ prefix is sent to every visitor&rsquo;s browser.
        </p>
      </div>
    </div>
  );
}
