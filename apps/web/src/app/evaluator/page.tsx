import { AppShell, PageHeader, StatePanel, StatusBadge } from '@nclms/ui';
import { getEvaluatorNav } from '@/lib/navigation';

export default function EvaluatorDashboardPage() {
  return (
    <AppShell
      portalTitle="Evaluator Workspace"
      institutionName="Assigned Evaluation Scope"
      institutionCode="EVAL"
      userName="Assigned Evaluator"
      userRole="Evaluator"
      navGroups={getEvaluatorNav()}
    >
      <PageHeader
        title="Assigned Evaluations"
        description="Review student evidence, learning outcomes, and submit rubric-based assessments."
        breadcrumbs={[{ label: 'Evaluator' }, { label: 'Assigned Batches' }]}
        actions={<StatusBadge label="Phase 2 Shell" tone="info" />}
      />

      <StatePanel
        variant="empty"
        title="No batches assigned"
        description="Batches and evidence submissions assigned to your evaluator account will appear here."
      />
    </AppShell>
  );
}
