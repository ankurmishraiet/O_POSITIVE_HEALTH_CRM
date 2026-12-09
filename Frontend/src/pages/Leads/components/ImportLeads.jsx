import { useState } from "react";
import { FileDown, Upload, CheckCircle2 } from "lucide-react";
import FormModal, { Field } from "./FormModal";
import useSubmit from "../useSubmit";
import { importLeads } from "../../../services/LeadService";
import { INPUT_STYLE, downloadSampleCsv, readLeadsFile } from "../leadHelpers";

export default function ImportLeads({ onClose, onImported }) {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [assignMethod, setAssignMethod] = useState("");
  const [result, setResult] = useState(null);

  const done = (data) => {
    setResult(data);
    onImported();
  };
  const { saving, error, setError, submit } = useSubmit(importLeads, done);

  const readFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setResult(null);
    try {
      setRows(await readLeadsFile(file));
      setError("");
    } catch (e) {
      setRows([]);
      setError(e.message);
    }
  };

  const handleSubmit = () => {
    if (result) return onClose();
    if (!rows.length) return setError("Choose a CSV or Excel file with at least one lead");
    submit({ leads: rows, assignMethod: assignMethod || undefined });
  };

  return (
    <FormModal
      title="Import Leads"
      submitText={result ? "Done" : `Import ${rows.length || ""} leads`}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit}
      size="max-w-lg"
    >
      {result ? (
        <div className="space-y-2 sm:col-span-2">
          <p className="flex items-center gap-2 font-medium text-emerald-600">
            <CheckCircle2 className="h-5 w-5" /> {result.imported} leads imported
          </p>
          {result.duplicates > 0 && <p className="text-sm text-slate-600">{result.duplicates} skipped (phone already exists)</p>}
          {result.failed.length > 0 && (
            <div className="max-h-40 overflow-y-auto rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {result.failed.map((item) => (
                <p key={item.row}>Row {item.row}: {item.message}</p>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm text-slate-600 sm:col-span-2">
            <span>Columns: Name, Phone (required), Email, Age, Gender, City, Treatment, Source, Expected Revenue, Notes</span>
            <button type="button" onClick={downloadSampleCsv} className="ml-3 flex shrink-0 items-center gap-1 font-medium text-blue-600 hover:text-blue-800">
              <FileDown className="h-4 w-4" /> Sample
            </button>
          </div>

          <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50 sm:col-span-2">
            <Upload className="h-8 w-8 text-slate-400" />
            <span className="mt-2 text-sm font-medium text-slate-700">{fileName || "Choose a CSV or Excel file"}</span>
            <span className="text-xs text-slate-500">{rows.length ? `${rows.length} leads found` : ".csv and .xlsx files are supported"}</span>
            <input type="file" accept=".csv,.xlsx" className="hidden" onChange={(e) => readFile(e.target.files[0])} />
          </label>

          <Field label="Assign imported leads" className="sm:col-span-2">
            <select value={assignMethod} onChange={(e) => setAssignMethod(e.target.value)} className={INPUT_STYLE}>
              <option value="">Leave unassigned</option>
              <option value="Automatic">Automatic (fewest open leads)</option>
              <option value="Round Robin">Round Robin</option>
            </select>
          </Field>
        </>
      )}
    </FormModal>
  );
}
