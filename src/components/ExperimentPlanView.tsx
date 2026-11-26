import { useMemo } from "react";
import {
  FlaskConical,
  Beaker,
  CalendarRange,
  ShoppingCart,
  Target,
  AlertTriangle,
  Users,
  CircleDollarSign,
  ListChecks,
  Quote,
  Printer,
  Share2,
  Sigma,
  ShieldAlert,
  GitCompare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { ExperimentPlan, LiteratureQC, PlanCritique } from "@/lib/samples";
import { exportPlanToPdf } from "@/lib/exportPdf";
import { budgetTotal, checkBudget, checkLabel, costLineItems, planCheckNotes, shownBudget, verifiedSource } from "@/lib/planIntegrity";
import { SectionFeedback, type FeedbackSection } from "@/components/SectionFeedback";
import { Sparkles } from "lucide-react";
import { lessonMatchLabel } from "@/lib/lessons";
import { catalogDisplay } from "@/lib/catalogStatus";
import { timelineTotalLabel } from "@/lib/timelineTotal";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";

export interface AppliedFeedbackEntry {
  id: string;
  section: string;
  rating: number | null;
  correction: string;
  /** Cosine similarity (0-1); older runs stored the ranking score here (see lib/lessons.ts). */
  similarity: number;
  score?: number;
}

/** Render a small "Applied N lessons" pill that, on hover, lists the
 *  specific corrections the planner used for this section. */
const AppliedLessonsBadge = ({ entries }: { entries: AppliedFeedbackEntry[] }) => {
  if (entries.length === 0) return null;
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="no-print inline-flex cursor-help items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-primary"
            aria-label={`${entries.length} learned lessons applied`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            Applied {entries.length} {entries.length === 1 ? "lesson" : "lessons"}
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="max-w-sm space-y-2 p-3 text-xs">
          <div className="font-semibold">Lessons from past feedback</div>
          {entries.map((e) => (
            <div key={e.id} className="border-l-2 border-primary/40 pl-2">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {e.section}{e.rating != null ? ` · ${e.rating}★` : ""} · {lessonMatchLabel(e)}
              </div>
              <div className="mt-0.5 text-foreground">{e.correction}</div>
            </div>
          ))}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

/** Inline ✨ marker rendered next to a specific row (protocol step, material,
 *  risk) when the planner attributed one or more lessons to that exact row.
 *  Shows the matched corrections in a tooltip. Silently renders nothing when
 *  no ids match the appliedFeedback corpus (e.g. dedup deleted the source). */
const LessonMark = ({
  ids, lookup,
}: { ids: string[] | undefined; lookup: Map<string, AppliedFeedbackEntry> }) => {
  if (!ids || ids.length === 0) return null;
  const matches = ids.map((id) => lookup.get(id)).filter((x): x is AppliedFeedbackEntry => !!x);
  if (matches.length === 0) return null;
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="no-print inline-flex cursor-help items-center align-middle text-primary"
            aria-label={`${matches.length} lesson${matches.length === 1 ? "" : "s"} applied to this row`}
          >
            <Sparkles className="h-3 w-3" />
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" align="start" className="max-w-xs space-y-1.5 p-2.5 text-xs">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Shaped by past feedback
          </div>
          {matches.map((e) => (
            <div key={e.id} className="border-l-2 border-primary/40 pl-2 text-foreground">
              {e.correction}
            </div>
          ))}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

/**
 * Plan section. On mobile (< md) the body is collapsible via a native <details>
 * element so users can scan the plan without endless scrolling. On md+ screens
 * everything is always visible (and prints expanded).
 */
const Section = ({
  icon: Icon,
  label,
  number,
  children,
  defaultOpen = true,
  changed = false,
  feedback,
}: {
  icon: React.ElementType;
  label: string;
  number: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  /** Render a "modified" badge when this section differs from the previous version. */
  changed?: boolean;
  /** Optional inline feedback control (rendered to the right of the header). */
  feedback?: React.ReactNode;
}) => {
  const header = (
    <>
      <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary text-primary-foreground">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        § {number}
      </span>
      <h2 className="font-serif text-xl font-semibold text-foreground">{label}</h2>
      {changed && (
        <span
          title="Changed from previous version"
          className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-accent"
        >
          <GitCompare className="h-2.5 w-2.5" />
          Modified
        </span>
      )}
    </>
  );
  return (
    <section className="paper-surface rounded-lg p-6 md:p-8 animate-fade-in">
      {/* Mobile: collapsible */}
      <details open={defaultOpen} className="md:hidden group">
        <summary className="mb-5 flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
          {header}
          {feedback && <span className="no-print ml-auto mr-1" onClick={(e) => e.preventDefault()}>{feedback}</span>}
          <svg
            className={`${feedback ? "" : "ml-auto"} h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </summary>
        {children}
      </details>
      {/* Desktop / print: always expanded */}
      <div className="hidden md:block">
        <header className="mb-5 flex items-center gap-3">
          {header}
          {feedback && <span className="no-print ml-auto">{feedback}</span>}
        </header>
        {children}
      </div>
    </section>
  );
};

const fmtUsd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

interface PlanViewProps {
  plan: ExperimentPlan;
  /** Optional: previous version's plan, used to render "modified" badges per section. */
  previousPlan?: ExperimentPlan | null;
  /** Version number of previousPlan (a refinement's parent; defaults to version - 1). */
  previousVersion?: number;
  /** Literature-QC references the protocol cites as [N]; listed in the PDF. */
  references?: LiteratureQC["references"];
  /** The run's literature check (verdict and rationale); printed in the PDF. */
  qc?: LiteratureQC | null;
  /** The run's reviewer critique; printed in the PDF. */
  critique?: PlanCritique | null;
  /** Hypothesis text — needed for the PDF cover sheet. */
  hypothesis?: string;
  /** Version number for the PDF filename / cover sheet. */
  version?: number;
  /** Run id — enables per-section feedback collection that powers the learning loop. */
  runId?: string;
  /**
   * Whether this viewer may rate or correct sections (the run's owner).
   * Share-link viewers see the plan and applied lessons, not feedback buttons.
   */
  canGiveFeedback?: boolean;
  /** Auth user id (if logged in) — written alongside owner_token on feedback rows. */
  ownerUserId?: string | null;
  /** Past corrections that the planner pulled in for this run (cross-run learning loop). */
  appliedFeedback?: AppliedFeedbackEntry[] | null;
  /**
   * Creates (or reuses) the run's share token and copies the public link.
   * Passed by RunPage for the signed-in owner; without it the toolbar can
   * only copy the current URL, which works for others only when it already
   * carries a share token (?t=).
   */
  onShare?: () => void;
}

/** Cheap structural diff: stringify each section and compare. */
function diffSections(a: ExperimentPlan, b: ExperimentPlan) {
  const eq = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
  return {
    success_criteria: !eq(a.success_criteria, b.success_criteria),
    protocol: !eq(a.protocol, b.protocol),
    materials: !eq(a.materials, b.materials),
    budget: !eq(a.budget, b.budget),
    timeline: !eq(a.timeline, b.timeline),
    validation: !eq(a.validation, b.validation),
    statistical_design: !eq(a.statistical_design, b.statistical_design),
    safety: !eq(a.safety, b.safety),
    risks: !eq(a.risks, b.risks),
    team: !eq(a.team, b.team),
  };
}

// A materials-table cell on a phone: label on the left, value on the right.
const CARD_CELL = "max-sm:flex max-sm:items-baseline max-sm:justify-between max-sm:gap-4 max-sm:py-0 max-sm:pr-0 max-sm:text-right before:max-sm:font-mono before:max-sm:text-[10px] before:max-sm:uppercase before:max-sm:tracking-wider before:max-sm:text-muted-foreground before:max-sm:content-[attr(data-label)]";

export const ExperimentPlanView = ({
  plan, previousPlan, previousVersion, references, qc, critique, hypothesis, version = 1, runId, canGiveFeedback = false, ownerUserId, appliedFeedback, onShare: onShareRun,
}: PlanViewProps) => {
  const materialsTotal = useMemo(
    () => plan.materials.reduce((s, m) => s + (m.total_cost_usd ?? 0), 0),
    [plan.materials]
  );

  // The total shown is always the sum of the budget line items; when the
  // model wrote a different total (fixed server-side since 9 Nov 2026, or an
  // older plan), say so next to it.
  const refs = useMemo(() => references ?? [], [references]);
  // The budget as shown: the materials line covers the materials table
  // (raised when the model wrote less) and the total is the line-item sum.
  const budget = useMemo(() => shownBudget(plan), [plan]);
  const totalUsd = budgetTotal(budget);
  const modelCheck = checkBudget(plan.budget);
  const modelTotal = plan.verification?.budget?.corrected
    ? plan.verification.budget.stated_total
    : modelCheck?.stated_total != null && Math.abs(modelCheck.stated_total - totalUsd) > 1 ? modelCheck.stated_total : null;
  const checkNotes = useMemo(() => planCheckNotes(plan, refs), [plan, refs]);

  const changed = useMemo(
    () => previousPlan ? diffSections(plan, previousPlan) : null,
    [plan, previousPlan],
  );

  // Group applied lessons by section so each header shows only the relevant ones.
  const lessonsBySection = useMemo(() => {
    const map = new Map<string, AppliedFeedbackEntry[]>();
    for (const e of appliedFeedback ?? []) {
      const arr = map.get(e.section) ?? [];
      arr.push(e);
      map.set(e.section, arr);
    }
    return map;
  }, [appliedFeedback]);

  // Flat id → entry lookup for inline per-row attribution (✨ marker).
  const lessonsById = useMemo(() => {
    const m = new Map<string, AppliedFeedbackEntry>();
    for (const e of appliedFeedback ?? []) m.set(e.id, e);
    return m;
  }, [appliedFeedback]);

  // Helper: render the badge + feedback button for a given section.
  const fb = (section: FeedbackSection) => {
    const lessons = lessonsBySection.get(section) ?? [];
    const feedbackButton = !!runId && canGiveFeedback;
    if (!feedbackButton && lessons.length === 0) return undefined;
    return (
      <span className="inline-flex items-center gap-1.5">
        {lessons.length > 0 && <AppliedLessonsBadge entries={lessons} />}
        {feedbackButton && (
          <SectionFeedback
            runId={runId}
            section={section}
            domain={plan.domain}
            hypothesis={hypothesis ?? plan.hypothesis_restated}
            ownerUserId={ownerUserId ?? null}
          />
        )}
      </span>
    );
  };

  const onShare = async () => {
    // The owner (signed in, or the browser that made the run) gets a real
    // public link (share token); the page's onShareRun creates it.
    if (onShareRun) { onShareRun(); return; }
    // Anyone else can only pass on the link they are on. Without a share
    // token that link is private to this browser (RLS), so say so instead
    // of copying a link that shows "Run not found" to everyone else.
    if (!new URL(window.location.href).searchParams.get("t")) {
      toast.error("Sign in to create a share link for this run.");
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const onExportPdf = () => {
    try {
      exportPlanToPdf(plan, hypothesis ?? plan.hypothesis_restated, version, references ?? [], { qc, critique });
      toast.success("PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Could not export PDF");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print flex items-center justify-end gap-2">
        {previousPlan && (
          <span className="mr-auto inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-accent">
            <GitCompare className="h-3 w-3" />
            Comparing to v{previousVersion ?? Math.max(1, version - 1)}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={onShare} className="gap-2">
          <Share2 className="h-3.5 w-3.5" /> Share
        </Button>
        <Button variant="outline" size="sm" onClick={onExportPdf} className="gap-2">
          <Printer className="h-3.5 w-3.5" /> Save as PDF
        </Button>
      </div>

      {/* Header card */}
      <section className="paper-surface relative overflow-hidden rounded-lg p-6 md:p-10 animate-fade-in">
        <div className="hidden md:flex absolute right-6 top-6 max-w-[40%] flex-col items-end gap-2">
          <span className="stamp border-accent/40 bg-accent/10 text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Experiment Plan
          </span>
          <span className="text-right font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {plan.domain}
          </span>
        </div>

        <div className="md:max-w-[60%] md:pr-4">
          <div className="mb-2 flex flex-wrap items-center gap-2 md:hidden">
            <span className="stamp border-accent/40 bg-accent/10 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Experiment Plan
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {plan.domain}
            </span>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Stage 03
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {plan.title}
          </h1>
          <p className="mt-4 font-serif text-base leading-relaxed text-foreground/80 md:text-lg">
            {plan.summary}
          </p>

          <div className="mt-6 rounded-md border-l-2 border-accent bg-paper p-4">
            <div className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <Quote className="h-3 w-3" /> Hypothesis
            </div>
            <p className="font-serif italic text-foreground/90">{plan.hypothesis_restated}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Total budget" value={fmtUsd(totalUsd)} />
            <Stat
              label="Timeline"
              value={`${plan.timeline.length} phases`}
              sub={timelineTotalLabel(plan.timeline)}
            />
            <Stat label="Protocol steps" value={`${plan.protocol.length}`} sub={`${plan.materials.length} reagents`} />
          </div>
        </div>
      </section>

      {checkNotes.length > 0 && (
        <section
          data-testid="plan-checks"
          className="rounded-md border border-accent/40 bg-accent/5 p-4"
          aria-label="Automated checks"
        >
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <ShieldAlert className="h-3.5 w-3.5" /> Automated checks
          </div>
          <ul className="space-y-1.5">
            {checkNotes.map((n, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span
                  className={`mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-wider ${checkLabel(n) === "Check" ? "text-destructive" : "text-accent"}`}
                >
                  {checkLabel(n)}
                </span>
                <span className="text-foreground/85">{n.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Section number="01" label="Success criteria" icon={Target} changed={changed?.success_criteria}>
        <ul className="space-y-2">
          {plan.success_criteria.map((c, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
              <span className="font-serif text-[15px] leading-relaxed text-foreground/90">{c}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section number="02" label="Protocol" icon={FlaskConical} changed={changed?.protocol} feedback={fb("protocol")}>
        <ol className="relative space-y-5 border-l border-rule pl-6">
          {plan.protocol.map((s) => {
            // Only retrieved references (or a plain label) are shown as a source.
            const source = verifiedSource(s.source, refs);
            return (
            <li key={s.step} className="relative">
              <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-paper font-mono text-[11px] font-semibold text-foreground">
                {s.step}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h3 className="font-serif text-base font-semibold text-foreground inline-flex items-center gap-1.5">{s.title} <LessonMark ids={s.applied_lessons} lookup={lessonsById} /></h3>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.duration}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">{s.description}</p>
              {source && (
                <p data-testid="step-source" className="mt-1.5 font-mono text-[11px] text-muted-foreground">↳ {source}</p>
              )}
            </li>
            );
          })}
        </ol>
      </Section>

      <Section number="03" label="Materials & supply chain" icon={ShoppingCart} changed={changed?.materials} feedback={fb("materials")}>
        {/* Below the sm breakpoint every material is a stacked card with a label on each value,
            so no column hides behind a sideways scroll; from sm up it is the usual table. */}
        <div className="sm:overflow-x-auto">
          <table data-testid="materials-table" className="w-full text-sm max-sm:block">
            <thead className="max-sm:hidden">
              <tr className="border-b border-rule text-left font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Reagent</th>
                <th className="py-2 pr-4 font-medium">Supplier</th>
                <th className="py-2 pr-4 font-medium">Cat #</th>
                <th className="py-2 pr-4 font-medium">Qty</th>
                <th className="py-2 pr-4 text-right font-medium">Unit</th>
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule max-sm:block">
              {plan.materials.map((m, i) => (
                <tr key={i} className="align-top max-sm:block max-sm:space-y-1 max-sm:py-3">
                  <td className="py-2.5 pr-4 max-sm:block max-sm:py-0 max-sm:pr-0">
                    <div className="font-medium text-foreground inline-flex items-center gap-1.5">{m.name} <LessonMark ids={m.applied_lessons} lookup={lessonsById} /></div>
                    {m.notes && <div className="text-xs text-muted-foreground">{m.notes}</div>}
                  </td>
                  <td data-label="Supplier" className={`${CARD_CELL} py-2.5 pr-4 text-foreground/80`}>{m.supplier}</td>
                  <td data-label="Cat #" className={`${CARD_CELL} py-2.5 pr-4 font-mono text-xs text-muted-foreground`}>
                    {(() => {
                      // Only a number a catalogue confirmed is shown plainly (lib/catalogStatus.ts).
                      const c = catalogDisplay(m);
                      if (!c) return "—";
                      return (
                        <span data-testid="catalog-number" data-status={c.verified ? "verified" : "unverified"} title={c.note || undefined}>
                          {c.number}
                          <span className={`ml-1 block font-sans text-[9px] uppercase tracking-wider ${c.verified ? "text-success" : "text-destructive"}`}>
                            {c.verified ? "verified" : "unverified"}
                          </span>
                        </span>
                      );
                    })()}
                  </td>
                  <td data-label="Qty" className={`${CARD_CELL} py-2.5 pr-4 text-foreground/80`}>{m.quantity}</td>
                  <td data-label="Unit" className={`${CARD_CELL} py-2.5 pr-4 text-right font-mono text-xs`}>
                    {fmtUsd(m.unit_cost_usd)}
                  </td>
                  <td data-label="Total" className={`${CARD_CELL} py-2.5 text-right font-mono text-sm font-medium`}>
                    {fmtUsd(m.total_cost_usd)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="max-sm:block">
              <tr className="border-t-2 border-foreground/20 max-sm:flex max-sm:items-center max-sm:justify-between">
                <td colSpan={5} className="py-3 text-right font-mono text-[11px] uppercase tracking-wider text-muted-foreground max-sm:block max-sm:text-left">
                  Materials subtotal
                </td>
                <td className="py-3 text-right font-mono text-sm font-semibold max-sm:block">
                  {fmtUsd(materialsTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Section>

      <Section number="04" label="Budget" icon={CircleDollarSign} changed={changed?.budget} feedback={fb("budget")}>
        <div className="grid gap-4 md:grid-cols-[1fr,auto]">
          <ul className="divide-y divide-rule">
            {costLineItems(budget.line_items).map((li, i) => (
              <li key={i} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-foreground">{li.category}</div>
                  {li.note && <div className="text-xs text-muted-foreground">{li.note}</div>}
                </div>
                <div className="font-mono text-sm tabular-nums">{fmtUsd(li.amount_usd)}</div>
              </li>
            ))}
          </ul>
          <div className="md:min-w-[220px]">
            <div className="rounded-md border border-foreground/15 bg-paper p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Total
              </div>
              <div data-testid="budget-total" className="mt-1 font-serif text-3xl font-semibold text-foreground">
                {fmtUsd(totalUsd)}
              </div>
              <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                {plan.budget.currency} · sum of line items
              </div>
              {modelTotal !== null && modelTotal !== undefined && (
                <div data-testid="budget-model-total" className="mt-2 text-xs text-muted-foreground">
                  The model's own total was {fmtUsd(modelTotal)}.
                </div>
              )}
            </div>
          </div>
        </div>
      </Section>

      <Section number="05" label="Timeline" icon={CalendarRange} changed={changed?.timeline} feedback={fb("timeline")}>
        <div className="space-y-4">
          {plan.timeline.map((p, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-rule p-4 md:grid-cols-[180px,1fr]">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  {p.duration}
                </div>
                <div className="mt-1 font-serif text-base font-semibold text-foreground">
                  {p.phase}
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Deliverables
                  </div>
                  <ul className="mt-1 space-y-1 text-sm text-foreground/85">
                    {p.deliverables.map((d, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <ListChecks className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                {p.dependencies && p.dependencies.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Depends on: {p.dependencies.join(", ")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section number="06" label="Validation" icon={Beaker} changed={changed?.validation} feedback={fb("validation")}>
        <div className="space-y-4">
          <p className="font-serif text-[15px] leading-relaxed text-foreground/90">
            {plan.validation.approach}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <KV label="Primary metric" value={plan.validation.primary_metric} />
            {plan.validation.statistical_plan && (
              <KV label="Statistical plan" value={plan.validation.statistical_plan} />
            )}
          </div>
          <div>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Controls
            </div>
            <div className="flex flex-wrap gap-2">
              {plan.validation.controls.map((c, i) => (
                <span key={i} className="stamp border-border bg-secondary text-secondary-foreground">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {plan.statistical_design && (
        <Section number="07" label="Statistical design" icon={Sigma} changed={changed?.statistical_design}>
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <KV label="N per group" value={String(plan.statistical_design.n_per_group)} />
              <KV label="Alpha" value={String(plan.statistical_design.alpha)} />
              <KV label="Power" value={String(plan.statistical_design.power)} />
              <KV label="Primary test" value={plan.statistical_design.primary_test} />
              <KV label="Effect size" value={plan.statistical_design.effect_size} />
              <KV label="Blinding" value={plan.statistical_design.blinding} />
            </div>
            <KV label="Randomization" value={plan.statistical_design.randomization} />
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Groups
              </div>
              <div className="flex flex-wrap gap-2">
                {plan.statistical_design.groups.map((g, i) => (
                  <span key={i} className="stamp border-border bg-secondary text-secondary-foreground">
                    {g}
                  </span>
                ))}
              </div>
            </div>
            {plan.statistical_design.notes && (
              <p className="text-sm text-foreground/75">{plan.statistical_design.notes}</p>
            )}
          </div>
        </Section>
      )}

      {plan.safety && (
        <Section number="08" label="Safety & approvals" icon={ShieldAlert} changed={changed?.safety} feedback={fb("safety")}>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="stamp border-warning/40 bg-warning/10 text-foreground">
                {plan.safety.biosafety_level}
              </span>
              {plan.safety.irb_required && (
                <span className="stamp border-destructive/40 bg-destructive/10 text-foreground">
                  IRB required
                </span>
              )}
              {plan.safety.iacuc_required && (
                <span className="stamp border-destructive/40 bg-destructive/10 text-foreground">
                  IACUC required
                </span>
              )}
              {plan.safety.ibc_required && (
                <span className="stamp border-destructive/40 bg-destructive/10 text-foreground">
                  IBC required
                </span>
              )}
              {plan.safety.controlled_substances && (
                <span className="stamp border-destructive/40 bg-destructive/10 text-foreground">
                  Controlled substances
                </span>
              )}
            </div>
            {plan.safety.hazards.length > 0 && (
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Hazards
                </div>
                <ul className="space-y-1 text-sm text-foreground/85">
                  {plan.safety.hazards.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {plan.safety.ppe.length > 0 && (
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  PPE
                </div>
                <div className="flex flex-wrap gap-2">
                  {plan.safety.ppe.map((p, i) => (
                    <span key={i} className="stamp border-border bg-secondary text-secondary-foreground">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              <KV label="Waste handling" value={plan.safety.waste_handling} />
              <KV label="Emergency procedure" value={plan.safety.emergency_procedure} />
            </div>
          </div>
        </Section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Section number="09" label="Risks & mitigations" icon={AlertTriangle} changed={changed?.risks}>
          <ul className="space-y-3">
            {plan.risks.map((r, i) => (
              <li key={i} className="rounded-md border border-rule p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" />
                  <div className="font-medium text-sm text-foreground inline-flex items-center gap-1.5">{r.risk} <LessonMark ids={r.applied_lessons} lookup={lessonsById} /></div>
                </div>
                <div className="mt-1.5 pl-5 text-sm text-foreground/75">→ {r.mitigation}</div>
              </li>
            ))}
          </ul>
        </Section>

        <Section number="10" label="Team" icon={Users} changed={changed?.team}>
          <ul className="divide-y divide-rule">
            {plan.team.map((t, i) => (
              <li key={i} className="flex items-center justify-between py-2.5">
                <span className="font-serif text-[15px] text-foreground">{t.role}</span>
                <span className="font-mono text-xs text-muted-foreground">{t.fte} FTE</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
};

const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <div className="rounded-md border border-rule bg-paper p-4">
    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
    <div className="mt-1 font-serif text-xl font-semibold text-foreground">{value}</div>
    {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
  </div>
);

const KV = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-md border border-rule p-3">
    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    <div className="mt-1 text-sm text-foreground/90">{value}</div>
  </div>
);
