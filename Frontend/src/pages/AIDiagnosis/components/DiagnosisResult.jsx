const URGENCY = {
  routine: {
    label: 'Routine',
    text: 'No immediate concern. Standard follow-up is fine.',
    style: 'border-teal-600 bg-teal-50 text-teal-900',
  },
  soon: {
    label: 'See soon',
    text: 'Needs review within the next few days.',
    style: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  urgent: {
    label: 'Urgent',
    text: 'Needs same-day clinical assessment.',
    style: 'border-red-600 bg-red-50 text-red-900',
  },
  emergency: {
    label: 'Emergency',
    text: 'Needs immediate emergency care.',
    style: 'border-red-600 bg-red-50 text-red-900',
  },
};

const LIKELIHOOD = {
  high: 'bg-red-50 text-red-700',
  moderate: 'bg-amber-50 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};

// Grey placeholder shown while the analysis is running
function LoadingState() {
  return (
    <div className="space-y-4 p-6" role="status" aria-label="Analyzing patient data">
      <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-40 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
    </div>
  );
}

// Shown before the first analysis is run
function EmptyState() {
  return (
    <div className="p-6 text-sm leading-relaxed text-slate-500">
      Add the patient's age, sex and at least one symptom, then run the analysis.
      Suggested conditions will appear here.
    </div>
  );
}

// Shown when the request fails
function ErrorState({ message }) {
  return (
    <div className="p-6" role="alert">
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <strong className="font-semibold">Analysis failed.</strong> {message}
      </div>
    </div>
  );
}

// Titled block inside the result panel
function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

// Simple bullet list, hidden when there are no items
function BulletList({ title, items }) {
  if (!items?.length) return null;
  return (
    <Section title={title}>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </Section>
  );
}

// AI analysis result: urgency, red flags, possible conditions, tests and next steps
export default function DiagnosisResult({ result, loading, error }) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!result) return <EmptyState />;

  const urgency = URGENCY[result.urgency] || URGENCY.routine;

  return (
    <div className="space-y-5 p-6">
      <div className={`rounded-lg border-l-4 px-4 py-3 ${urgency.style}`}>
        <p className="font-semibold">{urgency.label}</p>
        <p className="text-sm">{result.urgencyReason || urgency.text}</p>
      </div>

      {result.redFlags?.length > 0 && (
        <Section title="Red flags">
          <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
            {result.redFlags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Possible conditions">
        <ol className="space-y-2">
          {result.differentials.map((d) => (
            <li key={d.condition} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-slate-900">{d.condition}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${LIKELIHOOD[d.likelihood]}`}
                >
                  {d.likelihood}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-snug text-slate-500">{d.reasoning}</p>
            </li>
          ))}
        </ol>
      </Section>

      <BulletList title="Suggested tests" items={result.suggestedTests} />
      <BulletList title="Next steps" items={result.nextSteps} />

      <p className="border-t border-slate-200 pt-3 text-xs text-slate-500">{result.disclaimer}</p>
    </div>
  );
}