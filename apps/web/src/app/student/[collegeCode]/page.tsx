import { PageHeader, StatePanel, StatusBadge, StudentShell } from '@nclms/ui';
import { institutionSlugSchema } from '@nclms/validation';
import { getStudentNav } from '@/lib/navigation';

export default async function StudentPortalHomePage({
  params,
}: {
  params: Promise<{ collegeCode: string }>;
}) {
  const { collegeCode } = await params;
  const parsed = institutionSlugSchema.safeParse(collegeCode);

  if (!parsed.success) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-6">
        <StatePanel
          variant="not-found"
          title="Invalid college portal code"
          description="Check your institution-specific Student Portal URL and try again."
          actionLabel="Return to directory"
          actionHref="/"
        />
      </main>
    );
  }

  return (
    <StudentShell
      institutionName={`College (${parsed.data})`}
      collegeShortCode={parsed.data}
      navItems={getStudentNav(parsed.data)}
    >
      <PageHeader
        title="Academic Overview"
        description="Your institution-scoped courses, verified learning hours, and credit lifecycle summary."
        actions={<StatusBadge label="Phase 2 Shell" tone="info" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Proposed / Eligible</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">0.0</p>
        </div>
        <div className="rounded border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Recognised by College</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">0.0</p>
        </div>
        <div className="rounded border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Applied to Programme</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-success">0.0</p>
        </div>
        <div className="rounded border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Unallocated / Surplus</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-warning">0.0</p>
        </div>
      </div>

      <div className="mt-5">
        <StatePanel
          variant="empty"
          title="No active enrolments in this institution context"
          description="Once your student profile is verified and courses are selected from the Course Basket, your progress will appear here."
        />
      </div>
    </StudentShell>
  );
}
