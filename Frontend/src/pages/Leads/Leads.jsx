import { useEffect, useState } from "react";
import { Search, UserPlus, Upload, Download, Users, UserX, AlertCircle } from "lucide-react";
import LeadStats from "./components/LeadStats";
import LeadFilters from "./components/LeadFilters";
import LeadTable from "./components/LeadTable";
import LeadPipeline from "./components/LeadPipeline";
import AssignLeads from "./components/AssignLeads";
import ImportLeads from "./components/ImportLeads";
import AddLead from "./AddLead";
import LeadDetails from "./LeadDetails";
import { getLeads, getLeadStats, getAssignees, deleteLead, updateLead, convertLead } from "../../services/LeadService";
import { exportLeadsCsv } from "./leadHelpers";

const EMPTY_FILTERS = { search: "", status: "", source: "", stage: "", score: "", assignedTo: "" };
const SEARCH_DELAY = 300;

const BUTTON = "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg";

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [view, setView] = useState("list");
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [viewingId, setViewingId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showImport, setShowImport] = useState(false);

  useEffect(() => {
    getAssignees()
      .then(setAssignees)
      .catch((e) => setError(e.message));
  }, []);

  // Waits a moment after typing so the backend is not called on every key press
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      Promise.all([getLeads(filters), getLeadStats()])
        .then(([list, counts]) => {
          if (cancelled) return;
          setLeads(list);
          setStats(counts);
          setError("");
        })
        .catch((e) => !cancelled && setError(e.message))
        .finally(() => !cancelled && setLoading(false));
    }, SEARCH_DELAY);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, refreshKey]);

  const reload = () => setRefreshKey((key) => key + 1);

  // Only ids that are still in the list count as selected
  const selected = selectedIds.filter((id) => leads.some((lead) => lead._id === id));

  const changeFilter = (key, value) => setFilters({ ...filters, [key]: value });

  const toggleOne = (id) =>
    setSelectedIds(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  const toggleAll = () => setSelectedIds(selected.length === leads.length ? [] : leads.map((lead) => lead._id));

  const openForm = (lead = null) => {
    setViewingId(null);
    setEditing(lead);
    setShowForm(true);
  };

  const afterSave = () => {
    setShowForm(false);
    setShowAssign(false);
    setSelectedIds([]);
    reload();
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`Delete lead ${lead.name}? Their follow-ups will be deleted too.`)) return;
    try {
      await deleteLead(lead._id);
      setViewingId(null);
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  // Moving a lead past "Lead" needs a patient record, so it is converted first
  const handleMove = async (lead, stage) => {
    try {
      if (!lead.patient && stage !== "Lead") {
        if (!window.confirm(`Convert ${lead.name} to a patient to move them to ${stage}?`)) return;
        await convertLead(lead._id);
      }
      if (stage !== "OPD" || lead.patient) await updateLead(lead._id, { stage });
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
            <p className="text-sm text-slate-500">
              {stats ? `${stats.status.New} new leads waiting for contact` : "Manage enquiries from every source"}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 lg:w-auto">
            <div className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.search}
                onChange={(e) => changeFilter("search", e.target.value)}
                placeholder="Search name, phone, treatment"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button onClick={() => setShowImport(true)} className={`${BUTTON} bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600`}>
              <Upload className="h-4 w-4" /> Import
            </button>
            <button
              onClick={() => exportLeadsCsv(leads)}
              disabled={!leads.length}
              className={`${BUTTON} bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600 disabled:pointer-events-none disabled:opacity-50`}
            >
              <Download className="h-4 w-4" /> Export
            </button>
            <button onClick={() => openForm()} className={`${BUTTON} bg-blue-600 text-white hover:bg-blue-700`}>
              <UserPlus className="h-4 w-4" /> New Lead
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={reload} className="font-medium underline hover:text-red-900">Try again</button>
          </div>
        )}

        <LeadStats stats={stats} activeStatus={filters.status} onSelect={(status) => changeFilter("status", status)} />

        <LeadFilters
          filters={filters}
          assignees={assignees}
          onChange={changeFilter}
          onReset={() => setFilters(EMPTY_FILTERS)}
          count={leads.length}
          view={view}
          onViewChange={setView}
        />

        {selected.length > 0 && view === "list" && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
            <p className="text-sm font-medium text-blue-800">{selected.length} selected</p>
            <button onClick={() => setShowAssign(true)} className={`${BUTTON} bg-blue-600 py-2 text-white hover:bg-blue-700`}>
              <Users className="h-4 w-4" /> Assign / Transfer
            </button>
            <button onClick={() => setSelectedIds([])} className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Clear
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <UserX className="h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-900">No leads found</p>
            <p className="text-sm text-slate-500">Try a different filter, add a lead or import a CSV file.</p>
          </div>
        ) : view === "list" ? (
          <LeadTable
            leads={leads}
            selected={selected}
            onToggle={toggleOne}
            onToggleAll={toggleAll}
            onView={(lead) => setViewingId(lead._id)}
            onEdit={openForm}
            onDelete={handleDelete}
          />
        ) : (
          <LeadPipeline leads={leads} onView={(lead) => setViewingId(lead._id)} onMove={handleMove} />
        )}
      </div>

      {viewingId && (
        <LeadDetails key={viewingId} leadId={viewingId} onClose={() => setViewingId(null)} onEdit={openForm} onDelete={handleDelete} onChanged={reload} />
      )}

      {showForm && (
        <AddLead
          key={editing?._id || "new"}
          lead={editing}
          assignees={assignees}
          onClose={() => setShowForm(false)}
          onSaved={afterSave}
        />
      )}

      {showAssign && (
        <AssignLeads leadIds={selected} assignees={assignees} onClose={() => setShowAssign(false)} onSaved={afterSave} />
      )}

      {showImport && <ImportLeads onClose={() => setShowImport(false)} onImported={reload} />}
    </div>
  );
}
