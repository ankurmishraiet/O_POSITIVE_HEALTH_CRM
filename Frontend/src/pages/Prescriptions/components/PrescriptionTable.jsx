import { Pill, Eye, Pencil, Trash2 } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { getInitials, formatDate } from "../prescriptionHelpers";

const HEADINGS = ["Patient", "Medicine", "Dosage", "Duration", "Status", "Prescribed on", "Actions"];

const ACTION_STYLE = "rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-white";

export default function PrescriptionTable({ prescriptions, onView, onEdit, onDelete }) {
  // Stops the click from also opening the details when an action button is pressed
  const press = (action, prescription) => (e) => {
    e.stopPropagation();
    action(prescription);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[900px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            {HEADINGS.map((heading) => (
              <th key={heading} className="px-5 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {prescriptions.map((prescription) => {
            const patientName = prescription.patient?.name || "Unknown patient";

            return (
              <tr
                key={prescription._id}
                onClick={() => onView(prescription)}
                className="group cursor-pointer transition-all duration-200 hover:relative hover:z-10 hover:scale-[1.01] hover:bg-blue-50 hover:shadow-lg"
              >
                <td className="border-t border-slate-100 px-5 py-4 transition-all duration-200 group-hover:shadow-[inset_4px_0_0_0_#2563eb]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                      {getInitials(patientName)}
                    </div>
                    <span className="font-semibold text-slate-900 transition-colors group-hover:text-blue-600">{patientName}</span>
                  </div>
                </td>

                <td className="border-t border-slate-100 px-5 py-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <Pill className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-500" />
                    {prescription.medicine}
                  </span>
                </td>

                <td className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">{prescription.dosage || "-"}</td>
                <td className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">{prescription.duration || "-"}</td>

                <td className="border-t border-slate-100 px-5 py-4">
                  <StatusBadge status={prescription.status} />
                </td>

                <td className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">{formatDate(prescription.createdAt)}</td>

                <td className="border-t border-slate-100 px-5 py-4">
                  <div className="flex gap-1">
                    <button onClick={press(onView, prescription)} title="View" className={`${ACTION_STYLE} hover:bg-blue-600`}>
                      <Eye className="h-4 w-4" />
                    </button>
                    <button onClick={press(onEdit, prescription)} title="Edit" className={`${ACTION_STYLE} hover:bg-emerald-600`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={press(onDelete, prescription)} title="Delete" className={`${ACTION_STYLE} hover:bg-red-600`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}