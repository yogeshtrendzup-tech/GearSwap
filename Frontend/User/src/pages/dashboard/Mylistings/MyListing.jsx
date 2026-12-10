import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  PlusCircle,
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Gauge,
  Fuel,
  CarFront,
  X,
  ArrowUpDown,
  Coins,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDashboard } from "../../../context/DashboardContext";
import {
  formatINR,
  formatDate,
  DEFAULT_CAR_IMAGE,
} from "../../../utils/formatters";
import ConfirmDialog from "../../../components/ConfirmDialog";
import CustomSelect from "../../../components/CustomSelect";
import "./MyListing.css";

const STATUS_FILTERS = [
  "All",
  "Active",
  "Pending Approval",
  "Rejected",
  "Sold",
];

const ITEMS_PER_PAGE = 6;

const getStatusBadgeClass = (status) => {
  switch (status) {
    case "Active":
      return "gs-badge-active";
    case "Pending Approval":
      return "gs-badge-pending";
    case "Rejected":
      return "gs-badge-rejected";
    case "Sold":
      return "gs-badge-sold";
    default:
      return "gs-badge-sold";
  }
};

const MyListing = () => {
  const {
    listings,
    loading,
    updateListing,
    deleteListing,
    markListingAsSold,
  } = useDashboard();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [viewCar, setViewCar] = useState(null);
  const [editCar, setEditCar] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const filteredListings = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = listings.filter((car) => {
      const matchesQuery =
        !query ||
        car.name?.toLowerCase().includes(query) ||
        car.brand?.toLowerCase().includes(query) ||
        car.model?.toLowerCase().includes(query) ||
        car.city?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || car.status === statusFilter;

      return matchesQuery && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [listings, searchTerm, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredListings.length / ITEMS_PER_PAGE)
  );
  const currentPage = Math.min(page, totalPages);
  const paginatedListings = filteredListings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteListing(deleteTarget._id);
      toast.success(`"${deleteTarget.name}" listing deleted.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete listing.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleMarkAsSold = async (car) => {
    try {
      await markListingAsSold(car._id);
      toast.success(`"${car.name}" marked as Sold!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editCar) return;
    try {
      setSavingEdit(true);
      await updateListing(editCar._id, {
        brand: editCar.brand,
        model: editCar.model,
        year: Number(editCar.year),
        price: Number(editCar.price),
        km: Number(editCar.km),
        city: editCar.city,
        description: editCar.description,
      });
      toast.success("Listing updated successfully!");
      setEditCar(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update listing.");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="gs-listings-page">
      <div className="gs-page-head">
        <div>
          <h1>My Listings</h1>
          <p>
            Manage your posted vehicles, update pricing, or mark cars as sold.
          </p>
        </div>

        <Link to="/user/sell-car" className="gs-primary-btn">
          <PlusCircle size={18} />
          Sell a Car
        </Link>
      </div>

      {/* TOOLBAR */}
      <div className="gs-listings-toolbar">
        <div className="gs-search-input">
          <Search size={17} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Search by car brand, model, or city..."
          />
        </div>

        <CustomSelect
          compact
          value={sortBy}
          onChange={setSortBy}
          ariaLabel="Sort listings"
          options={[
            { value: "newest", label: "Sort: Newest First" },
            { value: "price-asc", label: "Price: Low to High" },
            { value: "price-desc", label: "Price: High to Low" },
          ]}
        />
      </div>

      {/* STATUS FILTER TABS */}
      <div className="gs-filter-tabs">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === "All"
              ? listings.length
              : listings.filter((c) => c.status === status).length;
          return (
            <button
              key={status}
              type="button"
              className={`gs-filter-tab ${statusFilter === status ? "active" : ""}`}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* GRID */}
      {loading ? (
        <div className="gs-listings-grid">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="gs-skeleton"
              style={{ height: "350px", borderRadius: "18px" }}
            />
          ))}
        </div>
      ) : paginatedListings.length === 0 ? (
        <div className="gs-empty-state">
          <CarFront size={42} />
          <h3>No listings found</h3>
          <p>
            Try adjusting your search or filter, or post a new car to sell.
          </p>
          <Link to="/user/sell-car" className="gs-primary-btn">
            <PlusCircle size={17} />
            Sell a Car
          </Link>
        </div>
      ) : (
        <>
          <div className="gs-listings-grid">
            {paginatedListings.map((car) => (
              <article key={car._id} className="gs-listing-card">
                <div className="gs-listing-media">
                  <img
                    src={car.images?.[0] || DEFAULT_CAR_IMAGE}
                    alt={car.name}
                  />
                  <span
                    className={`gs-listing-status ${getStatusBadgeClass(car.status)}`}
                  >
                    {car.status}
                  </span>
                </div>

                <div className="gs-listing-body">
                  <div className="gs-listing-title-row">
                    <h3>{car.name}</h3>
                    <span className="gs-listing-year">{car.year}</span>
                  </div>

                  <p className="gs-listing-price">{formatINR(car.price)}</p>

                  <div className="gs-listing-specs">
                    <span>
                      <Gauge size={14} />{" "}
                      {Number(car.km).toLocaleString("en-IN")} km
                    </span>
                    <span>
                      <Fuel size={14} /> {car.fuel}
                    </span>
                    <span>
                      <MapPin size={14} /> {car.city}
                    </span>
                    <span>
                      <CalendarDays size={14} /> {formatDate(car.createdAt)}
                    </span>
                    {car.category?.name && (
                      <span>
                        <CarFront size={14} /> {car.category.name}
                      </span>
                    )}
                    {car.creditTypeUsed && car.creditTypeUsed !== "NONE" && (
                      <span>
                        <Coins size={14} />{" "}
                        {car.creditTypeUsed === "PAID"
                          ? "Paid Credit"
                          : "Free Credit"}
                        {car.status === "Rejected" && car.rejectionRefunded
                          ? " (Refunded)"
                          : ""}
                      </span>
                    )}
                  </div>

                  <div className="gs-listing-actions">
                    <button
                      type="button"
                      className="gs-icon-action"
                      onClick={() => setViewCar(car)}
                      title="View details"
                    >
                      <Eye size={15} /> View
                    </button>

                    <button
                      type="button"
                      className="gs-icon-action"
                      onClick={() => setEditCar({ ...car })}
                      title="Edit listing"
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    {car.status === "Active" && (
                      <button
                        type="button"
                        className="gs-icon-action gs-sold-action"
                        onClick={() => handleMarkAsSold(car)}
                        title="Mark as sold"
                      >
                        <CheckCircle2 size={15} /> Mark Sold
                      </button>
                    )}

                    <button
                      type="button"
                      className="gs-icon-action gs-del-action"
                      onClick={() => setDeleteTarget(car)}
                      title="Delete listing"
                      aria-label={`Delete ${car.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="gs-pagination">
              <button
                type="button"
                className="gs-page-btn"
                disabled={currentPage === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx + 1}
                  type="button"
                  className={`gs-page-btn ${currentPage === idx + 1 ? "active" : ""}`}
                  onClick={() => setPage(idx + 1)}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                type="button"
                className="gs-page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* VIEW MODAL */}
      {viewCar && (
        <div className="gs-modal-backdrop" role="dialog" aria-modal="true">
          <div className="gs-modal-card">
            <button
              type="button"
              className="gs-modal-close"
              onClick={() => setViewCar(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <img
              src={viewCar.images?.[0] || DEFAULT_CAR_IMAGE}
              alt={viewCar.name}
              className="gs-modal-hero-img"
            />

            <div className="gs-modal-content">
              <div className="gs-modal-header">
                <div>
                  <h2>
                    {viewCar.name} ({viewCar.year})
                  </h2>
                  <p className="gs-modal-price">{formatINR(viewCar.price)}</p>
                </div>
                <span
                  className={`gs-listing-status ${getStatusBadgeClass(viewCar.status)}`}
                >
                  {viewCar.status}
                </span>
              </div>

              <div className="gs-modal-specs-grid">
                <div>
                  <span>Kilometres</span>
                  <strong>
                    {Number(viewCar.km).toLocaleString("en-IN")} km
                  </strong>
                </div>
                <div>
                  <span>Fuel Type</span>
                  <strong>{viewCar.fuel}</strong>
                </div>
                <div>
                  <span>Transmission</span>
                  <strong>{viewCar.transmission}</strong>
                </div>
                <div>
                  <span>Ownership</span>
                  <strong>{viewCar.ownership || "1st Owner"}</strong>
                </div>
                <div>
                  <span>City</span>
                  <strong>{viewCar.city}</strong>
                </div>
                <div>
                  <span>Posted On</span>
                  <strong>{formatDate(viewCar.createdAt)}</strong>
                </div>
                {viewCar.category?.name && (
                  <div>
                    <span>Category</span>
                    <strong>{viewCar.category.name}</strong>
                  </div>
                )}
              </div>

              {viewCar.description && (
                <p className="gs-modal-desc">{viewCar.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editCar && (
        <div className="gs-modal-backdrop" role="dialog" aria-modal="true">
          <div className="gs-modal-card gs-edit-modal">
            <button
              type="button"
              className="gs-modal-close"
              onClick={() => setEditCar(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="gs-modal-content">
              <h2>Edit Listing</h2>
              <form onSubmit={handleEditSubmit} className="gs-edit-form">
                <div className="gs-edit-grid">
                  <div className="gs-field">
                    <label>Brand</label>
                    <input
                      type="text"
                      value={editCar.brand}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, brand: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="gs-field">
                    <label>Model</label>
                    <input
                      type="text"
                      value={editCar.model}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, model: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="gs-field">
                    <label>Year</label>
                    <input
                      type="number"
                      value={editCar.year}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, year: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="gs-field">
                    <label>Price (INR)</label>
                    <input
                      type="number"
                      value={editCar.price}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, price: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="gs-field">
                    <label>Kilometres Driven</label>
                    <input
                      type="number"
                      value={editCar.km}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, km: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="gs-field">
                    <label>City</label>
                    <input
                      type="text"
                      value={editCar.city}
                      onChange={(e) =>
                        setEditCar((p) => ({ ...p, city: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="gs-field">
                  <label>Description</label>
                  <textarea
                    rows={3}
                    value={editCar.description || ""}
                    onChange={(e) =>
                      setEditCar((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </div>

                <div className="gs-form-actions">
                  <button
                    type="button"
                    className="gs-secondary-btn"
                    onClick={() => setEditCar(null)}
                    disabled={savingEdit}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="gs-primary-btn"
                    disabled={savingEdit}
                  >
                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete Listing"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default MyListing;
