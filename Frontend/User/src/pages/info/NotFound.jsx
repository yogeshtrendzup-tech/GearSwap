import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CarFront } from "lucide-react";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const NotFound = () => {
  usePageMeta(
    "Page Not Found | GearSwap",
    "The page you are looking for could not be found on GearSwap."
  );

  return (
    <main className="gs-notfound">
      <div className="gs-notfound-code">404</div>
      <h1>Page Not Found</h1>
      <p>
        The page you requested does not exist or may have been moved. Let's get
        you back to GearSwap.
      </p>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <Link to="/" className="gs-info-btn">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Link to="/buy-cars" className="gs-info-btn">
          <CarFront size={16} /> Browse Cars
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
