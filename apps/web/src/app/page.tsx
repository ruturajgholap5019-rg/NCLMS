import { ArrowUpRight, BookOpenCheck, Building2, GraduationCap, Landmark, ShieldCheck, Users } from 'lucide-react';
import { PORTAL_DIRECTORY } from '@/lib/portals';

const portalDetails = [
  { icon: ShieldCheck, eyebrow: 'Platform governance', detail: 'Institution onboarding, platform access, global configuration and audit oversight.', tone: 'bg-slate-100 text-slate-700' },
  { icon: Landmark, eyebrow: 'Academic authority', detail: 'Affiliated colleges, academic structures, curriculum versions and credit policy governance.', tone: 'bg-blue-50 text-blue-700' },
  { icon: Building2, eyebrow: 'Institution operations', detail: 'Student records, courses, enrolment, assessment, credit decisions and progression.', tone: 'bg-teal-50 text-teal-800' },
  { icon: BookOpenCheck, eyebrow: 'Learning delivery', detail: 'Approved offerings, batches, attendance, evidence and completion submissions.', tone: 'bg-amber-50 text-amber-800' },
  { icon: Users, eyebrow: 'Assigned review', detail: 'Assigned learner work, evidence verification, rubrics and assessment decisions.', tone: 'bg-violet-50 text-violet-800' },
  { icon: GraduationCap, eyebrow: 'Learner workspace', detail: 'Your courses, learning activity, attendance, assessment, credits and documents.', tone: 'bg-rose-50 text-rose-800' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f7fa] text-[#172b3a]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[430px] bg-[radial-gradient(ellipse_at_top_right,_rgba(19,124,120,0.12),_transparent_55%),linear-gradient(180deg,#ffffff_0%,#f5f7fa_100%)]" />
      <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between border-b border-slate-200/80 pb-5">
          <a href="/" className="flex items-center gap-3" aria-label="NCLMS home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#18364b] text-sm font-bold tracking-tight text-white shadow-sm">N</span>
            <span>
              <span className="block text-[15px] font-bold tracking-[0.08em] text-[#18364b]">NCLMS</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">Academic credit ecosystem</span>
            </span>
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            Multi-institution workspace
          </div>
        </header>

        <section className="grid gap-10 pb-12 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-16 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-900/10 bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-700" />
              One connected academic journey
            </p>
            <h1 className="mt-6 max-w-3xl text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.045em] text-[#173449] sm:text-5xl lg:text-[3.65rem]">
              Learning, credits and progress — in one place.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-[17px]">
              NCLMS connects universities, colleges, approved learning providers, evaluators and students through a shared academic credit and learning management system.
            </p>
            <a href="#workspaces" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#173f50] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(23,63,80,0.16)] transition hover:-translate-y-0.5 hover:bg-[#102f3d]">
              Explore workspaces <ArrowUpRight className="h-4 w-4" />
            </a>
            <p className="mt-3 text-xs text-slate-500">Choose the workspace assigned to your role and institution.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-5 rounded-[32px] bg-teal-900/[0.035] blur-2xl" />
            <div className="relative rounded-[26px] border border-white bg-white p-5 shadow-[0_24px_70px_rgba(28,52,68,0.10)] sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">NCLMS OVERVIEW</p>
                  <p className="mt-1 text-lg font-semibold text-[#173449]">Connected by design</p>
                </div>
                <span className="rounded-lg bg-teal-50 p-2.5 text-teal-800"><BookOpenCheck className="h-5 w-5" /></span>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ['Academic governance', 'University ↔ Colleges'],
                  ['Learning delivery', 'Institutions ↔ Providers'],
                  ['Assessment & evidence', 'Evaluators ↔ Students'],
                  ['Credit recognition', 'Verified learning → Credit record'],
                ].map(([title, subtitle], index) => (
                  <div key={title} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-teal-800 shadow-sm">0{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-800">{title}</span>
                      <span className="mt-0.5 block text-xs text-slate-500">{subtitle}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f0f6f6] p-3.5 text-xs leading-5 text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-800" />
                Access is intended to be governed by verified identity, role and institutional membership.
              </div>
            </div>
          </div>
        </section>

        <section id="workspaces" className="scroll-mt-8">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-800">Workspace directory</p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#173449] sm:text-[28px]">Choose your portal</h2>
            </div>
            <p className="max-w-md text-xs leading-5 text-slate-500">Each portal has a separate responsibility and access scope. Use only the workspace provided by your institution.</p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {PORTAL_DIRECTORY.map((portal, index) => {
              const detail = portalDetails[index];
              const Icon = detail.icon;
              return (
                <a key={portal.scope} href={portal.previewHref} className="group flex min-h-[190px] flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_3px_14px_rgba(23,52,73,0.035)] transition duration-200 hover:-translate-y-1 hover:border-teal-800/25 hover:shadow-[0_16px_35px_rgba(23,52,73,0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2">
                  <div className="flex items-start justify-between">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${detail.tone}`}><Icon className="h-[19px] w-[19px]" /></span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-800" />
                  </div>
                  <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{detail.eyebrow}</p>
                  <h3 className="mt-1 text-[17px] font-semibold tracking-tight text-[#173449]">{portal.label}</h3>
                  <p className="mt-2 text-[13px] leading-5 text-slate-600">{detail.detail}</p>
                </a>
              );
            })}
          </div>
        </section>

        <footer className="mt-12 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© NCLMS · NEP Credit &amp; Learning Management System</span>
          <span>Academic rules and credit recognition remain subject to authorised institutional policy.</span>
        </footer>
      </div>
    </main>
  );
}
