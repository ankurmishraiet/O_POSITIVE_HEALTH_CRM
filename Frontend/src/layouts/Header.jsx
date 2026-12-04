// src/layouts/Header.jsx
// Top bar: global search, notifications and the doctor's name.

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CalendarDays, ClipboardList, FlaskConical, Pill, Receipt, Search, Users } from "lucide-react";
import { searchAll } from "../services/SearchService";
import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/NotificationService";
import { timeAgo } from "../pages/Dashboard/dashboardHelpers";

const MIN_LENGTH = 2;
const BELL_LIMIT = 8;
const BELL_REFRESH_MS = 60000;
// Page that opens for a notification that has no link of its own
const DEFAULT_NOTIFICATION_LINK = "/messages";

// Order and look of each group in the result list
const GROUPS = [
  { key: "patients", label: "Patients", icon: Users },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "prescriptions", label: "Prescriptions", icon: Pill },
  { key: "labReports", label: "Lab Reports", icon: FlaskConical },
  { key: "treatmentPlans", label: "Treatment Plans", icon: ClipboardList },
  { key: "invoices", label: "Invoices", icon: Receipt },
];

// Unread count and the latest notifications for the bell
async function fetchBell() {
  const [unread, items] = await Promise.all([getUnreadCount(), getNotifications(BELL_LIMIT)]);
  return { count: unread.count, items };
}

export default function Header() {
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const bellRef = useRef(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState({ query: "", total: 0, results: {} });

  const [bell, setBell] = useState({ count: 0, items: [] });
  const [bellOpen, setBellOpen] = useState(false);

  const text = query.trim();
  const canSearch = text.length >= MIN_LENGTH;
  // Results are shown only if they belong to what is typed right now
  const data = found.query === text ? found : null;

  // Ask the backend a little after the doctor stops typing
  useEffect(() => {
    if (!canSearch) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      searchAll(text)
        .then((res) => !cancelled && setFound(res))
        .catch(() => !cancelled && setFound({ query: text, total: 0, results: {} }));
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text, canSearch]);

  // Load the bell now and then refresh it every minute
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetchBell()
        .then((result) => !cancelled && setBell(result))
        .catch(() => {});

    load();
    const timer = setInterval(load, BELL_REFRESH_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Close the search list and the bell list when the doctor clicks outside them
  useEffect(() => {
    const closeOnOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const reloadBell = () =>
    fetchBell()
      .then(setBell)
      .catch(() => {});

  const openResult = (link) => {
    navigate(link);
    setOpen(false);
    setQuery("");
  };

  const toggleBell = () => {
    if (!bellOpen) reloadBell();
    setBellOpen(!bellOpen);
  };

  const openNotification = (item) => {
    if (!item.isRead) markNotificationRead(item._id).then(reloadBell).catch(() => {});
    setBellOpen(false);
    navigate(item.link || DEFAULT_NOTIFICATION_LINK);
  };

  const markAllRead = () => {
    markAllNotificationsRead().then(reloadBell).catch(() => {});
  };

  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3">
      <div ref={searchRef} className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder="Search patients, appointments, reports..."
          aria-label="Search"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        />

        {open && canSearch && (
          <div className="absolute left-0 right-0 z-40 mt-2 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            {!data && <p className="px-3 py-4 text-center text-sm text-slate-500">Searching...</p>}

            {data && data.total === 0 && <p className="px-3 py-4 text-center text-sm text-slate-500">No results found</p>}

            {data &&
              GROUPS.map(({ key, label, icon: Icon }) => {
                const list = data.results[key] || [];
                if (list.length === 0) return null;

                return (
                  <div key={key} className="mb-1">
                    <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                    {list.map((item) => (
                      <button
                        key={item._id}
                        onClick={() => openResult(item.link)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-blue-50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-900">{item.title}</span>
                          {item.subtitle && <span className="block truncate text-xs text-slate-500">{item.subtitle}</span>}
                        </span>
                      </button>
                    ))}
                  </div>
                );
              })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div ref={bellRef} className="relative">
          <button onClick={toggleBell} aria-label="Notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <Bell className="h-5 w-5" />
            {bell.count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {bell.count > 9 ? "9+" : bell.count}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                {bell.count > 0 && (
                  <button onClick={markAllRead} className="text-xs font-medium text-blue-600 hover:underline">
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto p-2">
                {bell.items.length === 0 && <p className="px-3 py-6 text-center text-sm text-slate-500">No notifications</p>}

                {bell.items.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => openNotification(item)}
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-blue-50 ${
                      item.isRead ? "" : "bg-blue-50/50"
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Bell className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-slate-800">{item.title}</span>
                      {item.message && <span className="line-clamp-2 block text-xs text-slate-600">{item.message}</span>}
                      <span className="block text-[11px] text-slate-400">{timeAgo(item.createdAt)}</span>
                    </span>
                    {!item.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            RM
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium leading-tight text-slate-900">Dr. Rohan Mehta</p>
            <p className="text-xs text-slate-500">Cardiologist</p>
          </div>
        </div>
      </div>
    </header>
  );
}