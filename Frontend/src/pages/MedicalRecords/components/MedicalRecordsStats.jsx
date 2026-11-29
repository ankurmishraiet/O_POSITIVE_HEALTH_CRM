// components/MedicalRecordsStats.jsx
import { Archive, Clock, FileText, UploadCloud } from "lucide-react";

const CARDS = [
  { key: "total", label: "Total records", icon: FileText, tone: "bg-blue-50 text-blue-600" },
  { key: "pendingReview", label: "Pending review", icon: Clock, tone: "bg-amber-50 text-amber-600" },
  { key: "recentUploads", label: "Uploaded this week", icon: UploadCloud, tone: "bg-emerald-50 text-emerald-600" },
  { key: "archived", label: "Archived", icon: Archive, tone: "bg-slate-100 text-slate-600" },
];

export default function MedicalRecordsStats({ stats, loading }) {
  return (
    <section
      aria-label="Medical records summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {CARDS.map(({ key, label, icon: Icon, tone }) => (
        <div
          key={key}
          className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm text-slate-500">{label}</p>
            {loading || !stats ? (
              <div className="mt-1 h-7 w-12 animate-pulse rounded bg-slate-100" />
            ) : (
              <p className="text-2xl font-semibold text-slate-900">{stats[key]}</p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}