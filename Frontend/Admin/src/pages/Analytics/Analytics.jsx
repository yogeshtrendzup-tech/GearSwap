import React, { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Users,
  CarFront,
  IndianRupee,
  MessageSquare,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  BarChart3,
  PieChart,
} from "lucide-react";

import "./Analytics.css";

const revenueData = [
  { month: "Jan", revenue: 32000 },
  { month: "Feb", revenue: 45000 },
  { month: "Mar", revenue: 38000 },
  { month: "Apr", revenue: 58000 },
  { month: "May", revenue: 52000 },
  { month: "Jun", revenue: 72000 },
  { month: "Jul", revenue: 65000 },
  { month: "Aug", revenue: 85000 },
  { month: "Sep", revenue: 68000 },
  { month: "Oct", revenue: 95000 },
  { month: "Nov", revenue: 88000 },
  { month: "Dec", revenue: 110000 },
];

const userGrowthData = [
  { month: "Jan", users: 35 },
  { month: "Feb", users: 48 },
  { month: "Mar", users: 42 },
  { month: "Apr", users: 65 },
  { month: "May", users: 72 },
  { month: "Jun", users: 90 },
  { month: "Jul", users: 82 },
  { month: "Aug", users: 105 },
  { month: "Sep", users: 120 },
  { month: "Oct", users: 135 },
  { month: "Nov", users: 150 },
  { month: "Dec", users: 175 },
];

const categoryData = [
  { name: "SUV", cars: 125, percentage: 35 },
  { name: "Sedan", cars: 90, percentage: 25 },
  { name: "Hatchback", cars: 75, percentage: 21 },
  { name: "Luxury", cars: 45, percentage: 13 },
  { name: "Electric", cars: 22, percentage: 6 },
];

const enquiryData = [
  { name: "New", count: 85, percentage: 42 },
  { name: "Responded", count: 75, percentage: 37 },
  { name: "Closed", count: 43, percentage: 21 },
];

