import { useRef, useState } from 'react';
import { aiDiagnosisService } from '../../services/aiDiagnosisService';
import SymptomForm from './components/SymptomForm';
import DiagnosisResult from './components/DiagnosisResult';

const emptyForm = {
  age: '',
  sex: '',
  duration: '',
  symptoms: [],
  vitals: { temp: '', heartRate: '', bp: '', spo2: '' },
  history: '',
  medications: '',
  allergies: '',
  notes: '',
};

// AI Diagnosis page: patient form on the left, analysis result on the right
export default function AIDiagnosis() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const handleSubmit = async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiDiagnosisService.analyze(
        { ...form, age: Number(form.age) },
        abortRef.current.signal
      );
      setResult(data.result);
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl space-y-5 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">AI Diagnosis Support</h1>
        <p className="mt-1 max-w-prose text-sm text-slate-500">
          Decision support for clinicians. Suggestions are not a diagnosis and must be
          confirmed by a qualified doctor.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <SymptomForm form={form} setForm={setForm} onSubmit={handleSubmit} loading={loading} />

        <div
          className="min-h-60 rounded-lg border border-slate-200 bg-white lg:sticky lg:top-4"
          aria-live="polite"
        >
          <DiagnosisResult result={result} loading={loading} error={error} />
        </div>
      </div>
    </div>
  );
}