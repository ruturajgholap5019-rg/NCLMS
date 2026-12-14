import { Button, StatusBadge } from '@nclms/ui';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded border border-border bg-surface p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">NCLMS Identity</p>
            <h1 className="mt-1 text-lg font-semibold text-ink">Institutional Sign In</h1>
          </div>
          <StatusBadge label="Phase 2 Shell" tone="info" />
        </div>

        <form className="mt-5 space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-ink">
              Institutional Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@institution.edu"
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-ink">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
            />
          </div>

          <div className="pt-1">
            <Button type="button" variant="primary" className="w-full" disabled>
              Sign In (Auth Connected in Phase 3)
            </Button>
          </div>
        </form>

        <p className="mt-4 text-xs text-muted">
          Students should sign in through their college-specific path:{' '}
          <span className="font-mono text-ink">/student/{'{collegeShortCode}'}</span>.
        </p>
      </div>
    </main>
  );
}
