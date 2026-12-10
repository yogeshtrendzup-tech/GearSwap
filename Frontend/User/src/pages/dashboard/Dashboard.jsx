import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CarFront,
  CheckCircle2,
  Clock,
  MessageSquare,
  Heart,
  PlusCircle,
  MapPin,
  CalendarDays,
  ArrowRight,
  Bell,
  Pencil,
  RefreshCw,
} from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";
import { useAuth } from "../../context/AuthContext";
import {
  formatINR,
  formatDate,
  formatDateTime,
  DEFAULT_CAR_IMAGE,
} from "../../utils/formatters";
import "./Dashboard.css";

const statusClass = (status) => {
  switch (status) {
    case "Active":
    case "Responded":
      return "badge-success";
    case "Pending Approval":
    case "New":
      return "badge-warning";
    case "Rejected":
      return "badge-danger";
    case "Sold":
    case "Closed":
      return "badge-neutral";
    default:
      return "badge-neutral";
  }
};

const Dashboard = () => {
  const { user } = useAuth();
  const {
    stats,
    recentListings,
    recentEnquiries,
    recentNotifications,
    loading,
    error,
    refreshDashboard,
  } = useDashboard();
  const navigate = useNavigate();

  const summaryCards = [
    {
      label: "Total Listings",
      count: stats.totalListings,
      description: "All vehicles you have posted",
      icon: CarFront,
      accent: "yellow",
      to: "/user/listings",
    },
    {
      label: "Active Listings",
      count: stats.activeListings,
      description: "Currently live on marketplace",
      icon: CheckCircle2,
      accent: "white",
      to: "/user/listings",
    },
    {
      label: "Pending Listings",
      count: stats.pendingListings,
      description: "Awaiting admin verification",
      icon: Clock,
      accent: "white",
      to: "/user/listings",
    },
    {
      label: "Total Enquiries",
      count: stats.totalEnquiries,
      description: "Messages from buyers & sellers",
      icon: MessageSquare,
      accent: "white",
      to: "/user/enquiries",
    },
    {
      label: "Favourite Cars",
      count: stats.favouriteCars,
      description: "Saved vehicles in your shortlist",
      icon: Heart,
      accent: "yellow",
      to: "/user/favourites",
    },
  ];

  return (
    <div className="gs-overview">
      <div className="gs-page-head">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Track your car listings, buyer enquiries, and marketplace activity
            for {user?.name || "your account"}.
          </p>
        </div>

        <Link to="/user/sell-car" className="gs-primary-btn">
          <PlusCircle size={18} />
          Sell a Car
        </Link>
      </div>

      {error && (
        <div className="gs-error-banner">
          <span>{error}</span>
          <button
            type="button"
            className="gs-dark-btn"
            onClick={refreshDashboard}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* 5 SUMMARY CARDS */}
      <section className="gs-summary-grid" aria-label="Dashboard Summary">
        {loading
          ? Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="gs-skeleton"
                style={{ height: "136px", borderRadius: "16px" }}
              />
            ))
          : summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => navigate(card.to)}
                  className={`gs-summary-card ${card.accent}`}
                >
                  <div className="gs-summary-top">
                    <span className="gs-summary-icon">
                      <Icon size={21} />
                    </span>
                    <span className="gs-summary-count">
                      {String(card.count).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="gs-summary-body">
                    <h3>{card.label}</h3>
                    <p>{card.description}</p>
                  </div>
                </button>
              );
            })}
      </section>

      {/* RECENT LISTINGS */}
      <section className="gs-panel">
        <div className="gs-panel-head">
          <div>
            <h2>Recent Listings</h2>
            <p>Your latest vehicles posted on GearSwap</p>
          </div>
          <Link to="/user/listings" className="gs-panel-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="gs-recent-listings">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="gs-skeleton"
                style={{ height: "82px", borderRadius: "14px" }}
              />
            ))}
          </div>
        ) : recentListings.length === 0 ? (
          <div className="gs-empty-inline">
            No listings yet. Post your first car to get started.
          </div>
        ) : (
          <div className="gs-recent-listings">
            {recentListings.map((car) => (
              <div key={car._id} className="gs-recent-listing-row">
                <img
                  src={car.images?.[0] || DEFAULT_CAR_IMAGE}
                  alt={car.name}
                  className="gs-recent-car-img"
                />

                <div className="gs-recent-car-info">
                  <div className="gs-recent-car-title">
                    <h4>{car.name}</h4>
                    <span className={`gs-status-badge ${statusClass(car.status)}`}>
                      {car.status}
                    </span>
                  </div>
                  <div className="gs-recent-car-meta">
                    <span className="gs-price-text">{formatINR(car.price)}</span>
                    <span>
                      <MapPin size={13} /> {car.city}
                    </span>
                    <span>
                      <CalendarDays size={13} /> {formatDate(car.createdAt)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="gs-row-action-btn"
                  onClick={() => navigate("/user/listings")}
                >
                  <Pencil size={14} />
                  View / Edit
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* RECENT ENQUIRIES & NOTIFICATIONS */}
      <div className="gs-activity-split">
        <section className="gs-panel">
          <div className="gs-panel-head">
            <div>
              <h2>Recent Enquiries</h2>
              <p>Latest buyer and seller conversations</p>
            </div>
            <Link to="/user/enquiries" className="gs-panel-link">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="gs-skeleton" style={{ height: "140px" }} />
          ) : recentEnquiries.length === 0 ? (
            <div className="gs-empty-inline">No enquiries yet.</div>
          ) : (
            <div className="gs-recent-list">
              {recentEnquiries.map((enq) => {
                const isSeller = enq.seller?._id === user?.id;
                const counterpartName = isSeller
                  ? enq.buyer?.name || enq.buyerName
                  : enq.seller?.name || "Seller";
                const counterpartRole = isSeller ? "Buyer" : "Seller";

                return (
                  <div key={enq._id} className="gs-recent-item">
                    <div className="gs-recent-item-top">
                      <div>
                        <h4>{enq.car?.name || "Vehicle Enquiry"}</h4>
                        <p className="gs-subline">
                          {counterpartRole}: <strong>{counterpartName}</strong>
                        </p>
                      </div>
                      <span
                        className={`gs-status-badge ${statusClass(enq.status)}`}
                      >
                        {enq.status}
                      </span>
                    </div>
                    <div className="gs-recent-item-foot">
                      <span>
                        <CalendarDays size={13} /> {formatDate(enq.createdAt)}
                      </span>
                      <Link to="/user/enquiries" className="gs-inline-link">
                        Open
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="gs-panel">
          <div className="gs-panel-head">
            <div>
              <h2>Recent Notifications</h2>
              <p>Account and listing updates</p>
            </div>
            <Link to="/user/notifications" className="gs-panel-link">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="gs-skeleton" style={{ height: "140px" }} />
          ) : recentNotifications.length === 0 ? (
            <div className="gs-empty-inline">You are all caught up!</div>
          ) : (
            <div className="gs-recent-list">
              {recentNotifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`gs-recent-item ${notif.read ? "" : "unread"}`}
                >
                  <div className="gs-notif-row">
                    <span
                      className={`gs-read-dot ${notif.read ? "read" : "unread"}`}
                      title={notif.read ? "Read" : "Unread"}
                    />
                    <div className="gs-notif-content">
                      <p className="gs-notif-msg">{notif.message}</p>
                      <span className="gs-notif-date">
                        <Bell size={12} /> {formatDateTime(notif.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
