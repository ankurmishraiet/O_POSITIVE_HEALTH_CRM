import { useState } from 'react';

const labelClass = 'flex flex-col gap-1 text-sm text-slate-500';
const fieldClass =
  'rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20';

// Small wrapper so every field has the same label + input styling
function Field({ label, children }) {
  return (
    <label className={labelClass}>
      {label}
      {children}
    </label>
  );
}

// Groups related fields under a title
function Group({ title, children }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-semibold text-slate-900">{title}</legend>
      {children}
    </fieldset>
  );
}

// Patient intake form: demographics, symptoms, vitals and background
export default function SymptomForm({ form, setForm, onSubmit, loading }) {
  const [draft, setDraft] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setVital = (key) => (e) =>
    setForm((f) => ({ ...f, vitals: { ...f.vitals, [key]: e.target.value } }));

  const addSymptom = () => {
    const value = draft.trim();
    if (!value || form.symptoms.includes(value)) return setDraft('');
    setForm((f) => ({ ...f, symptoms: [...f.symptoms, value] }));
    setDraft('');
  };

  const removeSymptom = (s) =>
    setForm((f) => ({ ...f, symptoms: f.symptoms.filter((x) => x !== s) }));

  const canSubmit = form.age && form.sex && form.symptoms.length > 0 && !loading;

  return (
    <form
      className="space-y-6 rounded-lg border border-slate-200 bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      <Group title="Patient">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Age">
            <input
              type="number"
              min="0"
              max="120"
              className={fieldClass}
              value={form.age}
              onChange={set('age')}
            />
          </Field>
          <Field label="Sex">
            <select className={fieldClass} value={form.sex} onChange={set('sex')}>
              <option value="">Select</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Duration">
            <input
              className={fieldClass}
              placeholder="e.g. 3 days"
              value={form.duration}
              onChange={set('duration')}
            />
          </Field>
        </div>
      </Group>

      <Group title="Symptoms">
        <div className="flex gap-2">
          <input
            className={`${fieldClass} flex-1`}
            placeholder="Type a symptom and press Enter"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSymptom();
              }
            }}
          />
          <button
            type="button"
            onClick={addSymptom}
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            Add
          </button>
        </div>

        {form.symptoms.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {form.symptoms.map((s) => (
              <li
                key={s}
                className="inline-flex items-center gap-1 rounded-full bg-blue-50 py-1 pl-3 pr-1.5 text-sm text-blue-800"
              >
                {s}
                <button
                  type="button"
                  aria-label={`Remove ${s}`}
                  onClick={() => removeSymptom(s)}
                  className="rounded-full px-1.5 leading-none text-blue-700 hover:bg-blue-100"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </Group>

      <Group title="Vitals (optional)">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Temp (°C)">
            <input className={fieldClass} value={form.vitals.temp} onChange={setVital('temp')} />
          </Field>
          <Field label="Heart rate">
            <input
              className={fieldClass}
              value={form.vitals.heartRate}
              onChange={setVital('heartRate')}
            />
          </Field>
          <Field label="BP">
            <input
              className={fieldClass}
              placeholder="120/80"
              value={form.vitals.bp}
              onChange={setVital('bp')}
            />
          </Field>
          <Field label="SpO₂ (%)">
            <input className={fieldClass} value={form.vitals.spo2} onChange={setVital('spo2')} />
          </Field>
        </div>
      </Group>

      <Group title="Background (optional)">
        <Field label="Medical history">
          <textarea rows="2" className={fieldClass} value={form.history} onChange={set('history')} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Current medications">
            <textarea
              rows="2"
              className={fieldClass}
              value={form.medications}
              onChange={set('medications')}
            />
          </Field>
          <Field label="Allergies">
            <textarea
              rows="2"
              className={fieldClass}
              value={form.allergies}
              onChange={set('allergies')}
            />
          </Field>
        </div>
        <Field label="Clinician notes">
          <textarea rows="2" className={fieldClass} value={form.notes} onChange={set('notes')} />
        </Field>
      </Group>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Analyzing…' : 'Run analysis'}
      </button>
    </form>
  );
}