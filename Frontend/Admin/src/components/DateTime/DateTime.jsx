import React, { useEffect, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import "./DateTime.css";

const formatDateIST = (date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

const formatTimeIST = (date) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })
    .format(date)
    .toUpperCase();

const DateTime = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="admin-datetime" aria-label="Current date and time in IST">
      <div className="admin-datetime-item admin-datetime-date">
        <Calendar size={14} className="admin-datetime-icon" />
        <span>{formatDateIST(now)}</span>
      </div>

      <span className="admin-datetime-divider" aria-hidden="true" />

      <div className="admin-datetime-item admin-datetime-time">
        <Clock size={14} className="admin-datetime-icon" />
        <span className="admin-datetime-clock">{formatTimeIST(now)}</span>
      </div>
    </div>
  );
};

export default DateTime;
