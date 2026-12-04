// A white card with a title and an optional "View all" link.
// Every box on the Dashboard uses this, so they all look the same.

import { Link } from "react-router-dom";

export default function Panel({ title, linkText, linkTo, className = "", children }) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-blue-400 hover:shadow-xl ${className}`}
    >
      {title && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          {linkText && (
            <Link to={linkTo} className="shrink-0 text-xs font-medium text-blue-600 hover:underline">
              {linkText}
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}