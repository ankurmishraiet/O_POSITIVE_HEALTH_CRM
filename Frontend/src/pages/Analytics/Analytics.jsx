
import React, { useState } from "react";
import {
  Users,
  CalendarDays,
  IndianRupee,
  Star,
  TrendingUp,
  TrendingDown,
  Download,
  Activity,
  Clock,
  CheckCircle2,
  XCircle,
  Stethoscope,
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
  Legend,
} from "recharts";

import "./Analytics.css";

// Demo analytics data
const patientGrowth = [
  { month: "Jan", patients: 320 },
  { month: "Feb", patients: 410 },
  { month: "Mar", patients: 380 },
  { month: "Apr", patients: 520 },
  { month: "May", patients: 610 },
  { month: "Jun", patients: 570 },
  { month: "Jul", patients: 720 },
  { month: "Aug", patients: 680 },
  { month: "Sep", patients: 810 },
  { month: "Oct", patients: 900 },
  { month: "Nov", patients: 850 },
  { month: "Dec", patients: 1020 },
];

const revenueData = [
  { month: "Jan", revenue: 180000 },
  { month: "Feb", revenue: 220000 },
  { month: "Mar", revenue: 195000 },
  { month: "Apr", revenue: 280000 },
  { month: "May", revenue: 310000 },
  { month: "Jun", revenue: 290000 },
  { month: "Jul", revenue: 360000 },
  { month: "Aug", revenue: 340000 },
  { month: "Sep", revenue: 420000 },
  { month: "Oct", revenue: 460000 },
  { month: "Nov", revenue: 440000 },
  { month: "Dec", revenue: 520000 },
];

const appointmentData = [
  { name: "Completed", value: 680, color: "#16a36a" },
  { name: "Pending", value: 210, color: "#e6a23c" },
  { name: "Cancelled", value: 110, color: "#ef5350" },
];

const departmentData = [
  { department: "Cardiology", patients: 420 },
  { department: "Neurology", patients: 310 },
  { department: "Orthopedic", patients: 380 },
  { department: "Pediatrics", patients: 290 },
  { department: "General", patients: 510 },
];

const departments = [
  { name: "General Medicine", patients: 510, percentage: 85 },
  { name: "Cardiology", patients: 420, percentage: 70 },
  { name: "Orthopedics", patients: 380, percentage: 63 },
  { name: "Neurology", patients: 310, percentage: 52 },
  { name: "Pediatrics", patients: 290, percentage: 48 },
];

const activities = [
  {
    title: "New patient registrations",
    description: "42 new patients registered",
    time: "Today",
    icon: <Users size={17} />,
    color: "blue",
  },
  {
    title: "Appointments completed",
    description: "68 appointments completed",
    time: "Today",
    icon: <CheckCircle2 size={17} />,
    color: "green",
  },
  {
    title: "Revenue milestone",
    description: "Monthly revenue crossed ₹5 lakh",
    time: "Yesterday",
    icon: <IndianRupee size={17} />,
    color: "purple",
  },
  {
    title: "Appointments cancelled",
    description: "12 appointments cancelled",
    time: "Yesterday",
    icon: <XCircle size={17} />,
    color: "red",
  },
];

