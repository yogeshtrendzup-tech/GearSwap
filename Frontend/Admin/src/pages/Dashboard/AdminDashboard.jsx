import React from "react";
import {
  Users,
  CarFront,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Eye,
  MoreHorizontal,
  MapPin,
  CalendarDays,
  IndianRupee,
  Activity,
} from "lucide-react";

import "./AdminDashboard.css";

const AdminDashboard = () => {

  // Demo Statistics
  const stats = [
    {
      title: "Total Users",
      value: "2,450",
      change: "+12.5%",
      positive: true,
      icon: Users,
      description: "Compared to last month",
    },
    {
      title: "Total Cars",
      value: "1,280",
      change: "+8.2%",
      positive: true,
      icon: CarFront,
      description: "Compared to last month",
    },
    {
      title: "Active Listings",
      value: "856",
      change: "+15.3%",
      positive: true,
      icon: CheckCircle,
      description: "Compared to last month",
    },
    {
      title: "Pending Approvals",
      value: "124",
      change: "-4.5%",
      positive: false,
      icon: Clock,
      description: "Compared to last month",
    },
  ];

  // Demo Car Listings
  const recentCars = [
    {
      id: 1,
      name: "Hyundai Creta SX",
      image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=200",
      seller: "Rahul Sharma",
      price: "₹12,50,000",
      location: "New Delhi",
      date: "23 Nov 2026",
      status: "Approved",
    },
    {
      id: 2,
      name: "Tata Nexon XZ+",
      image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200",
      seller: "Amit Verma",
      price: "₹9,20,000",
      location: "Gurgaon",
      date: "22 Nov 2026",
      status: "Pending",
    },
    {
      id: 3,
      name: "Maruti Suzuki Swift",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=200",
      seller: "Priya Singh",
      price: "₹6,50,000",
      location: "Noida",
      date: "21 Nov 2026",
      status: "Approved",
    },
    {
      id: 4,
      name: "Honda City ZX",
      image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200",
      seller: "Vikas Kumar",
      price: "₹11,80,000",
      location: "Jaipur",
      date: "20 Nov 2026",
      status: "Pending",
    },
  ];

  // Demo Recent Users
  const recentUsers = [
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      date: "23 Nov 2026",
      status: "Active",
      avatar: "RS",
    },
    {
      id: 2,
      name: "Priya Singh",
      email: "priya@gmail.com",
      date: "22 Nov 2026",
      status: "Active",
      avatar: "PS",
    },
    {
      id: 3,
      name: "Amit Verma",
      email: "amit@gmail.com",
      date: "21 Nov 2026",
      status: "Active",
      avatar: "AV",
    },
    {
      id: 4,
      name: "Vikas Kumar",
      email: "vikas@gmail.com",
      date: "20 Nov 2026",
      status: "Inactive",
      avatar: "VK",
    },
  ];

  // Monthly Activity Demo Data
  const monthlyData = [
    { month: "Jan", listings: 35, users: 20 },
    { month: "Feb", listings: 50, users: 35 },
    { month: "Mar", listings: 42, users: 30 },
    { month: "Apr", listings: 65, users: 45 },
    { month: "May", listings: 55, users: 38 },
    { month: "Jun", listings: 78, users: 55 },
    { month: "Jul", listings: 62, users: 43 },
    { month: "Aug", listings: 85, users: 65 },
    { month: "Sep", listings: 72, users: 52 },
    { month: "Oct", listings: 95, users: 72 },
    { month: "Nov", listings: 88, users: 62 },
    { month: "Dec", listings: 100, users: 80 },
  ];

  const maxValue = 100;

  return (
    <div className="admin-dashboard">

      {/* Dashboard Heading */}
      <div className="admin-dashboard-heading">
        <div>
          <span className="admin-breadcrumb">Admin / Dashboard</span>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's what's happening with GearSwap today.</p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={18} />
          <span>November 23, 2026</span>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="admin-stats-grid">

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={index}>

              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <Icon size={22} />
                </div>

                <button className="admin-stat-menu">
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <h3>{stat.title}</h3>

              <div className="admin-stat-value">
                <h2>{stat.value}</h2>
                <span className={stat.positive ? "stat-positive" : "stat-negative"}>
                  {stat.change}
                </span>
              </div>

              <p>{stat.description}</p>

            </div>
          );
        })}

      </div>

      {/* Charts Section */}
      <div className="admin-dashboard-charts">

        {/* Monthly Activity Chart */}
        <div className="admin-chart-card">

          <div className="admin-section-heading">
            <div>
              <h2>Marketplace Activity</h2>
              <p>Monthly listings and user registrations</p>
            </div>

            <select defaultValue="2026">
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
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
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            <div className="chart-content">

              <div className="chart-grid-lines">
                {[0, 1, 2, 3, 4].map((item) => (
                  <span key={item}></span>
                ))}
              </div>

              <div className="chart-bars">

                {monthlyData.map((item, index) => (
                  <div className="chart-month" key={index}>

                    <div className="chart-bar-group">

                      <div
                        className="chart-bar bar-yellow"
                        style={{
                          height: `${(item.listings / maxValue) * 100}%`,
                        }}
                        title={`${item.listings} Listings`}
                      ></div>

                      <div
                        className="chart-bar bar-black"
                        style={{
                          height: `${(item.users / maxValue) * 100}%`,
                        }}
                        title={`${item.users} Users`}
                      ></div>

                    </div>

                    <span>{item.month}</span>

                  </div>
                ))}

              </div>
            </div>

          </div>
        </div>

        {/* Marketplace Summary */}
        <div className="admin-summary-card">

          <div className="admin-section-heading">
            <div>
              <h2>Marketplace Summary</h2>
              <p>Current marketplace status</p>
            </div>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-yellow">
              <CarFront size={20} />
            </div>

            <div>
              <h4>Car Listings</h4>
              <p>Currently available</p>
            </div>

            <strong>856</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-green">
              <CheckCircle size={20} />
            </div>

            <div>
              <h4>Approved Cars</h4>
              <p>Successfully verified</p>
            </div>

            <strong>732</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-orange">
              <Clock size={20} />
            </div>

            <div>
              <h4>Pending Cars</h4>
              <p>Waiting for approval</p>
            </div>

            <strong>124</strong>
          </div>

          <div className="summary-item">
            <div className="summary-icon summary-icon-blue">
              <MessageSquareIcon />
            </div>

            <div>
              <h4>Total Enquiries</h4>
              <p>Received from buyers</p>
            </div>

            <strong>1,540</strong>
          </div>

          <div className="summary-footer">
            <Activity size={17} />
            Marketplace is running smoothly
          </div>

        </div>

      </div>

      {/* Recent Listings */}
      <div className="admin-table-card">

        <div className="admin-section-heading">
          <div>
            <h2>Recent Car Listings</h2>
            <p>Recently submitted cars on GearSwap</p>
          </div>

          <button className="admin-view-all">
            View All <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="admin-table-wrapper">

          <table className="admin-dashboard-table">

            <thead>
              <tr>
                <th>Car Details</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {recentCars.map((car) => (
                <tr key={car.id}>

                  <td>
                    <div className="dashboard-car-info">
                      <img src={car.image} alt={car.name} />
                      <strong>{car.name}</strong>
                    </div>
                  </td>

                  <td>{car.seller}</td>

                  <td className="dashboard-car-price">
                    {car.price}
                  </td>

                  <td>
                    <span className="dashboard-location">
                      <MapPin size={14} />
                      {car.location}
                    </span>
                  </td>

                  <td>{car.date}</td>

                  <td>
                    <span className={`car-status ${car.status.toLowerCase()}`}>
                      {car.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="dashboard-action-btn"
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      </div>

      {/* Recent Users */}
      <div className="admin-table-card recent-users-card">

        <div className="admin-section-heading">
          <div>
            <h2>Recent Users</h2>
            <p>Latest registered users on GearSwap</p>
          </div>

          <button className="admin-view-all">
            View All <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="admin-table-wrapper">

          <table className="admin-dashboard-table">

            <thead>
              <tr>
                <th>User</th>
                <th>Email Address</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {recentUsers.map((user) => (
                <tr key={user.id}>

                  <td>
                    <div className="dashboard-user-info">
                      <div className="dashboard-user-avatar">
                        {user.avatar}
                      </div>

                      <strong>{user.name}</strong>
                    </div>
                  </td>

                  <td>{user.email}</td>

                  <td>{user.date}</td>

                  <td>
                    <span className={`user-status ${user.status.toLowerCase()}`}>
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <button className="dashboard-action-btn">
                      <Eye size={18} />
                    </button>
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

// Small icon component
const MessageSquareIcon = () => (
  <Activity size={20} />
);

export default AdminDashboard;