import React, { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tags,
  CheckCircle,
  XCircle,
  CarFront,
  FolderOpen,
} from "lucide-react";

import "./Categories.css";

const initialCategories = [
  {
    id: 1,
    name: "SUV",
    description: "Sport Utility Vehicles",
    cars: 24,
    status: "Active",
  },
  {
    id: 2,
    name: "Sedan",
    description: "Comfortable passenger cars",
    cars: 18,
    status: "Active",
  },
  {
    id: 3,
    name: "Hatchback",
    description: "Compact and affordable cars",
    cars: 32,
    status: "Active",
  },
  {
    id: 4,
    name: "Luxury",
    description: "Premium luxury vehicles",
    cars: 12,
    status: "Active",
  },
  {
    id: 5,
    name: "Electric",
    description: "Electric powered vehicles",
    cars: 8,
    status: "Inactive",
  },
  {
    id: 6,
    name: "Sports",
    description: "High-performance sports cars",
    cars: 6,
    status: "Active",
  },
];

const Categories = () => {
  const [categories, setCategories] = useState(initialCategories);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "Active",
  });

  // Statistics
  const totalCategories = categories.length;

  const activeCategories = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const inactiveCategories = categories.filter(
    (category) => category.status === "Inactive"
  ).length;

  const totalCars = categories.reduce(
    (total, category) => total + category.cars,
    0
  );

  // Search and filter
  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || category.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Open add modal
  const handleAddCategory = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
      status: "Active",
    });

    setShowModal(true);
  };

  // Open edit modal
  const handleEditCategory = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description: category.description,
      status: category.status,
    });

    setShowModal(true);
  };

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save category
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Please enter category name.");
      return;
    }

    const duplicateCategory = categories.find(
      (category) =>
        category.name.toLowerCase() === formData.name.trim().toLowerCase() &&
        category.id !== editingCategory?.id
    );

    if (duplicateCategory) {
      alert("This category already exists.");
      return;
    }

    if (editingCategory) {
      setCategories((prev) =>
        prev.map((category) =>
          category.id === editingCategory.id
            ? {
                ...category,
                name: formData.name.trim(),
                description: formData.description.trim(),
                status: formData.status,
              }
            : category
        )
      );
    } else {
      const newCategory = {
        id: Date.now(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        cars: 0,
        status: formData.status,
      };

      setCategories((prev) => [newCategory, ...prev]);
    }

    setShowModal(false);
  };

  // Toggle category status
  const handleToggleStatus = (id) => {
    setCategories((prev) =>
      prev.map((category) =>
        category.id === id
          ? {
              ...category,
              status:
                category.status === "Active" ? "Inactive" : "Active",
            }
          : category
      )
    );
  };

  // Delete category
  const handleDeleteCategory = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setCategories((prev) =>
      prev.filter((category) => category.id !== id)
    );
  };

  return (
    <div className="categories-page">

      {/* Page Header */}
      <div className="categories-header">
        <div>
          <span className="categories-subtitle">MANAGEMENT</span>
          <h1>Manage Categories</h1>
          <p>Organize and manage your vehicle categories.</p>
        </div>

        <button
          className="add-category-btn"
          onClick={handleAddCategory}
        >
          <Plus size={19} />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="category-stats">

        <div className="category-stat-card">
          <div className="category-stat-icon yellow">
            <Tags size={22} />
          </div>

          <div>
            <p>Total Categories</p>
            <h2>{totalCategories}</h2>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon green">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Active Categories</p>
            <h2>{activeCategories}</h2>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon red">
            <XCircle size={22} />
          </div>

          <div>
            <p>Inactive Categories</p>
            <h2>{inactiveCategories}</h2>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon blue">
            <CarFront size={22} />
          </div>

          <div>
            <p>Total Listed Cars</p>
            <h2>{totalCars}</h2>
          </div>
        </div>

      </div>

      {/* Category Content */}
      <div className="categories-content">

        <div className="categories-toolbar">
          <div>
            <h2>All Categories</h2>
            <p>Manage your vehicle category list</p>
          </div>

          <div className="categories-filters">

            <div className="category-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        {/* Table */}
        <div className="categories-table-wrapper">

          <table className="categories-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th>Listed Cars</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <tr key={category.id}>

                    <td>
                      <div className="category-name-cell">
                        <div className="category-table-icon">
                          <FolderOpen size={20} />
                        </div>

                        <span>{category.name}</span>
                      </div>
                    </td>

                    <td>
                      <span className="category-description">
                        {category.description || "No description"}
                      </span>
                    </td>

                    <td>
                      <span className="category-car-count">
                        <CarFront size={16} />
                        {category.cars} Cars
                      </span>
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          category.status === "Active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        <span className="status-dot"></span>
                        {category.status}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">

                        <button
                          className="category-edit-btn"
                          title="Edit Category"
                          onClick={() => handleEditCategory(category)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="category-delete-btn"
                          title="Delete Category"
                          onClick={() =>
                            handleDeleteCategory(category.id)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                        <button
                          className={`category-toggle-btn ${
                            category.status === "Active"
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() =>
                            handleToggleStatus(category.id)
                          }
                        >
                          {category.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="category-empty-state">
                      <FolderOpen size={35} />
                      <h3>No Categories Found</h3>
                      <p>Try changing your search or filter.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>

        <div className="categories-footer">
          Showing {filteredCategories.length} of {totalCategories} categories
        </div>

      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="category-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="category-modal-header">
              <div>
                <h2>
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p>
                  {editingCategory
                    ? "Update your category details."
                    : "Create a new vehicle category."}
                </p>
              </div>

              <button
                className="category-modal-close"
                onClick={() => setShowModal(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="category-form-group">
                <label>Category Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. SUV, Sedan, Hatchback"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="category-form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Enter category description..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                />
              </div>

              <div className="category-form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-btn"
                >
                  {editingCategory ? "Update Category" : "Create Category"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default Categories;