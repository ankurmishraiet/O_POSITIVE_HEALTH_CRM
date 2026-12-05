import React, { useEffect, useState } from "react";
import {
  Users,
  CalendarDays,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Minus,
  Download,
  Activity,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

// Change this path if your Analytics folder is somewhere else
import { getAnalytics } from "../../services/analyticsService";

import "./Analytics.css";

// ---------------------------------------------------------
// Settings
// ---------------------------------------------------------

const rangeOptions = [
  { value: "week", label: "7 Days" },
  { value: "month", label: "30 Days" },
  { value: "3months", label: "3 Months" },
  { value: "year", label: "12 Months" },
];

const statusColors = {
  Completed: "#16a36a",
  Pending: "#e6a23c",
  Cancelled: "#ef5350",
};

// Icon and color for each line in "Recent Insights"
const activityStyles = {
  patients: { icon: <Users size={17} />, color: "blue" },
  completed: { icon: <CheckCircle2 size={17} />, color: "green" },
  revenue: { icon: <IndianRupee size={17} />, color: "purple" },
  cancelled: { icon: <XCircle size={17} />, color: "red" },
};

// ---------------------------------------------------------
// Small helper functions
// ---------------------------------------------------------

const formatNumber = (n) => Number(n).toLocaleString("en-IN");

const trim = (n, digits) => Number(n.toFixed(digits));

// 520000 -> "₹5.2L", 45000 -> "₹45k", 12500000 -> "₹1.25 Cr"
const formatCurrency = (n) => {
  if (n >= 10000000) return `₹${trim(n / 10000000, 2)} Cr`;
  if (n >= 100000) return `₹${trim(n / 100000, 1)}L`;
  if (n >= 1000) return `₹${trim(n / 1000, 1)}k`;
  return `₹${Math.round(n)}`;
};

// The item with the biggest value (ignores zeros). Used for the "Busiest" and "Best" notes.
const getPeak = (series, key) => {
  let best = null;
  series.forEach((item) => {
    if (item[key] > 0 && (best === null || item[key] > best[key])) best = item;
  });
  return best;
};

// ---------------------------------------------------------
// Small pieces of the page
// ---------------------------------------------------------

// The green / red / grey chip with the change since the period before
const ChangeChip = ({ change, suffix }) => {
  if (change === null) {
    return (
      <span className="analytics-change neutral">
        <Minus size={14} />
        No prior data
      </span>
    );
  }

  if (change === 0) {
    return (
      <span className="analytics-change neutral">
        <Minus size={14} />0{suffix}
      </span>
    );
  }

  const up = change > 0;

  return (
    <span className={`analytics-change ${up ? "positive" : "negative"}`}>
      {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
      {up ? "+" : ""}
      {change}
      {suffix}
    </span>
  );
};

// The small white box that appears when you hover a chart
const ChartTooltip = ({ active, payload, label, formatValue, unit }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip">
      <span>{label ?? payload[0].name}</span>
      <strong>{formatValue(payload[0].value)}</strong>
      {unit && <small>{unit}</small>}
    </div>
  );
};

const EmptyChart = () => (
  <div className="chart-empty">
    <BarChart3 size={30} />
    <p>No data for this period</p>
  </div>
);

const LoadingPage = () => (
  <>
    <div className="analytics-stats">
      {[1, 2, 3, 4].map((n) => (
        <div className="analytics-skeleton" style={{ height: 150 }} key={n} />
      ))}
    </div>
    <div className="analytics-chart-grid">
      <div className="analytics-skeleton" style={{ height: 360 }} />
      <div className="analytics-skeleton" style={{ height: 360 }} />
    </div>
    <div className="analytics-chart-grid">
      <div className="analytics-skeleton" style={{ height: 340 }} />
      <div className="analytics-skeleton" style={{ height: 340 }} />
    </div>
  </>
);

// ---------------------------------------------------------
// The page
// ---------------------------------------------------------

const Analytics = () => {
  const [range, setRange] = useState("year");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // goes up by 1 when the user clicks "Try again"

  // Load the numbers when the page opens, and every time the range changes
  useEffect(() => {
    let ignore = false; // stops an old, slow answer from replacing a newer one

    setLoading(true);
    getAnalytics(range)
      .then((result) => {
        if (!ignore) {
          setData(result);
          setError("");
        }
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [range, reloadKey]);

  // ----- Export to CSV -----

  const handleExport = () => {
    if (!data) return;

    const rows = [
      ["MediCore AI Analytics Report"],
      ["Period", data.periodLabel],
      [],
      ["Metric", "Value"],
      ["Total Patients", data.stats.totalPatients.value],
      ["New Patients (this period)", data.newPatients],
      ["Appointments", data.stats.appointments.value],
      ["Revenue (INR)", data.stats.revenue.value],
      ["Completion Rate (%)", data.stats.completionRate.value],
      [],
      ["Period", "New Patients", "Revenue (INR)"],
      ...data.patientGrowth.map((item, index) => [
        item.label,
        item.patients,
        data.revenueTrend[index] ? data.revenueTrend[index].revenue : 0,
      ]),
      [],
      ["Appointment Status", "Count"],
      ...data.appointmentStatus.map((item) => [item.name, item.value]),
      [],
      ["Department", "Visits"],
      ...data.departments.map((item) => [item.name, item.visits]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `medicore-analytics-${range}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // ----- Values used by the page (only when the data has arrived) -----

  let statCards = [];
  let patientPeak = null;
  let revenuePeak = null;
  let appointmentTotal = 0;
  let hasPatientData = false;
  let hasRevenueData = false;

  if (data) {
    const { stats } = data;

    statCards = [
      {
        title: "Total Patients",
        value: formatNumber(stats.totalPatients.value),
        change: stats.totalPatients.change,
        suffix: "%",
        icon: <Users />,
        className: "patients",
        subtitle: `${formatNumber(data.newPatients)} new in this period`,
      },
      {
        title: "Appointments",
        value: formatNumber(stats.appointments.value),
        change: stats.appointments.change,
        suffix: "%",
        icon: <CalendarDays />,
        className: "appointments",
        subtitle: "In the selected period",
      },
      {
        title: "Revenue",
        value: formatCurrency(stats.revenue.value),
        change: stats.revenue.change,
        suffix: "%",
        icon: <IndianRupee />,
        className: "revenue",
        subtitle: "From paid invoices",
      },
      {
        title: "Completion Rate",
        value: `${stats.completionRate.value}%`,
        change: stats.completionRate.change,
        suffix: " pts",
        icon: <CheckCircle2 />,
        className: "completion",
        subtitle: "Appointments completed",
      },
    ];

    patientPeak = getPeak(data.patientGrowth, "patients");
    revenuePeak = getPeak(data.revenueTrend, "revenue");
    appointmentTotal = data.appointmentStatus.reduce((sum, item) => sum + item.value, 0);
    hasPatientData = data.patientGrowth.some((item) => item.patients > 0);
    hasRevenueData = data.revenueTrend.some((item) => item.revenue > 0);
  }

  // ---------------------------------------------------------
  // What we show on the screen
  // ---------------------------------------------------------

  return (
    <div className={`analytics-page ${loading && data ? "is-refreshing" : ""}`}>
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1>Analytics Overview</h1>
          <p>Track hospital performance, patient growth and revenue insights.</p>
        </div>

        <div className="analytics-header-actions">
          <div className="analytics-range" role="group" aria-label="Choose a period">
            {rangeOptions.map((option) => (
              <button
                key={option.value}
                className={range === option.value ? "active" : ""}
                onClick={() => setRange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button className="analytics-export-btn" onClick={handleExport} disabled={!data}>
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Error message (for example when the backend is not running) */}
      {error && (
        <div className="analytics-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
        </div>
      )}

      {/* A note when a data source was not found on the backend */}
      {data && data.missing.length > 0 && (
        <div className="analytics-note" role="status">
          <AlertCircle size={18} />
          <span>
            No data source found for: <strong>{data.missing.join(", ")}</strong>. Those numbers show as zero.
          </span>
        </div>
      )}

      {!data && loading && <LoadingPage />}

      {data && (
        <>
          {/* Stats */}
          <div className="analytics-stats">
            {statCards.map((stat) => (
              <div className={`analytics-stat-card ${stat.className}`} key={stat.title}>
                <div className="analytics-stat-top">
                  <div className={`analytics-stat-icon ${stat.className}`}>{stat.icon}</div>
                  <ChangeChip change={stat.change} suffix={stat.suffix} />
                </div>

                <p>{stat.title}</p>
                <h2>{stat.value}</h2>

                <span className="analytics-stat-subtitle">{stat.subtitle} · vs previous period</span>
              </div>
            ))}
          </div>

          {/* Patient Growth and Revenue */}
          <div className="analytics-chart-grid">
            <div className="analytics-panel growth-panel">
              <div className="analytics-panel-header">
                <div>
                  <h2>Patient Growth</h2>
                  <p>New patient registrations · {data.periodLabel.toLowerCase()}</p>
                </div>

                <div className="panel-total">
                  <strong>{formatNumber(data.newPatients)}</strong>
                  <span>new patients</span>
                </div>
              </div>

              <div className="analytics-chart">
                {hasPatientData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.patientGrowth}>
                      <defs>
                        <linearGradient id="patientGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2160ed" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#2160ed" stopOpacity={0} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />

                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        minTickGap={16}
                        tick={{ fill: "#94a3b8", fontSize: 12 }}
                      />

                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#94a3b8", fontSize: 12 }}
                      />

                      <Tooltip
                        content={<ChartTooltip formatValue={formatNumber} unit="new patients" />}
                      />

                      <Area
                        type="monotone"
                        dataKey="patients"
                        stroke="#2160ed"
                        strokeWidth={3}
                        fill="url(#patientGradient)"
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart />
                )}
              </div>

              {patientPeak && (
                <p className="panel-note">
                  Busiest: <strong>{patientPeak.label}</strong> with {formatNumber(patientPeak.patients)} new patients
                </p>
              )}
            </div>

            <div className="analytics-panel revenue-panel">
              <div className="analytics-panel-header">
                <div>
                  <h2>Revenue Analytics</h2>
                  <p>Paid invoices · {data.periodLabel.toLowerCase()}</p>
                </div>

                <div className="panel-total revenue">
                  <strong>{formatCurrency(data.stats.revenue.value)}</strong>
                  <span>total revenue</span>
                </div>
              </div>

              <div className="analytics-chart">
                {hasRevenueData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.revenueTrend}>
                      <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a36a" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#16a36a" stopOpacity={0} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />

                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        minTickGap={16}
                        tick={{ fill: "#94a3b8", fontSize: 12 }}
                      />

                      <YAxis
                        width={55}
                        tickFormatter={formatCurrency}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                      />

                      <Tooltip
                        content={
                          <ChartTooltip
                            formatValue={(value) => `₹${formatNumber(value)}`}
                            unit="revenue"
                          />
                        }
                      />

                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#16a36a"
                        strokeWidth={3}
                        fill="url(#revenueGradient)"
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart />
                )}
              </div>

              {revenuePeak && (
                <p className="panel-note">
                  Best: <strong>{revenuePeak.label}</strong> with {formatCurrency(revenuePeak.revenue)}
                </p>
              )}
            </div>
          </div>

          {/* Appointment and Department Analytics */}
          <div className="analytics-chart-grid">
            <div className="analytics-panel appointment-panel">
              <div className="analytics-panel-header">
                <div>
                  <h2>Appointment Overview</h2>
                  <p>Appointment status distribution</p>
                </div>
              </div>

              {appointmentTotal === 0 ? (
                <div className="analytics-chart">
                  <EmptyChart />
                </div>
              ) : (
                <div className="appointment-chart-content">
                  <div className="appointment-pie">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.appointmentStatus}
                          cx="50%"
                          cy="50%"
                          innerRadius={62}
                          outerRadius={90}
                          paddingAngle={4}
                          dataKey="value"
                          stroke="none"
                        >
                          {data.appointmentStatus.map((entry) => (
                            <Cell key={entry.name} fill={statusColors[entry.name] || "#94a3b8"} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={<ChartTooltip formatValue={formatNumber} unit="appointments" />}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pie-center">
                      <h3>{formatNumber(appointmentTotal)}</h3>
                      <span>Appointments</span>
                    </div>
                  </div>

                  <div className="appointment-legend">
                    {data.appointmentStatus.map((item) => (
                      <div className="legend-item" key={item.name}>
                        <div>
                          <span
                            className="legend-dot"
                            style={{ background: statusColors[item.name] || "#94a3b8" }}
                          ></span>
                          {item.name}
                        </div>

                        <div className="legend-values">
                          <strong>{formatNumber(item.value)}</strong>
                          <span className="legend-percent">
                            {Math.round((item.value / appointmentTotal) * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="analytics-panel department-panel">
              <div className="analytics-panel-header">
                <div>
                  <h2>Department Performance</h2>
                  <p>Appointments by department</p>
                </div>
              </div>

              <div className="analytics-chart department-chart">
                {data.departments.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.departments}
                      layout="vertical"
                      margin={{ left: 15, right: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#edf0f5" />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={105}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#64748b", fontSize: 11 }}
                      />

                      <Tooltip
                        cursor={{ fill: "#f1f5f9" }}
                        content={<ChartTooltip formatValue={formatNumber} unit="appointments" />}
                      />

                      <Bar dataKey="visits" fill="#2160ed" radius={[0, 6, 6, 0]} barSize={19} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart />
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="analytics-bottom-grid">
            <div className="analytics-panel department-summary">
              <div className="analytics-panel-header">
                <div>
                  <h2>Top Performing Departments</h2>
                  <p>Departments ranked by appointments</p>
                </div>
              </div>

              {data.departments.length === 0 ? (
                <p className="analytics-empty-text">No appointments in this period.</p>
              ) : (
                <div className="department-list">
                  {data.departments.map((dept, index) => (
                    <div className="department-item" key={dept.name}>
                      <div className="department-item-info">
                        <div className="department-name">
                          <span className="department-rank">{index + 1}</span>
                          <span>{dept.name}</span>
                        </div>
                        <strong>{formatNumber(dept.visits)} Visits</strong>
                      </div>

                      <div className="department-progress">
                        <div style={{ width: `${dept.percentage}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="analytics-panel activity-panel">
              <div className="analytics-panel-header">
                <div>
                  <h2>Recent Insights</h2>
                  <p>Summary of the selected period</p>
                </div>

                <Activity size={20} color="#2160ed" />
              </div>

              <div className="analytics-activity-list">
                {data.activities.map((activity) => {
                  const style = activityStyles[activity.type] || activityStyles.patients;

                  return (
                    <div className="analytics-activity" key={activity.type}>
                      <div className={`activity-icon ${style.color}`}>{style.icon}</div>

                      <div className="activity-content">
                        <h4>{activity.title}</h4>
                        <p>{activity.description}</p>
                      </div>

                      <span className="activity-time">{data.periodLabel}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;