const Analytics = () => {
  const [dateRange, setDateRange] = useState("This Year");

  const stats = [
    {
      title: "Total Patients",
      value: "8,450",
      change: "+12.5%",
      positive: true,
      icon: <Users />,
      className: "patients",
      subtitle: "Compared to previous period",
    },
    {
      title: "Appointments",
      value: "1,000",
      change: "+8.2%",
      positive: true,
      icon: <CalendarDays />,
      className: "appointments",
      subtitle: "Compared to previous period",
    },
    {
      title: "Total Revenue",
      value: "₹38.5L",
      change: "+15.8%",
      positive: true,
      icon: <IndianRupee />,
      className: "revenue",
      subtitle: "Compared to previous period",
    },
    {
      title: "Patient Satisfaction",
      value: "94.8%",
      change: "+2.4%",
      positive: true,
      icon: <Star />,
      className: "satisfaction",
      subtitle: "Compared to previous period",
    },
  ];

  const handleExport = () => {
    const csvData = [
      ["Metric", "Value"],
      ["Total Patients", "8450"],
      ["Total Appointments", "1000"],
      ["Total Revenue", "3850000"],
      ["Patient Satisfaction", "94.8%"],
      [],
      ["Month", "Patients", "Revenue"],
      ...patientGrowth.map((item, index) => [
        item.month,
        item.patients,
        revenueData[index].revenue,
      ]),
    ];

    const csv = csvData
      .map(row => row.map(value => `"${value ?? ""}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "medicore-analytics-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="analytics-page">

      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1>Analytics Overview</h1>
          <p>
            Track hospital performance, patient growth and revenue insights.
          </p>
        </div>

        <div className="analytics-header-actions">
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="analytics-date-filter"
          >
            <option>This Week</option>
            <option>This Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
          </select>

          <button className="analytics-export-btn" onClick={handleExport}>
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="analytics-stats">
        {stats.map((stat, index) => (
          <div className="analytics-stat-card" key={index}>
            <div className="analytics-stat-top">
              <div className={`analytics-stat-icon ${stat.className}`}>
                {stat.icon}
              </div>

              <span className="analytics-change positive">
                <TrendingUp size={14} />
                {stat.change}
              </span>
            </div>

            <p>{stat.title}</p>
            <h2>{stat.value}</h2>

            <span className="analytics-stat-subtitle">
              {stat.subtitle}
            </span>
          </div>
        ))}
      </div>

      {/* Patient Growth and Revenue */}
      <div className="analytics-chart-grid">

        <div className="analytics-panel growth-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Patient Growth</h2>
              <p>Monthly patient registration overview</p>
            </div>

            <div className="chart-indicator">
              <span></span>
              Patients
            </div>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientGrowth}>
                <defs>
                  <linearGradient
                    id="patientGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#2160ed"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#2160ed"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <Tooltip />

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
          </div>
        </div>

        <div className="analytics-panel revenue-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Revenue Analytics</h2>
              <p>Monthly revenue performance</p>
            </div>

            <span className="revenue-label">INR (₹)</span>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#16a36a"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#16a36a"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={value => `₹${value / 1000}k`}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                />

                <Tooltip
                  formatter={value => [
                    `₹${Number(value).toLocaleString("en-IN")}`,
                    "Revenue",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#16a36a"
                  strokeWidth={3}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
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

          <div className="appointment-chart-content">
            <div className="appointment-pie">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={appointmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {appointmentData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="pie-center">
                <h3>1,000</h3>
                <span>Appointments</span>
              </div>
            </div>

            <div className="appointment-legend">
              {appointmentData.map(item => (
                <div className="legend-item" key={item.name}>
                  <div>
                    <span
                      className="legend-dot"
                      style={{ background: item.color }}
                    ></span>
                    {item.name}
                  </div>

                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="analytics-panel department-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Department Performance</h2>
              <p>Patient distribution by department</p>
            </div>
          </div>

          <div className="analytics-chart department-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departmentData}
                layout="vertical"
                margin={{ left: 15, right: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                />

                <YAxis
                  type="category"
                  dataKey="department"
                  width={90}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                />

                <Tooltip />

                <Bar
                  dataKey="patients"
                  fill="#2160ed"
                  radius={[0, 6, 6, 0]}
                  barSize={19}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Bottom Section */}
      <div className="analytics-bottom-grid">

        <div className="analytics-panel department-summary">
          <div className="analytics-panel-header">
            <div>
              <h2>Top Performing Departments</h2>
              <p>Departments ranked by patient visits</p>
            </div>
          </div>

          <div className="department-list">
            {departments.map(dept => (
              <div className="department-item" key={dept.name}>
                <div className="department-item-info">
                  <span>{dept.name}</span>
                  <strong>{dept.patients} Patients</strong>
                </div>

                <div className="department-progress">
                  <div style={{ width: `${dept.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-panel activity-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Recent Insights</h2>
              <p>Latest hospital activity</p>
            </div>

            <Activity size={20} color="#2160ed" />
          </div>

          <div className="analytics-activity-list">
            {activities.map((activity, index) => (
              <div className="analytics-activity" key={index}>
                <div className={`activity-icon ${activity.color}`}>
                  {activity.icon}
                </div>

                <div className="activity-content">
                  <h4>{activity.title}</h4>
                  <p>{activity.description}</p>
                </div>

                <span className="activity-time">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Analytics;
