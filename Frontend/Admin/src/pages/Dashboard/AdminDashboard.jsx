import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  CarFront,
  CheckCircle,
  Clock,
  CalendarDays,
  Activity,
  MessageSquare,
  Tags,
  RefreshCw,
} from "lucide-react";
import { adminRequest, formatINR, formatDate } from "../../utils/adminApi";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminRequest("/admin/dashboard");
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "Total Users",
      value: data?.stats?.totalUsers ?? 0,
      icon: Users,
      description: "Registered marketplace members",
      path: "/admin/users",
    },
    {
      title: "Total Cars",
      value: data?.stats?.totalCars ?? 0,
      icon: CarFront,
      description: "All submitted car listings",
      path: "/admin/cars",
    },
    {
      title: "Active Listings",
      value: data?.stats?.activeCars ?? 0,
      icon: CheckCircle,
      description: "Live approved vehicles",
      path: "/admin/cars",
    },
    {
      title: "Pending Approvals",
      value: data?.stats?.pendingCars ?? 0,
      icon: Clock,
      description: "Waiting for admin review",
      path: "/admin/cars",
    },
  ];

  const monthlyListings = data?.monthlyListings || [];
  const monthlyUsers = data?.monthlyUsers || [];
  const maxVal = Math.max(
    1,
    ...monthlyListings.map((m) => m.count),
    ...monthlyUsers.map((m) => m.count)
  );

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="admin-dashboard">
      {/* Dashboard Heading */}
      <div className="admin-dashboard-heading">
        <div>
          <span className="admin-breadcrumb">Admin / Dashboard</span>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's what's happening with GearSwap today.</p>
        </div>

        
      </div>

      {error && (
        <div
          style={{
            background: "rgba(220,38,38,0.1)",
            color: "#b91c1c",
            padding: "12px 16px",
            borderRadius: "10px",
            marginBottom: "18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboard}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "8px",
              border: "none",
              background: "#08090b",
              color: "#ffc900",
              cursor: "pointer",
            }}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="admin-stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              className="admin-stat-card"
              key={index}
              onClick={() => navigate(stat.path)}
              style={{ cursor: "pointer" }}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <Icon size={22} />
                </div>
              </div>
              <h3>{stat.title}</h3>
              <div className="admin-stat-value">
                <h2>{loading ? "..." : stat.value}</h2>
              </div>
              <p>{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="admin-dashboard-charts">
        <div className="admin-chart-card">
          <div className="admin-section-heading">
            <div>
              <h2>Marketplace Activity</h2>
              <p>Monthly car listings and user registrations</p>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-yellow"></i>
              Car Listings
            </span>
            <span>
              <i className="legend-black"></i>
              New Users
            </span>
          </div>

          <div className="activity-chart">
            <div className="chart-y-axis">
              <span>{maxVal}</span>
              <span>{Math.round(maxVal * 0.75)}</span>
              <span>{Math.round(maxVal * 0.5)}</span>
              <span>{Math.round(maxVal * 0.25)}</span>
              <span>0</span>
            </div>

            <div className="chart-content">
              <div className="chart-grid-lines">
                {[0, 1, 2, 3, 4].map((item) => (
                  <span key={item}></span>
                ))}
              </div>

              <div className="chart-bars">
                {monthlyListings.map((item, index) => {
                  const userCount = monthlyUsers[index]?.count || 0;
                  return (
                    <div className="chart-month" key={item.month}>
                      <div className="chart-bar-group">
                        <div
                          className="chart-bar bar-yellow"
                          style={{ height: `${(item.count / maxVal) * 100}%` }}
                          title={`${item.count} Listings`}
                        ></div>
                        <div
                          className="chart-bar bar-black"
                          style={{ height: `${(userCount / maxVal) * 100}%` }}
                          title={`${userCount} Users`}
                        ></div>
                      </div>
                      <span>{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Marketplace Summary */}
        <div className="admin-summary-card">
          <div className="admin-section-heading">
            <div>
              <h2>Marketplace Summary</h2>
              <p>Live database overview</p>
            </div>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-yellow">
              <CarFront size={20} />
            </div>
            <div>
              <h4>Sold Cars</h4>
              <p>Completed sales</p>
            </div>
            <strong>{data?.stats?.soldCars ?? 0}</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-green">
              <Tags size={20} />
            </div>
            <div>
              <h4>Categories</h4>
              <p>Car categories</p>
            </div>
            <strong>{data?.stats?.totalCategories ?? 0}</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-orange">
              <Clock size={20} />
            </div>
            <div>
              <h4>Rejected Cars</h4>
              <p>Flagged listings</p>
            </div>
            <strong>{data?.stats?.rejectedCars ?? 0}</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-blue">
              <MessageSquare size={20} />
            </div>
            <div>
              <h4>Total Enquiries</h4>
              <p>{data?.stats?.newEnquiries ?? 0} new enquiries</p>
            </div>
            <strong>{data?.stats?.totalEnquiries ?? 0}</strong>
          </div>

          <div className="summary-footer">
            <Activity size={17} />
            Connected to live database
          </div>
        </div>
      </div>

      {/* Recent Cars & Users */}
      <div className="admin-dashboard-tables">
        <div className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Car Listings</h2>
              <p>Latest vehicles submitted</p>
            </div>
          </div>
          {loading ? (
            <p>Loading recent cars...</p>
          ) : (data?.recentCars || []).length === 0 ? (
            <p>No car listings yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {data.recentCars.map((car) => (
                <div
                  key={car._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "10px",
                    borderRadius: "10px",
                    background: "#faf9f6",
                  }}
                >
                  <div>
                    <strong>{car.name}</strong>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {car.seller?.name || "Seller"} • {car.city} •{" "}
                      {formatDate(car.createdAt)}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <strong>{formatINR(car.price)}</strong>
                    <div style={{ fontSize: "12px", fontWeight: 700 }}>
                      {car.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Users</h2>
              <p>Latest registered accounts</p>
            </div>
          </div>
          {loading ? (
            <p>Loading recent users...</p>
          ) : (data?.recentUsers || []).length === 0 ? (
            <p>No registered users yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {data.recentUsers.map((u) => (
                <div
                  key={u._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "10px",
                    borderRadius: "10px",
                    background: "#faf9f6",
                  }}
                >
                  <div>
                    <strong>{u.name}</strong>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {u.email} • {formatDate(u.createdAt)}
                    </div>
                  </div>
                  <span style={{ fontSize: "12px", fontWeight: 700 }}>
                    {u.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
