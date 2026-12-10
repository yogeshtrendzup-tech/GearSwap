import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Trash2,
  Eye,
  MapPin,
  Fuel,
  Gauge,
  X,
  CarFront,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDashboard } from "../../../context/DashboardContext";
import { formatINR, DEFAULT_CAR_IMAGE } from "../../../utils/formatters";
import ConfirmDialog from "../../../components/ConfirmDialog";
import "./MyFavorites.css";

const MyFavorites = () => {
  const { favourites, loading, removeFavourite } = useDashboard();
  const navigate = useNavigate();

  const [selectedCar, setSelectedCar] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    try {
      await removeFavourite(removeTarget._id);
      toast.info(`Removed "${removeTarget.name}" from favourites.`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to remove favourite."
      );
    } finally {
      setRemoveTarget(null);
    }
  };

  return (
    <div className="gs-fav-page">
      <div className="gs-page-head">
        <div>
          <h1>My Favourites</h1>
          <p>Cars you have saved to compare and revisit anytime.</p>
        </div>

        <div className="gs-fav-pill">
          <Heart size={17} fill="currentColor" />
          <span>{favourites.length} Saved</span>
        </div>
      </div>

      {loading ? (
        <div className="gs-fav-grid">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="gs-skeleton"
              style={{ height: "330px", borderRadius: "18px" }}
            />
          ))}
        </div>
      ) : favourites.length === 0 ? (
        <div className="gs-empty-state">
          <Heart size={42} />
          <h3>No favourite cars yet</h3>
          <p>
            Explore the GearSwap marketplace and tap the heart icon on cars you
            like.
          </p>
          <Link to="/buy-cars" className="gs-primary-btn">
            <CarFront size={17} />
            Browse Cars
          </Link>
        </div>
      ) : (
        <div className="gs-fav-grid">
          {favourites.map((car) => (
            <article key={car._id} className="gs-fav-card">
              <div className="gs-fav-media">
                <img
                  src={car.images?.[0] || DEFAULT_CAR_IMAGE}
                  alt={car.name}
                />
                <button
                  type="button"
                  className="gs-fav-remove-badge"
                  onClick={() => setRemoveTarget(car)}
                  title="Remove from favourites"
                  aria-label={`Remove ${car.name} from favourites`}
                >
                  <Heart size={16} fill="currentColor" />
                </button>
              </div>

              <div className="gs-fav-body">
                <div className="gs-fav-title-row">
                  <h3>{car.name}</h3>
                  <span className="gs-listing-year">{car.year}</span>
                </div>

                <p className="gs-fav-price">{formatINR(car.price)}</p>

                <div className="gs-fav-specs">
                  <span>
                    <MapPin size={14} /> {car.city}
                  </span>
                  <span>
                    <Fuel size={14} /> {car.fuel}
                  </span>
                  <span>
                    <Gauge size={14} />{" "}
                    {Number(car.km).toLocaleString("en-IN")} km
                  </span>
                </div>

                <div className="gs-fav-actions">
                  <button
                    type="button"
                    className="gs-dark-btn gs-fav-view-btn"
                    onClick={() => setSelectedCar(car)}
                  >
                    <Eye size={15} />
                    View Details
                  </button>

                  <button
                    type="button"
                    className="gs-icon-action gs-del-action"
                    onClick={() => setRemoveTarget(car)}
                    title="Remove from favourites"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* VIEW CAR DETAILS MODAL */}
      {selectedCar && (
        <div className="gs-modal-backdrop" role="dialog" aria-modal="true">
          <div className="gs-modal-card">
            <button
              type="button"
              className="gs-modal-close"
              onClick={() => setSelectedCar(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <img
              src={selectedCar.images?.[0] || DEFAULT_CAR_IMAGE}
              alt={selectedCar.name}
              className="gs-modal-hero-img"
            />

            <div className="gs-modal-content">
              <div className="gs-modal-header">
                <div>
                  <h2>
                    {selectedCar.name} ({selectedCar.year})
                  </h2>
                  <p className="gs-modal-price">
                    {formatINR(selectedCar.price)}
                  </p>
                </div>

                <button
                  type="button"
                  className="gs-primary-btn"
                  onClick={() => navigate(`/car/${selectedCar._id}`)}
                >
                  <ExternalLink size={15} />
                  Car Page
                </button>
              </div>

              <div className="gs-modal-specs-grid">
                <div>
                  <span>Fuel Type</span>
                  <strong>{selectedCar.fuel}</strong>
                </div>
                <div>
                  <span>Transmission</span>
                  <strong>{selectedCar.transmission}</strong>
                </div>
                <div>
                  <span>Kilometres</span>
                  <strong>
                    {Number(selectedCar.km).toLocaleString("en-IN")} km
                  </strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>{selectedCar.city}</strong>
                </div>
                <div>
                  <span>Seller</span>
                  <strong>{selectedCar.seller?.name || "Verified Seller"}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        title="Remove Favourite"
        message={`Remove "${removeTarget?.name}" from your saved favourites?`}
        confirmText="Remove"
        variant="warning"
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
};

export default MyFavorites;
