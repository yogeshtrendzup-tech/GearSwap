import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  CarFront,
  Eye,
  Check,
  X,
  Trash2,
  MapPin,
  CalendarDays,
  Fuel,
} from "lucide-react";
import { adminRequest, formatINR, formatDate } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./ManageCars.css";

const FILTERS = ["All", "Pending Approval", "Active", "Rejected", "Sold"];

const ManageCars = () => {
  const toast = useAdminToast();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedCar, setSelectedCar] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCars = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort,
      });
      if (search.trim()) params.set("search", search.trim());
      if (activeFilter !== "All") params.set("status", activeFilter);

      const res = await adminRequest(`/admin/cars?${params.toString()}`);
      setCars(res.cars || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (err) {
      toast?.error(err.message || "Failed to load cars.");
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, activeFilter]);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const handleStatusUpdate = async (carId, status, reason = "") => {
    try {
      await adminRequest(`/admin/cars/${carId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, rejectionReason: reason }),
      });
      toast?.success(`Car listing marked as ${status}.`);
      setRejectTarget(null);
      setRejectionReason("");
      fetchCars();
    } catch (err) {
      toast?.error(err.message || "Failed to update car status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminRequest(`/admin/cars/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast?.success("Car listing deleted.");
      setDeleteTarget(null);
      fetchCars();
    } catch (err) {
      toast?.error(err.message || "Failed to delete listing.");
    }
  };

  return (
    <div className="manage-cars-page">
      <div className="manage-cars-header">
        <div>
          <span className="manage-subtitle">INVENTORY CONTROL</span>
          <h1>Manage Cars</h1>
          <p>Review, approve, reject, and manage marketplace car listings.</p>
        </div>
      </div>

      {/* Controls */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "16px",
          alignItems: "center",
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: "240px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#fff",
            padding: "10px 14px",
            borderRadius: "10px",
            border: "1px solid rgba(8,9,11,0.12)",
          }}
        >
          <Search size={17} />
          <input
            type="text"
            placeholder="Search by brand, model, city, or RC..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ border: "none", outline: "none", width: "100%" }}
          />
        </div>

        <CustomSelect
          compact
          value={sort}
          onChange={setSort}
          ariaLabel="Sort cars"
          options={[
            { value: "newest", label: "Newest First" },
            { value: "oldest", label: "Oldest First" },
            { value: "price-asc", label: "Price: Low to High" },
            { value: "price-desc", label: "Price: High to Low" },
          ]}
        />
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setActiveFilter(f);
              setPage(1);
            }}
            style={{
              padding: "8px 14px",
              borderRadius: "999px",
              border: "1px solid rgba(8,9,11,0.12)",
              background: activeFilter === f ? "#08090b" : "#fff",
              color: activeFilter === f ? "#ffc900" : "#08090b",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Cars Grid */}
      {loading ? (
        <p>Loading car listings...</p>
      ) : cars.length === 0 ? (
        <div
          style={{
            background: "#fff",
            padding: "40px",
            borderRadius: "16px",
            textAlign: "center",
          }}
        >
          <CarFront size={36} />
          <h3>No cars found</h3>
          <p>No listings match your current filters.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "18px",
          }}
        >
          {cars.map((car) => (
            <div
              key={car._id}
              style={{
                background: "#fff",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 6px 18px rgba(8,9,11,0.06)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <img
                src={
                  car.images?.[0] ||
                  "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=600"
                }
                alt={car.name}
                style={{ width: "100%", height: "180px", objectFit: "contain" , objectPosition : "center" }}
              />
              <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ margin: 0 }}>{car.name}</h3>
                  <span style={{ fontSize: "12px", fontWeight: 700 }}>{car.status}</span>
                </div>
                <strong style={{ fontSize: "18px" }}>{formatINR(car.price)}</strong>
                <div style={{ fontSize: "12.5px", color: "#555", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <span><MapPin size={12} /> {car.city}</span>
                  <span><Fuel size={12} /> {car.fuel}</span>
                  <span><CalendarDays size={12} /> {formatDate(car.createdAt)}</span>
                </div>
                <div style={{ fontSize: "12.5px", color: "#444" }}>
                  Seller: <strong>{car.seller?.name || "Unknown"}</strong>
                  {car.category?.name && (
                    <> • Category: <strong>{car.category.name}</strong></>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px", marginTop: "auto", paddingTop: "10px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedCar(car)}
                    style={{ padding: "7px 10px", borderRadius: "8px", border: "1px solid #ddd", background: "#f5f3ef", cursor: "pointer" }}
                  >
                    <Eye size={14} /> View
                  </button>
                  {car.status !== "Active" && car.status !== "Sold" && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(car._id, "Active")}
                      style={{ padding: "7px 10px", borderRadius: "8px", border: "none", background: "#16a34a", color: "#fff", cursor: "pointer" }}
                    >
                      <Check size={14} /> Approve
                    </button>
                  )}
                  {car.status !== "Rejected" && car.status !== "Sold" && (
                    <button
                      type="button"
                      onClick={() => setRejectTarget(car)}
                      style={{ padding: "7px 10px", borderRadius: "8px", border: "none", background: "#ffc900", color: "#08090b", cursor: "pointer" }}
                    >
                      <X size={14} /> Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(car)}
                    style={{ marginLeft: "auto", padding: "7px 10px", borderRadius: "8px", border: "none", background: "#dc2626", color: "#fff", cursor: "pointer" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "20px" }}>
          <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}

      {/* View Modal */}
      {selectedCar && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "560px", width: "100%", padding: "24px", position: "relative" }}>
            <button type="button" onClick={() => setSelectedCar(null)} style={{ position: "absolute", top: "14px", right: "14px", border: "none", background: "#f5f3ef", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={16} /></button>
            <h2>{selectedCar.name} ({selectedCar.year})</h2>
            <p><strong>Price:</strong> {formatINR(selectedCar.price)}</p>
            <p><strong>Specs:</strong> {selectedCar.km} km • {selectedCar.fuel} • {selectedCar.transmission} • {selectedCar.ownership}</p>
            {selectedCar.category?.name && (
              <p><strong>Category:</strong> {selectedCar.category.name}</p>
            )}
            <p><strong>Location:</strong> {selectedCar.city} ({selectedCar.registrationLocation})</p>
            <p><strong>Seller:</strong> {selectedCar.seller?.name} ({selectedCar.seller?.email})</p>
            <p><strong>Status:</strong> {selectedCar.status}</p>
            {selectedCar.rejectionReason && <p style={{ color: "#dc2626" }}><strong>Rejection Reason:</strong> {selectedCar.rejectionReason}</p>}
            <p>{selectedCar.description}</p>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "420px", width: "100%", padding: "24px" }}>
            <h3>Reject "{rejectTarget.name}"</h3>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason for the seller..."
              style={{ width: "100%", boxSizing: "border-box", padding: "10px", marginBottom: "14px" }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" onClick={() => { setRejectTarget(null); setRejectionReason(""); }}>Cancel</button>
              <button type="button" onClick={() => handleStatusUpdate(rejectTarget._id, "Rejected", rejectionReason)} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px" }}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "400px", width: "100%", padding: "24px" }}>
            <h3>Delete Listing</h3>
            <p>Delete "{deleteTarget.name}" and its related enquiries/favourites?</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" onClick={handleDelete} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCars;