const Analytics = () => {
  const [dateRange, setDateRange] = useState("This Year");

  const maxRevenue = Math.max(
    ...revenueData.map((item) => item.revenue)
  );

  const maxUsers = Math.max(
    ...userGrowthData.map((item) => item.users)
  );

  const handleExport = () => {
    const csvRows = [
      ["Month", "Revenue", "New Users"],
      ...revenueData.map((item, index) => [
        item.month,
        item.revenue,
        userGrowthData[index].users,
      ]),
    ];

    const csvContent = csvRows
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "gearswap-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="analytics-page">

      {/* Header */}
      <div className="analytics-header">
        <div>
          <span className="analytics-subtitle">PERFORMANCE OVERVIEW</span>
          <h1>Analytics</h1>
          <p>Track your marketplace performance and business growth.</p>
        </div>

        <div className="analytics-header-actions">
          <div className="analytics-date-filter">
            <CalendarDays size={17} />

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option>This Year</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>Last 6 Months</option>
            </select>
          </div>

          <button
            className="analytics-export-btn"
            onClick={handleExport}
          >
            <Download size={17} />
            Export
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="analytics-stats">

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon revenue-icon">
              <IndianRupee size={22} />
            </div>

            <span className="analytics-growth positive">
              <TrendingUp size={14} />
              12.8%
            </span>
          </div>

          <p>Total Revenue</p>
          <h2>₹8,45,000</h2>
          <span className="analytics-stat-note">
            Compared to previous period
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon users-icon">
              <Users size={22} />
            </div>

            <span className="analytics-growth positive">
              <TrendingUp size={14} />
              18.5%
            </span>
          </div>

          <p>Total Users</p>
          <h2>2,450</h2>
          <span className="analytics-stat-note">
            Compared to previous period
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon cars-icon">
              <CarFront size={22} />
            </div>

            <span className="analytics-growth positive">
              <TrendingUp size={14} />
              8.2%
            </span>
          </div>

          <p>Total Car Listings</p>
          <h2>1,280</h2>
          <span className="analytics-stat-note">
            Compared to previous period
          </span>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <div className="analytics-stat-icon enquiries-icon">
              <MessageSquare size={22} />
            </div>

            <span className="analytics-growth negative">
              <TrendingDown size={14} />
              3.4%
            </span>
          </div>

          <p>Total Enquiries</p>
          <h2>203</h2>
          <span className="analytics-stat-note">
            Compared to previous period
          </span>
        </div>

      </div>

      {/* Revenue and User Growth */}
      <div className="analytics-main-grid">

        {/* Revenue Chart */}
        <div className="analytics-card revenue-chart-card">

          <div className="analytics-card-header">
            <div>
              <h2>Revenue Overview</h2>
              <p>Monthly revenue performance</p>
            </div>

            <div className="chart-header-icon">
              <BarChart3 size={20} />
            </div>
          </div>

          <div className="revenue-chart-summary">
            <h3>₹8,45,000</h3>

            <span className="chart-growth">
              <ArrowUpRight size={16} />
              12.8%
            </span>
          </div>

          <div className="revenue-chart">

            <div className="revenue-y-axis">
              <span>₹1.2L</span>
              <span>₹90K</span>
              <span>₹60K</span>
              <span>₹30K</span>
              <span>₹0</span>
            </div>

            <div className="revenue-chart-area">

              <div className="revenue-grid-lines">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="revenue-bars">
                {revenueData.map((item) => (
                  <div
                    className="revenue-bar-wrapper"
                    key={item.month}
                    title={`${item.month}: ₹${item.revenue.toLocaleString("en-IN")}`}
                  >
                    <div
                      className="revenue-bar"
                      style={{
                        height: `${(item.revenue / maxRevenue) * 100}%`,
                      }}
                    ></div>

                    <span>{item.month}</span>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>

        {/* User Growth */}
        <div className="analytics-card user-growth-card">

          <div className="analytics-card-header">
            <div>
              <h2>User Growth</h2>
              <p>New registrations per month</p>
            </div>

            <div className="chart-header-icon">
              <Users size={20} />
            </div>
          </div>

          <div className="user-growth-summary">
            <h3>1,124</h3>

            <span className="chart-growth">
              <ArrowUpRight size={16} />
              18.5%
            </span>
          </div>

          <div className="user-growth-chart">

            <div className="user-growth-bars">
              {userGrowthData.map((item) => (
                <div
                  className="user-growth-bar-wrapper"
                  key={item.month}
                  title={`${item.month}: ${item.users} users`}
                >
                  <div
                    className="user-growth-bar"
                    style={{
                      height: `${(item.users / maxUsers) * 100}%`,
                    }}
                  ></div>

                  <span>{item.month}</span>
                </div>
              ))}
            </div>

          </div>

          <div className="user-growth-footer">
            <div>
              <span className="growth-dot"></span>
              New registered users
            </div>

            <strong>+175 this month</strong>
          </div>

        </div>

      </div>

      {/* Bottom Analytics */}
      <div className="analytics-bottom-grid">

        {/* Categories */}
        <div className="analytics-card category-analytics-card">

          <div className="analytics-card-header">
            <div>
              <h2>Cars by Category</h2>
              <p>Distribution of listed vehicles</p>
            </div>

            <div className="chart-header-icon">
              <PieChart size={20} />
            </div>
          </div>

          <div className="category-analytics-total">
            <h3>357</h3>
            <span>Total Cars</span>
          </div>

          <div className="category-progress-list">

            {categoryData.map((category, index) => (
              <div className="category-progress-item" key={category.name}>

                <div className="category-progress-info">
                  <span>{category.name}</span>

                  <strong>
                    {category.cars}
                    <small> ({category.percentage}%)</small>
                  </strong>
                </div>

                <div className="category-progress-track">
                  <div
                    className={`category-progress-fill fill-${index + 1}`}
                    style={{
                      width: `${category.percentage}%`,
                    }}
                  ></div>
                </div>

              </div>
            ))}

          </div>

        </div>

        {/* Enquiries */}
        <div className="analytics-card enquiry-analytics-card">

          <div className="analytics-card-header">
            <div>
              <h2>Enquiry Overview</h2>
              <p>Current enquiry status distribution</p>
            </div>

            <div className="chart-header-icon">
              <MessageSquare size={20} />
            </div>
          </div>

          <div className="enquiry-total">
            <h3>203</h3>
            <span>Total Enquiries</span>
          </div>

          <div className="enquiry-status-list">

            {enquiryData.map((item, index) => (
              <div className="enquiry-status-item" key={item.name}>

                <div className="enquiry-status-info">
                  <div>
                    <span className={`enquiry-status-dot status-${index + 1}`}></span>
                    <span>{item.name}</span>
                  </div>

                  <strong>{item.count}</strong>
                </div>

                <div className="enquiry-progress-track">
                  <div
                    className={`enquiry-progress-fill status-fill-${index + 1}`}
                    style={{
                      width: `${item.percentage}%`,
                    }}
                  ></div>
                </div>

                <span className="enquiry-percentage">
                  {item.percentage}% of total enquiries
                </span>

              </div>
            ))}

          </div>

        </div>

      </div>

      {/* Top Categories Table */}
      <div className="analytics-card top-categories-card">

        <div className="analytics-card-header">
          <div>
            <h2>Top Performing Categories</h2>
            <p>Categories with the highest number of listings</p>
          </div>
        </div>

        <div className="analytics-table-wrapper">
          <table className="analytics-table">

            <thead>
              <tr>
                <th>Category</th>
                <th>Total Cars</th>
                <th>Share</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>
              {categoryData.map((category, index) => (
                <tr key={category.name}>

                  <td>
                    <div className="analytics-category-name">
                      <span className="analytics-rank">
                        0{index + 1}
                      </span>

                      <strong>{category.name}</strong>
                    </div>
                  </td>

                  <td>{category.cars}</td>

                  <td>{category.percentage}%</td>

                  <td>
                    <div className="analytics-performance">
                      <div>
                        <span
                          style={{
                            width: `${category.percentage}%`,
                          }}
                        ></span>
                      </div>

                      <strong>{category.percentage}%</strong>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
};

export default Analytics;