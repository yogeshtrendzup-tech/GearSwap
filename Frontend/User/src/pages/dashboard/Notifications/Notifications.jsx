import React, { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Clock,
  Info,
  AlertTriangle,
  MessageSquare,
  CarFront,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDashboard } from "../../../context/DashboardContext";
import { formatDateTime } from "../../../utils/formatters";
import ConfirmDialog from "../../../components/ConfirmDialog";
import "./Notifications.css";

const typeIcon = (type) => {
  switch (type) {
    case "enquiry":
      return MessageSquare;
    case "listing":
      return CarFront;
    case "warning":
      return AlertTriangle;
    default:
      return Info;
  }
};

const Notifications = () => {
  const {
    notifications,
    loading,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
  } = useDashboard();

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleMarkAllRead = async () => {
    if (unreadNotificationsCount === 0) return;
    try {
      await markAllNotificationsAsRead();
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to mark notifications as read."
      );
    }
  };

  const handleMarkRead = async (notif) => {
    if (notif.read) return;
    try {
      await markNotificationAsRead(notif._id);
      toast.info("Notification marked as read.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update notification."
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNotification(deleteTarget._id);
      toast.info("Notification deleted.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to delete notification."
      );
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="gs-notif-page">
      <div className="gs-page-head">
        <div>
          <h1>Notifications</h1>
          <p>
            Stay updated on buyer enquiries, listing approvals, and account
            alerts.
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            type="button"
            className="gs-dark-btn"
            onClick={handleMarkAllRead}
            disabled={unreadNotificationsCount === 0}
          >
            <CheckCheck size={16} />
            Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="gs-notif-list">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="gs-skeleton"
              style={{ height: "105px", borderRadius: "16px" }}
            />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="gs-empty-state">
          <Bell size={42} />
          <h3>No notifications</h3>
          <p>You're all caught up! New activity will appear here.</p>
        </div>
      ) : (
        <div className="gs-notif-list">
          {notifications.map((notif) => {
            const Icon = typeIcon(notif.type);
            return (
              <article
                key={notif._id}
                className={`gs-notif-card ${notif.read ? "read" : "unread"}`}
              >
                <div className="gs-notif-icon-wrap">
                  <Icon size={19} />
                </div>

                <div className="gs-notif-body">
                  <div className="gs-notif-top">
                    <div className="gs-notif-title-group">
                      {!notif.read && (
                        <span
                          className="gs-unread-pill"
                          aria-label="Unread notification"
                        >
                          Unread
                        </span>
                      )}
                      <h3>{notif.title}</h3>
                    </div>

                    <span className="gs-notif-time">
                      <Clock size={13} /> {formatDateTime(notif.createdAt)}
                    </span>
                  </div>

                  <p className="gs-notif-text">{notif.message}</p>

                  <div className="gs-notif-actions">
                    {!notif.read && (
                      <button
                        type="button"
                        className="gs-icon-action"
                        onClick={() => handleMarkRead(notif)}
                      >
                        <Check size={14} />
                        Mark as Read
                      </button>
                    )}

                    <button
                      type="button"
                      className="gs-icon-action gs-del-action"
                      onClick={() => setDeleteTarget(notif)}
                      aria-label="Delete notification"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Notification"
        message="Are you sure you want to delete this notification?"
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Notifications;
