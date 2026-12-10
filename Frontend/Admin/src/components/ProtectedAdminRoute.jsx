import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { adminRequest } from "../utils/adminApi";

const ProtectedAdminRoute = ({ children }) => {
  const [status, setStatus] = useState("loading"); // loading | ok | unauth

  useEffect(() => {
    let active = true;
    adminRequest("/admin/profile")
      .then((res) => {
        if (active) setStatus(res.success ? "ok" : "unauth");
      })
      .catch(() => {
        if (active) setStatus("unauth");
      });
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f3ef",
          color: "#08090b",
          fontWeight: 600,
        }}
      >
        Verifying admin session...
      </div>
    );
  }

  if (status === "unauth") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;
