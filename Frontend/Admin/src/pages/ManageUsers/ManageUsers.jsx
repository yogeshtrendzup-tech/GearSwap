import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Users,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
} from "lucide-react";
import { adminRequest, formatDate, formatINR } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./ManageUsers.css";

const ManageUsers = () => {
  const toast = useAdminToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedUserDetails, setSelectedUserDetails] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort,
      });
      if (search.trim()) params.set("search", search.trim());
      if (activeFilter !== "All") params.set("status", activeFilter.toLowerCase());

      const res = await adminRequest(`/admin/users?${params.toString()}`);
      setUsers(res.users || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (err) {
      toast?.error(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, activeFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleViewDetails = async (userId) => {
    try {
      const res = await adminRequest(`/admin/users/${userId}`);
      setSelectedUserDetails(res);
    } catch (err) {
      toast?.error(err.message || "Failed to fetch user details.");
    }
  };

  const handleToggleBlock = async (user) => {
    const nextBlocked = !user.isBlocked;
    try {
      await adminRequest(`/admin/users/${user._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });
      toast?.success(`User ${nextBlocked ? "blocked" : "unblocked"} successfully.`);
      fetchUsers();
    } catch (err) {
      toast?.error(err.message || "Failed to update user status.");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    try {
      await adminRequest(`/admin/users/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast?.success("User deleted successfully.");
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast?.error(err.message || "Failed to delete user.");
    }
  };

  return (
    <div className="manage-users-page">
      <div className="manage-users-header">
        <div>
          <span className="manage-subtitle">USER DIRECTORY</span>
          <h1>Manage Users</h1>
          <p>View, block/unblock, and manage registered GearSwap members.</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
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
            placeholder="Search by name, email, or phone..."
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
          ariaLabel="Sort users"
          options={[
            { value: "newest", label: "Newest First" },
            { value: "oldest", label: "Oldest First" },
            { value: "name", label: "Name (A-Z)" },
          ]}
        />
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {["All", "Active", "Blocked"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setActiveFilter(f);
              setPage(1);
            }}
            style={{
              padding: "8px 16px",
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

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <div style={{ background: "#fff", padding: "40px", borderRadius: "16px", textAlign: "center" }}>
          <Users size={36} />
          <h3>No users found</h3>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "18px" }}>
          {users.map((u) => (
            <div
              key={u._id}
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "18px",
                boxShadow: "0 6px 18px rgba(8,9,11,0.06)",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <img
                  src={u.avatar || u.profileImage || "https://i.pravatar.cc/150?img=12"}
                  alt={u.name}
                  style={{ width: "52px", height: "52px", borderRadius: "50%", objectFit: "cover" }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0 }}>{u.name}</h3>
                  <small style={{ color: "#666" }}>{u.email}</small>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: 700,
                    background: u.isBlocked ? "rgba(220,38,38,0.12)" : "rgba(22,163,74,0.12)",
                    color: u.isBlocked ? "#dc2626" : "#15803d",
                  }}
                >
                  {u.isBlocked ? "Blocked" : "Active"}
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "#555", display: "flex", flexDirection: "column", gap: "4px" }}>
                <span><Phone size={12} /> {u.phone || "Not provided"}</span>
                <span><MapPin size={12} /> {u.city || "India"}</span>
                <span><CalendarDays size={12} /> Joined {formatDate(u.createdAt)} • {u.listingsCount || 0} listings</span>
              </div>

              <div style={{ display: "flex", gap: "8px", marginTop: "auto", paddingTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => handleViewDetails(u._id)}
                  style={{ padding: "7px 11px", borderRadius: "8px", border: "1px solid #ddd", background: "#f5f3ef", cursor: "pointer" }}
                >
                  <Eye size={14} /> View
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBlock(u)}
                  style={{
                    padding: "7px 11px",
                    borderRadius: "8px",
                    border: "none",
                    background: u.isBlocked ? "#16a34a" : "#ffc900",
                    color: u.isBlocked ? "#fff" : "#08090b",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {u.isBlocked ? <><CheckCircle size={14} /> Unblock</> : <><Ban size={14} /> Block</>}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(u)}
                  style={{ marginLeft: "auto", padding: "7px 10px", borderRadius: "8px", border: "none", background: "#dc2626", color: "#fff", cursor: "pointer" }}
                >
                  <Trash2 size={14} />
                </button>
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

      {/* Details Modal */}
      {selectedUserDetails && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "560px", width: "100%", maxHeight: "85vh", overflowY: "auto", padding: "24px", position: "relative" }}>
            <button type="button" onClick={() => setSelectedUserDetails(null)} style={{ position: "absolute", top: "14px", right: "14px", border: "none", background: "#f5f3ef", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={16} /></button>
            <h2>{selectedUserDetails.user?.name}</h2>
            <p><Mail size={14} /> {selectedUserDetails.user?.email} • <Phone size={14} /> {selectedUserDetails.user?.phone || "N/A"}</p>
            <p><MapPin size={14} /> {selectedUserDetails.user?.city || "N/A"} • Status: <strong>{selectedUserDetails.user?.isBlocked ? "Blocked" : "Active"}</strong></p>
            <h4>Car Listings ({selectedUserDetails.cars?.length || 0})</h4>
            {(selectedUserDetails.cars || []).map((c) => (
              <div key={c._id} style={{ padding: "8px", background: "#f5f3ef", borderRadius: "8px", marginBottom: "6px" }}>
                <strong>{c.name}</strong> ({c.year}) — {formatINR(c.price)} • {c.status}
              </div>
            ))}
            <h4>Enquiries ({selectedUserDetails.enquiries?.length || 0})</h4>
            {(selectedUserDetails.enquiries || []).map((e) => (
              <div key={e._id} style={{ padding: "8px", background: "#f5f3ef", borderRadius: "8px", marginBottom: "6px" }}>
                <strong>{e.car?.name || "Car"}</strong> — {e.status}: "{e.message}"
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "400px", width: "100%", padding: "24px" }}>
            <h3>Delete User</h3>
            <p>Delete "{deleteTarget.name}" and all their listings, enquiries, and favourites?</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" onClick={handleDeleteUser} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
