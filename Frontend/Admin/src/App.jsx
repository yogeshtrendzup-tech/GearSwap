import React from "react";
import AdminRoutes from "./AdminRoutes";
import { AdminToastProvider } from "./context/AdminToastContext";

const App = () => {
  return (
    <AdminToastProvider>
      <AdminRoutes />
    </AdminToastProvider>
  );
};

export default App;
