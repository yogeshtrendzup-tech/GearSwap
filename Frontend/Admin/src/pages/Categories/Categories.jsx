import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tags,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { adminRequest } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./Categories.css";

const Categories = () => {
  const toast = useAdminToast();
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({
    totalCategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    totalCarsAcrossCategories: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [carFilter, setCarFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name-asc");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active",
  });

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set("search", searchTerm.trim());
      if (filterStatus !== "All") params.set("status", filterStatus.toLowerCase());
      if (carFilter !== "all") params.set("carFilter", carFilter);
      if (sortBy) params.set("sort", sortBy);

      const res = await adminRequest(`/admin/categories?${params.toString()}`);
      setCategories(res.categories || []);
      if (res.summary) setSummary(res.summary);
    } catch (err) {
      toast?.error(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterStatus, carFilter, sortBy]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "", status: "active" });
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      description: cat.description || "",
      status: cat.status || "active",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast?.error("Category name is required.");
      return;
    }

    try {
      if (editingCategory) {
        await adminRequest(`/admin/categories/${editingCategory._id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast?.success("Category updated successfully!");
      } else {
        await adminRequest("/admin/categories", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast?.success("Category created successfully!");
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      toast?.error(err.message || "Failed to save category.");
    }
  };

  const handleToggleStatus = async (cat) => {
    const nextStatus = cat.status === "active" ? "inactive" : "active";
    try {
      await adminRequest(`/admin/categories/${cat._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast?.success(`Category marked as ${nextStatus}.`);
      fetchCategories();
    } catch (err) {
      toast?.error(err.message || "Failed to update category status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminRequest(`/admin/categories/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast?.success("Category deleted successfully.");
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      toast?.error(err.message || "Failed to delete category.");
      setDeleteTarget(null);
    }
  };

  return (
    <div className="categories-page">
      <div
        className="categories-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div>
          <span className="manage-subtitle">ORGANIZATION</span>
          <h1>Car Categories</h1>
          <p>Manage car categories, status, and live listing counts.</p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            borderRadius: "10px",
            border: "none",
            background: "#ffc900",
            color: "#08090b",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      {/* Category Statistics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "14px",
          marginBottom: "20px",
        }}
      >
        {[
          { label: "Total Categories", value: summary.totalCategories },
          { label: "Active Categories", value: summary.activeCategories },
          { label: "Inactive Categories", value: summary.inactiveCategories },
          {
            label: "Total Cars Across Categories",
            value: summary.totalCarsAcrossCategories,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "16px 18px",
              boxShadow: "0 4px 14px rgba(8,9,11,0.05)",
            }}
          >
            <div style={{ fontSize: "12.5px", color: "#666", marginBottom: "6px" }}>
              {stat.label}
            </div>
            <strong style={{ fontSize: "24px", color: "#08090b" }}>
              {stat.value}
            </strong>
          </div>
        ))}
      </div>

      {/* Filters & Sorting */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px",
          alignItems: "center",
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: "220px",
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
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: "none", outline: "none", width: "100%" }}
          />
        </div>

        <CustomSelect
          compact
          value={carFilter}
          onChange={setCarFilter}
          ariaLabel="Filter by cars"
          options={[
            { value: "all", label: "All Categories" },
            { value: "has-cars", label: "Has Cars" },
            { value: "no-cars", label: "Zero Cars" },
          ]}
        />

        <CustomSelect
          compact
          value={sortBy}
          onChange={setSortBy}
          ariaLabel="Sort categories"
          options={[
            { value: "name-asc", label: "Name A–Z" },
            { value: "name-desc", label: "Name Z–A" },
            { value: "most-cars", label: "Most Cars" },
            { value: "least-cars", label: "Least Cars" },
          ]}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          {["All", "Active", "Inactive"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              style={{
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(8,9,11,0.12)",
                background: filterStatus === st ? "#08090b" : "#fff",
                color: filterStatus === st ? "#ffc900" : "#08090b",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Category Table */}
      {loading ? (
        <p>Loading categories...</p>
      ) : categories.length === 0 ? (
        <div
          style={{
            background: "#fff",
            padding: "40px",
            borderRadius: "16px",
            textAlign: "center",
          }}
        >
          <Tags size={36} />
          <h3>No categories found</h3>
        </div>
      ) : (
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            boxShadow: "0 6px 18px rgba(8,9,11,0.06)",
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "760px",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#08090b",
                  color: "#f5f3ef",
                  textAlign: "left",
                  fontSize: "13px",
                }}
              >
                <th style={{ padding: "14px 16px" }}>Category Name</th>
                <th style={{ padding: "14px 16px" }}>Total Cars</th>
                <th style={{ padding: "14px 16px" }}>Active Cars</th>
                <th style={{ padding: "14px 16px" }}>Pending Cars</th>
                <th style={{ padding: "14px 16px" }}>Sold Cars</th>
                <th style={{ padding: "14px 16px" }}>Status</th>
                <th style={{ padding: "14px 16px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat._id}
                  style={{ borderBottom: "1px solid rgba(8,9,11,0.08)" }}
                >
                  <td style={{ padding: "14px 16px" }}>
                    <strong>{cat.name}</strong>
                    {cat.description && (
                      <div style={{ fontSize: "12px", color: "#666" }}>
                        {cat.description}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "14px 16px", fontWeight: 700 }}>
                    {cat.totalCars ?? 0}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#15803d", fontWeight: 600 }}>
                    {cat.activeCars ?? 0}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#b45309", fontWeight: 600 }}>
                    {cat.pendingCars ?? 0}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#374151", fontWeight: 600 }}>
                    {cat.soldCars ?? 0}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 700,
                        background:
                          cat.status === "active"
                            ? "rgba(22,163,74,0.12)"
                            : "rgba(8,9,11,0.08)",
                        color: cat.status === "active" ? "#15803d" : "#555",
                      }}
                    >
                      {cat.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "8px",
                          border: "1px solid #ddd",
                          background: "#f5f3ef",
                          cursor: "pointer",
                        }}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(cat)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "8px",
                          border: "none",
                          background: "#ffc900",
                          color: "#08090b",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {cat.status === "active" ? (
                          <>
                            <XCircle size={13} /> Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle size={13} /> Activate
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "8px",
                          border: "none",
                          background: "#dc2626",
                          color: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <form
            onSubmit={handleSave}
            style={{
              background: "#fff",
              borderRadius: "16px",
              maxWidth: "420px",
              width: "100%",
              padding: "24px",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                border: "none",
                background: "#f5f3ef",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>
            <h3>{editingCategory ? "Edit Category" : "Add Category"}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                type="text"
                placeholder="Category name (e.g. SUV)"
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                }}
                required
              />
              <textarea
                rows={3}
                placeholder="Description..."
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                }}
              />
              <CustomSelect
                value={formData.status}
                onChange={(val) =>
                  setFormData((p) => ({ ...p, status: val }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
              <button
                type="submit"
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#ffc900",
                  color: "#08090b",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {editingCategory ? "Save Changes" : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              maxWidth: "400px",
              width: "100%",
              padding: "24px",
            }}
          >
            <h3>Delete Category</h3>
            <p>Delete "{deleteTarget.name}"?</p>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button type="button" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "8px 14px",
                  borderRadius: "8px",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
