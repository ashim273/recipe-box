import { submitGatePassword } from "@/lib/actions/gate-actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const { from, error } = await searchParams;

  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-cream px-4">
      <form
        action={submitGatePassword}
        className="flex w-full max-w-sm flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card"
      >
        <div className="text-center">
          <span className="text-3xl">🍽️</span>
          <h1 className="mt-2 font-heading text-xl text-ink">Recipe Box</h1>
          <p className="mt-1 text-sm text-ink-muted">Enter the password to open your recipes.</p>
        </div>

        <input type="hidden" name="from" value={from ?? "/"} />

        <input
          type="password"
          name="password"
          placeholder="Password"
          autoFocus
          className="rounded-control border border-border bg-cream px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
        />

        {error && <p className="text-sm text-rose-strong">That password isn&apos;t right — try again.</p>}

        <button
          type="submit"
          className="rounded-control bg-sage px-4 py-2 text-sm font-medium text-sage-strong hover:brightness-95"
        >
          Enter
        </button>
      </form>
    </div>
  );
}
