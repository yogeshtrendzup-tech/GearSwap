import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  CarFront,
  CheckCircle,
  MessageSquare,
  CalendarDays,
  Download,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import { adminRequest } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./Analytics.css";

const CATEGORY_COLORS = [
  "#ffc900",
  "#08090b",
  "#3478d4",
  "#168447",
  "#a14cbb",
  "#e8710a",
];

const PieChart = ({ data, emptyText }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  if (total === 0) {
    return (
      <div className="pie-chart-empty">
        <div className="pie-empty-ring" />
        <p>{emptyText}</p>
      </div>
    );
  }

  const size = 180;
  const center = size / 2;
  const radius = 82;

  let cumulativeAngle = -Math.PI / 2;
  const slices = data
    .filter((item) => item.value > 0)
    .map((item, idx) => {
      const value = Number(item.value) || 0;
      const ratio = value / total;
      const sliceAngle = ratio * Math.PI * 2;
      const startAngle = cumulativeAngle;
      const endAngle = cumulativeAngle + sliceAngle;
      cumulativeAngle = endAngle;

      const x1 = center + radius * Math.cos(startAngle);
      const y1 = center + radius * Math.sin(startAngle);
      const x2 = center + radius * Math.cos(endAngle);
      const y2 = center + radius * Math.sin(endAngle);
      const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

      const pathData = [
        `M ${center} ${center}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        "Z",
      ].join(" ");

      return {
        ...item,
        idx,
        ratio,
        percentage: Math.round(ratio * 1000) / 10,
        pathData,
      };
    });

  const activeSlice =
    hoveredIndex !== null ? slices.find((s) => s.idx === hoveredIndex) : null;

  return (
    <div className="pie-chart-container">
      <div className="pie-svg-wrap">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="pie-svg"
          role="img"
          aria-label="Pie chart"
        >
          {slices.length === 1 ? (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill={slices[0].color}
              stroke="#ffffff"
              strokeWidth="2"
              className="pie-slice"
              onMouseEnter={() => setHoveredIndex(slices[0].idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <title>{`${slices[0].label}: ${slices[0].value} (${slices[0].percentage}%)`}</title>
            </circle>
          ) : (
            slices.map((slice) => {
              const isHovered = hoveredIndex === slice.idx;
              return (
                <path
                  key={slice.label}
                  d={slice.pathData}
                  fill={slice.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className={`pie-slice ${isHovered ? "is-hovered" : ""}`}
                  onMouseEnter={() => setHoveredIndex(slice.idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <title>{`${slice.label}: ${slice.value} (${slice.percentage}%)`}</title>
                </path>
              );
            })
          )}
        </svg>
        <div className="pie-hover-summary">
          {activeSlice ? (
            <>
              <span
                className="pie-legend-dot"
                style={{ backgroundColor: activeSlice.color }}
              />
              <strong>{activeSlice.label}:</strong> {activeSlice.value} (
              {activeSlice.percentage}%)
            </>
          ) : (
            <span>Total: {total}</span>
          )}
        </div>
      </div>

      <div className="pie-legend">
        {data.map((item, idx) => {
          const val = Number(item.value) || 0;
          const pct = total > 0 ? Math.round((val / total) * 1000) / 10 : 0;
          const isHovered = hoveredIndex === idx;
          return (
            <div
              key={item.label}
              className={`pie-legend-item ${isHovered ? "is-hovered" : ""}`}
              onMouseEnter={() => val > 0 && setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="pie-legend-left">
                <span
                  className="pie-legend-dot"
                  style={{ backgroundColor: item.color }}
                />
                <span className="pie-legend-label">{item.label}</span>
              </div>
              <div className="pie-legend-right">
                <strong>{val}</strong>
                <span>({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Analytics = () => {
  const toast = useAdminToast();
  const [range, setRange] = useState("year");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminRequest(`/admin/analytics?range=${range}`);
      setAnalytics(res);
    } catch (err) {
      toast?.error(err.message || "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const monthlyListings = analytics?.monthlyStats?.monthlyListings || [];
  const monthlyUsers = analytics?.monthlyStats?.monthlyUsers || [];
  const categoryStats = analytics?.categoryStats || [];

  const maxListings = Math.max(1, ...monthlyListings.map((m) => m.count));
  const maxUsers = Math.max(1, ...monthlyUsers.map((m) => m.count));

  const handleExport = () => {
    const csvRows = [
      ["Month", "New Listings", "New Users"],
      ...monthlyListings.map((item, idx) => [
        item.month,
        item.count,
        monthlyUsers[idx]?.count || 0,
      ]),
    ];
    const csvContent = csvRows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gearswap-analytics.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <span className="analytics-subtitle">PERFORMANCE OVERVIEW</span>
          <h1>Analytics</h1>
          <p>Real-time marketplace metrics from Database.</p>
        </div>

        <div className="analytics-header-actions">
          <div className="analytics-date-filter">
            <CalendarDays size={17} />
            <CustomSelect
              compact
              value={range}
              onChange={setRange}
              ariaLabel="Date range"
              options={[
                { value: "year", label: "This Year" },
                { value: "6months", label: "Last 6 Months" },
                { value: "30days", label: "Last 30 Days" },
                { value: "all", label: "All Time" },
              ]}
            />
          </div>

          <button className="analytics-export-btn" onClick={handleExport}>
            <Download size={17} />
            Export
          </button>
        </div>
      </div>

      {/* Overview Cards (Zero fake revenue) */}
      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon users-icon">
              <Users size={22} />
            </div>
          </div>
          <p>Total Users</p>
          <h2>{loading ? "..." : analytics?.overview?.totalUsers ?? 0}</h2>
          <span className="analytics-stat-note">
            Active: {analytics?.userStats?.active ?? 0} • Blocked:{" "}
            {analytics?.userStats?.blocked ?? 0}
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon cars-icon">
              <CarFront size={22} />
            </div>
          </div>
          <p>Total Car Listings</p>
          <h2>{loading ? "..." : analytics?.overview?.totalCars ?? 0}</h2>
          <span className="analytics-stat-note">
            Pending: {analytics?.carStats?.pending ?? 0} • Rejected:{" "}
            {analytics?.carStats?.rejected ?? 0}
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon revenue-icon">
              <CheckCircle size={22} />
            </div>
          </div>
          <p>Active / Sold Cars</p>
          <h2>
            {loading
              ? "..."
              : `${analytics?.overview?.activeListings ?? 0} / ${analytics?.overview?.soldCars ?? 0}`}
          </h2>
          <span className="analytics-stat-note">
            Live active vs completed sales
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon enquiries-icon">
              <MessageSquare size={22} />
            </div>
          </div>
          <p>Total Enquiries</p>
          <h2>{loading ? "..." : analytics?.overview?.totalEnquiries ?? 0}</h2>
          <span className="analytics-stat-note">
            New: {analytics?.enquiryStats?.new ?? 0} • Responded:{" "}
            {analytics?.enquiryStats?.responded ?? 0}
          </span>
        </div>
      </div>

      {/* Monthly Charts */}
      <div className="analytics-main-grid">
        <div className="analytics-card revenue-chart-card">
          <div className="analytics-card-header">
            <div>
              <h2>Monthly Car Listings</h2>
              <p>Listings submitted per month</p>
            </div>
            <div className="chart-header-icon">
              <BarChart3 size={20} />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "8px",
              height: "180px",
              paddingTop: "20px",
            }}
          >
            {monthlyListings.map((m) => (
              <div
                key={m.month}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    maxWidth: "22px",
                    height: `${Math.max(4, (m.count / maxListings) * 140)}px`,
                    background: "#ffc900",
                    borderRadius: "6px 6px 0 0",
                  }}
                  title={`${m.month}: ${m.count} listings`}
                />
                <span style={{ fontSize: "11px" }}>{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h2>Monthly User Registrations</h2>
              <p>New accounts created per month</p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "8px",
              height: "180px",
              paddingTop: "20px",
            }}
          >
            {monthlyUsers.map((m) => (
              <div
                key={m.month}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    maxWidth: "22px",
                    height: `${Math.max(4, (m.count / maxUsers) * 140)}px`,
                    background: "#08090b",
                    borderRadius: "6px 6px 0 0",
                  }}
                  title={`${m.month}: ${m.count} users`}
                />
                <span style={{ fontSize: "11px" }}>{m.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category & Enquiry Breakdown */}
      <div className="analytics-bottom-grid" style={{ marginTop: "20px" }}>
        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h2>Cars by Category</h2>
              <p>Distribution across vehicle categories</p>
            </div>
            <div className="chart-header-icon">
              <PieChartIcon size={20} />
            </div>
          </div>

          <PieChart
            data={categoryStats.map((cat, idx) => ({
              label: cat.name,
              value: cat.cars ?? 0,
              color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
            }))}
            emptyText="No category data yet."
          />
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h2>Enquiry Status Breakdown</h2>
              <p>Overview of buyer & seller enquiries</p>
            </div>
            <div className="chart-header-icon">
              <MessageSquare size={20} />
            </div>
          </div>

          <PieChart
            data={[
              {
                label: "New",
                value: analytics?.enquiryStats?.new ?? 0,
                color: "#ffc900",
              },
              {
                label: "Responded",
                value: analytics?.enquiryStats?.responded ?? 0,
                color: "#168447",
              },
              {
                label: "Closed",
                value: analytics?.enquiryStats?.closed ?? 0,
                color: "#08090b",
              },
            ]}
            emptyText="No enquiry data yet."
          />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
