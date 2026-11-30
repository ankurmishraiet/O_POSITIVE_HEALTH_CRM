import { Phone, Droplet, Eye, Pencil, Trash2, Stethoscope } from "lucide-react";
import RiskBadge from "./RiskBadge";
import { getInitials } from "../patientHelpers";

const BAR_COLORS = { High: "bg-red-500", Medium: "bg-amber-500", Low: "bg-emerald-500" };

export default function PatientCard({ patient, onView, onEdit, onDelete }) {
  // Stops the click from also opening the details when a button is pressed
  const press = (action) => (e) => {
    e.stopPropagation();
    action(patient);
  };

  const ageAndGender = [patient.age ? patient.age + " yrs" : "", patient.gender].filter(Boolean).join(" · ");

  return (
    <article
      onClick={() => onView(patient)}
      className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:scale-[1.03] hover:border-blue-400 hover:shadow-2xl"
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${BAR_COLORS[patient.riskLevel]} transition-all duration-300 group-hover:h-1.5`} />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
            {getInitials(patient.name)}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-900 transition-colors group-hover:text-blue-600">{patient.name}</h3>
            <p className="text-xs text-slate-500">{ageAndGender || "Details not added"}</p>
          </div>
        </div>
        <RiskBadge level={patient.riskLevel} />
      </div>

      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-500" />
          {patient.phone || "No phone"}
        </p>
        <p className="flex items-center gap-2">
          <Droplet className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-red-500" />
          {patient.bloodGroup ? "Blood group " + patient.bloodGroup : "Blood group not added"}
        </p>
        <p className="flex items-start gap-2">
          <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-emerald-500" />
          <span className="line-clamp-2">{patient.conditions || "No conditions added"}</span>
        </p>
      </div>

      <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
        <button onClick={press(onView)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-blue-600 hover:text-white">
          <Eye className="h-3.5 w-3.5" /> View
        </button>
        <button onClick={press(onEdit)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-emerald-600 hover:text-white">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
        <button onClick={press(onDelete)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2 text-xs font-medium text-slate-600 transition hover:bg-red-600 hover:text-white">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </article>
  );
}