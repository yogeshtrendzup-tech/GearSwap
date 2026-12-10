import React, { useState, useEffect, useCallback } from "react";
import {
  Package,
  CreditCard,
  History,
  Plus,
  Pencil,
  Power,
  Search,
  Eye,
  X,
  IndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { adminRequest } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./PackagesPayments.css";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN")}`;

const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const PackagesPayments = () => {
  const toast = useAdminToast();
  const [activeTab, setActiveTab] = useState("packages");

  // Packages
  const [packages, setPackages] = useState([]);
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgForm, setPkgForm] = useState({
    name: "",
    description: "",
    price: "",
    credits: "",
    validity: "Lifetime (No Expiry)",
  });

  // Payments
  const [purchases, setPurchases] = useState([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  // Credit History
  const [creditHistory, setCreditHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPackages = useCallback(async () => {
    const res = await adminRequest("/admin/packages");
    if (res?.success) setPackages(res.packages || []);
  }, []);

  const fetchPayments = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "15",
      status: statusFilter,
    });
    if (search.trim()) params.set("search", search.trim());
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    const res = await adminRequest(`/admin/payments?${params.toString()}`);
    if (res?.success) {
      setPurchases(res.purchases || []);
      setSummary(
        res.summary || {
          totalRevenue: 0,
          successCount: 0,
          pendingCount: 0,
          failedCount: 0,
        }
      );
      setTotalPages(res.pagination?.totalPages || 1);
    }
  }, [page, statusFilter, search, startDate, endDate]);

  const fetchCreditHistory = useCallback(async () => {
    const res = await adminRequest("/admin/credit-history?limit=40");
    if (res?.success) setCreditHistory(res.history || []);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([fetchPackages(), fetchPayments(), fetchCreditHistory()]);
    } catch (err) {
      toast?.error(err.message || "Failed to load packages and payments.");
    } finally {
      setLoading(false);
    }
  }, [fetchPackages, fetchPayments, fetchCreditHistory, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateModal = () => {
    setEditingPkg(null);
    setPkgForm({
      name: "",
      description: "",
      price: "",
      credits: "",
      validity: "Lifetime (No Expiry)",
    });
    setPkgModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingPkg(pkg);
    setPkgForm({
      name: pkg.name || "",
      description: pkg.description || "",
      price: String(pkg.price || ""),
      credits: String(pkg.credits || ""),
      validity: pkg.validity || "Lifetime (No Expiry)",
    });
    setPkgModalOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (!pkgForm.name.trim() || !pkgForm.price || !pkgForm.credits) {
      toast?.error("Name, price, and credits are required.");
      return;
    }

    try {
      if (editingPkg) {
        await adminRequest(`/admin/packages/${editingPkg._id}`, {
          method: "PUT",
          body: JSON.stringify({
            name: pkgForm.name.trim(),
            description: pkgForm.description.trim(),
            price: Number(pkgForm.price),
            credits: Number(pkgForm.credits),
            validity: pkgForm.validity.trim(),
          }),
        });
        toast?.success("Package updated successfully.");
      } else {
        await adminRequest("/admin/packages", {
          method: "POST",
          body: JSON.stringify({
            name: pkgForm.name.trim(),
            description: pkgForm.description.trim(),
            price: Number(pkgForm.price),
            credits: Number(pkgForm.credits),
            validity: pkgForm.validity.trim(),
          }),
        });
        toast?.success("Package created successfully.");
      }
      setPkgModalOpen(false);
      await fetchPackages();
    } catch (err) {
      toast?.error(err.message || "Failed to save package.");
    }
  };

  const handleTogglePackage = async (pkg) => {
    try {
      await adminRequest(`/admin/packages/${pkg._id}/status`, {
        method: "PATCH",
      });
      toast?.success(
        `Package ${pkg.isActive ? "deactivated" : "activated"}.`
      );
      await fetchPackages();
    } catch (err) {
      toast?.error(err.message || "Failed to update package status.");
    }
  };

  return (
    <div className="pp-page">
      <div className="pp-header">
        <div>
          <span className="pp-kicker">MONETIZATION & CREDITS</span>
          <h1>Listing Packages & Payments</h1>
          <p>
            Manage seller credit packs, inspect Razorpay transactions, and
            audit credit activity.
          </p>
        </div>

        <button
          type="button"
          className="pp-primary-btn"
          onClick={openCreateModal}
        >
          <Plus size={17} />
          Add Package
        </button>
      </div>

      {/* Summary Stats */}
      <div className="pp-stats-grid">
        <div className="pp-stat-card pp-stat-dark">
          <div className="pp-stat-icon pp-icon-yellow">
            <IndianRupee size={20} />
          </div>
          <div>
            <span>Total Successful Revenue</span>
            <h2>{formatINR(summary.totalRevenue)}</h2>
          </div>
        </div>

        <div className="pp-stat-card">
          <div className="pp-stat-icon pp-icon-green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Successful Payments</span>
            <h2>{summary.successCount}</h2>
          </div>
        </div>

        <div className="pp-stat-card">
          <div className="pp-stat-icon pp-icon-amber">
            <Clock size={20} />
          </div>
          <div>
            <span>Pending Payments</span>
            <h2>{summary.pendingCount}</h2>
          </div>
        </div>

        <div className="pp-stat-card">
          <div className="pp-stat-icon pp-icon-red">
            <AlertCircle size={20} />
          </div>
          <div>
            <span>Failed Payments</span>
            <h2>{summary.failedCount}</h2>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="pp-tabs">
        <button
          type="button"
          className={`pp-tab ${activeTab === "packages" ? "active" : ""}`}
          onClick={() => setActiveTab("packages")}
        >
          <Package size={16} />
          Listing Packages ({packages.length})
        </button>
        <button
          type="button"
          className={`pp-tab ${activeTab === "payments" ? "active" : ""}`}
          onClick={() => setActiveTab("payments")}
        >
          <CreditCard size={16} />
          Purchases & Payments
        </button>
        <button
          type="button"
          className={`pp-tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          <History size={16} />
          Credit Usage History
        </button>
      </div>

      {/* TAB 1: PACKAGES */}
      {activeTab === "packages" && (
        <div className="pp-card">
          {loading && packages.length === 0 ? (
            <p className="pp-empty">Loading packages...</p>
          ) : packages.length === 0 ? (
            <p className="pp-empty">No listing packages found.</p>
          ) : (
            <div className="pp-table-wrap">
              <table className="pp-table">
                <thead>
                  <tr>
                    <th>Package Name</th>
                    <th>Price</th>
                    <th>Credits</th>
                    <th>Validity</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => (
                    <tr key={pkg._id}>
                      <td>
                        <strong>{pkg.name}</strong>
                        <small className="pp-sub">{pkg.description}</small>
                      </td>
                      <td>
                        <strong>{formatINR(pkg.price)}</strong>
                      </td>
                      <td>{pkg.credits} Listings</td>
                      <td>{pkg.validity}</td>
                      <td>
                        <span
                          className={`pp-badge ${
                            pkg.isActive ? "pp-badge-active" : "pp-badge-muted"
                          }`}
                        >
                          {pkg.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="pp-actions">
                          <button
                            type="button"
                            className="pp-icon-btn"
                            onClick={() => openEditModal(pkg)}
                            title="Edit package"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="pp-icon-btn"
                            onClick={() => handleTogglePackage(pkg)}
                            title={pkg.isActive ? "Deactivate" : "Activate"}
                          >
                            <Power size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PAYMENTS */}
      {activeTab === "payments" && (
        <div className="pp-card">
          <div className="pp-filters">
            <div className="pp-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search user, order ID, or payment ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <CustomSelect
              compact
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              ariaLabel="Filter payment status"
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "SUCCESS", label: "Success" },
                { value: "PENDING", label: "Pending" },
                { value: "FAILED", label: "Failed" },
                { value: "REFUNDED", label: "Refunded" },
              ]}
            />

            <input
              type="date"
              className="pp-date-input"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              aria-label="Start date"
            />
            <input
              type="date"
              className="pp-date-input"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              aria-label="End date"
            />
          </div>

          {purchases.length === 0 ? (
            <p className="pp-empty">No matching payments found.</p>
          ) : (
            <>
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Package</th>
                      <th>Amount</th>
                      <th>Order / Payment ID</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <strong>{p.user?.name || "User"}</strong>
                          <small className="pp-sub">{p.user?.email}</small>
                        </td>
                        <td>{p.packageName || p.package?.name}</td>
                        <td>
                          <strong>{formatINR(p.amount)}</strong>
                        </td>
                        <td>
                          <div className="pp-mono">{p.razorpayOrderId}</div>
                          {p.razorpayPaymentId && (
                            <small className="pp-mono pp-sub">
                              {p.razorpayPaymentId}
                            </small>
                          )}
                        </td>
                        <td>
                          <span
                            className={`pp-badge pp-status-${p.paymentStatus?.toLowerCase()}`}
                          >
                            {p.paymentStatus}
                          </span>
                        </td>
                        <td>{formatDateTime(p.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="pp-icon-btn"
                            onClick={() => setSelectedPurchase(p)}
                            title="View payment details"
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="pp-pagination">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: CREDIT HISTORY */}
      {activeTab === "history" && (
        <div className="pp-card">
          {creditHistory.length === 0 ? (
            <p className="pp-empty">No credit usage records yet.</p>
          ) : (
            <div className="pp-table-wrap">
              <table className="pp-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Action</th>
                    <th>Credits</th>
                    <th>Description</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {creditHistory.map((h) => (
                    <tr key={h._id}>
                      <td>
                        <strong>{h.user?.name || "User"}</strong>
                        <small className="pp-sub">{h.user?.email}</small>
                      </td>
                      <td>
                        <span className="pp-badge pp-badge-muted">
                          {h.action}
                        </span>
                      </td>
                      <td>
                        <strong
                          className={
                            h.credits > 0 ? "pp-plus" : "pp-minus"
                          }
                        >
                          {h.credits > 0 ? `+${h.credits}` : h.credits}
                        </strong>
                      </td>
                      <td>{h.description}</td>
                      <td>{formatDateTime(h.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Package Create / Edit Modal */}
      {pkgModalOpen && (
        <div className="pp-modal-overlay" onClick={() => setPkgModalOpen(false)}>
          <div className="pp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pp-modal-head">
              <h3>{editingPkg ? "Edit Package" : "Add Listing Package"}</h3>
              <button type="button" onClick={() => setPkgModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSavePackage} className="pp-modal-form">
              <label>
                Package Name *
                <input
                  type="text"
                  value={pkgForm.name}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. GearSwap Seller Pack"
                  required
                />
              </label>

              <div className="pp-modal-row">
                <label>
                  Price (INR) *
                  <input
                    type="number"
                    min="1"
                    value={pkgForm.price}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, price: e.target.value }))
                    }
                    placeholder="5000"
                    required
                  />
                </label>
                <label>
                  Credits *
                  <input
                    type="number"
                    min="1"
                    value={pkgForm.credits}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, credits: e.target.value }))
                    }
                    placeholder="5"
                    required
                  />
                </label>
              </div>

              <label>
                Validity
                <input
                  type="text"
                  value={pkgForm.validity}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, validity: e.target.value }))
                  }
                  placeholder="Lifetime (No Expiry)"
                />
              </label>

              <label>
                Description
                <textarea
                  rows="3"
                  value={pkgForm.description}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Package details..."
                />
              </label>

              <div className="pp-modal-actions">
                <button
                  type="button"
                  className="pp-secondary-btn"
                  onClick={() => setPkgModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pp-primary-btn">
                  {editingPkg ? "Save Changes" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Details Modal */}
      {selectedPurchase && (
        <div
          className="pp-modal-overlay"
          onClick={() => setSelectedPurchase(null)}
        >
          <div className="pp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pp-modal-head">
              <h3>Payment Details</h3>
              <button
                type="button"
                onClick={() => setSelectedPurchase(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="pp-detail-list">
              <div>
                <span>User</span>
                <strong>
                  {selectedPurchase.user?.name} ({selectedPurchase.user?.email})
                </strong>
              </div>
              <div>
                <span>Package</span>
                <strong>{selectedPurchase.packageName}</strong>
              </div>
              <div>
                <span>Amount</span>
                <strong>{formatINR(selectedPurchase.amount)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{selectedPurchase.paymentStatus}</strong>
              </div>
              <div>
                <span>Razorpay Order ID</span>
                <strong className="pp-mono">
                  {selectedPurchase.razorpayOrderId}
                </strong>
              </div>
              <div>
                <span>Razorpay Payment ID</span>
                <strong className="pp-mono">
                  {selectedPurchase.razorpayPaymentId || "—"}
                </strong>
              </div>
              <div>
                <span>Signature Verified</span>
                <strong>
                  {selectedPurchase.razorpaySignatureVerified ? "Yes" : "No"}
                </strong>
              </div>
              <div>
                <span>Verified Via</span>
                <strong>{selectedPurchase.verifiedVia || "—"}</strong>
              </div>
              <div>
                <span>Credits Added</span>
                <strong>{selectedPurchase.creditsAdded || 0}</strong>
              </div>
              {selectedPurchase.failureReason && (
                <div>
                  <span>Failure Reason</span>
                  <strong>{selectedPurchase.failureReason}</strong>
                </div>
              )}
              <div>
                <span>Created At</span>
                <strong>{formatDateTime(selectedPurchase.createdAt)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackagesPayments;
