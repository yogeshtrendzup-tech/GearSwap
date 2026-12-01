import React, { useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CarFront,
} from "lucide-react";

import "./ManageUsers.css";

const ManageUsers = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "+91 9876543210",
      image: "https://i.pravatar.cc/150?img=12",
      location: "New Delhi",
      joined: "12 Jan 2026",
      listings: 4,
      status: "Active",
      verified: true,
    },
    {
      id: 2,
      name: "Amit Verma",
      email: "amit@gmail.com",
      phone: "+91 9876543211",
      image: "https://i.pravatar.cc/150?img=13",
      location: "Gurgaon",
      joined: "18 Feb 2026",
      listings: 2,
      status: "Active",
      verified: true,
    },
    {
      id: 3,
      name: "Priya Singh",
      email: "priya@gmail.com",
      phone: "+91 9876543212",
      image: "https://i.pravatar.cc/150?img=44",
      location: "Noida",
      joined: "05 Mar 2026",
      listings: 3,
      status: "Blocked",
      verified: false,
    },
    {
      id: 4,
      name: "Vikas Kumar",
      email: "vikas@gmail.com",
      phone: "+91 9876543213",
      image: "https://i.pravatar.cc/150?img=14",
      location: "Jaipur",
      joined: "21 Apr 2026",
      listings: 1,
      status: "Active",
      verified: true,
    },
    {
      id: 5,
      name: "Mohit Gupta",
      email: "mohit@gmail.com",
      phone: "+91 9876543214",
      image: "https://i.pravatar.cc/150?img=15",
      location: "Mumbai",
      joined: "10 May 2026",
      listings: 0,
      status: "Active",
      verified: false,
    },
    {
      id: 6,
      name: "Aman Singh",
      email: "aman@gmail.com",
      phone: "+91 9876543215",
      image: "https://i.pravatar.cc/150?img=16",
      location: "Chandigarh",
      joined: "15 Jun 2026",
      listings: 5,
      status: "Blocked",
      verified: true,
    },
  ]);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  // Statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.status === "Blocked"
  ).length;

  const verifiedUsers = users.filter(
    (user) => user.verified
  ).length;

  // Search and filter
  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue) ||
      user.phone.toLowerCase().includes(searchValue);

    const matchesFilter =
      activeFilter === "All" ||
      user.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Block / Unblock user
  const handleToggleStatus = (id) => {
    const user = users.find((item) => item.id === id);

    const newStatus =
      user.status === "Active" ? "Blocked" : "Active";

    const confirmAction = window.confirm(
      `Are you sure you want to ${newStatus === "Blocked" ? "block" : "unblock"} this user?`
    );

    if (!confirmAction) return;

    setUsers((prevUsers) =>
      prevUsers.map((item) =>
        item.id === id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedUser(null);
  };

  // Delete user
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    setUsers((prevUsers) =>
      prevUsers.filter((user) => user.id !== id)
    );

    setSelectedUser(null);
  };

  const filters = ["All", "Active", "Blocked"];

  return (
    <div className="manage-users">

      {/* Page Heading */}
      <div className="users-page-heading">
        <div>
          <span className="users-breadcrumb">
            Admin / Manage Users
          </span>

          <h1>Manage Users</h1>

          <p>
            Manage registered users and monitor their accounts.
          </p>
        </div>

        <div className="users-total-badge">
          <Users size={19} />
          <span>{totalUsers} Total Users</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="users-stats">

        <div className="users-stat-card">
          <div className="users-stat-icon users-total-icon">
            <Users size={23} />
          </div>

          <div>
            <p>Total Users</p>
            <h2>{totalUsers}</h2>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-active-icon">
            <UserCheck size={23} />
          </div>

          <div>
            <p>Active Users</p>
            <h2>{activeUsers}</h2>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-blocked-icon">
            <UserX size={23} />
          </div>

          <div>
            <p>Blocked Users</p>
            <h2>{blockedUsers}</h2>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-verified-icon">
            <ShieldCheck size={23} />
          </div>

          <div>
            <p>Verified Users</p>
            <h2>{verifiedUsers}</h2>
          </div>
        </div>

      </div>

      {/* Users Table */}
      <div className="users-table-card">

        {/* Toolbar */}
        <div className="users-table-toolbar">

          <div>
            <h2>All Registered Users</h2>
            <p>View and manage GearSwap members.</p>
          </div>

          <div className="users-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        {/* Filters */}
        <div className="users-filter-tabs">

          {filters.map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter ? "active" : ""
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}

        </div>

        {/* Table */}
        <div className="users-table-wrapper">

          <table className="users-table">

            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Listings</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Verification</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>

                    {/* User */}
                    <td>
                      <div className="users-user-cell">

                        <img
                          src={user.image}
                          alt={user.name}
                        />

                        <div>
                          <h4>{user.name}</h4>
                          <p>{user.email}</p>
                        </div>

                      </div>
                    </td>

                    {/* Phone */}
                    <td>{user.phone}</td>

                    {/* Location */}
                    <td>
                      <div className="users-location-cell">
                        <MapPin size={14} />
                        {user.location}
                      </div>
                    </td>

                    {/* Listings */}
                    <td>
                      <span className="users-listing-count">
                        <CarFront size={15} />
                        {user.listings}
                      </span>
                    </td>

                    {/* Joined */}
                    <td>{user.joined}</td>

                    {/* Status */}
                    <td>
                      <span
                        className={`users-status ${user.status.toLowerCase()}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    {/* Verification */}
                    <td>
                      {user.verified ? (
                        <span className="users-verified">
                          <CheckCircle size={15} />
                          Verified
                        </span>
                      ) : (
                        <span className="users-unverified">
                          Not Verified
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="users-action-buttons">

                        <button
                          className="users-view-btn"
                          title="View Details"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className={
                            user.status === "Active"
                              ? "users-block-btn"
                              : "users-unblock-btn"
                          }
                          title={
                            user.status === "Active"
                              ? "Block User"
                              : "Unblock User"
                          }
                          onClick={() =>
                            handleToggleStatus(user.id)
                          }
                        >
                          {user.status === "Active" ? (
                            <Ban size={16} />
                          ) : (
                            <CheckCircle size={16} />
                          )}
                        </button>

                        <button
                          className="users-delete-btn"
                          title="Delete User"
                          onClick={() => handleDelete(user.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="users-empty-state">
                      <Users size={40} />
                      <h3>No Users Found</h3>
                      <p>
                        No users match your search or selected filter.
                      </p>

                      <button
                        onClick={() => {
                          setSearch("");
                          setActiveFilter("All");
                        }}
                      >
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* Footer */}
        <div className="users-table-footer">
          Showing <strong>{filteredUsers.length}</strong> of{" "}
          <strong>{totalUsers}</strong> users
        </div>

      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="users-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="users-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="users-modal-header">
              <div>
                <h2>User Details</h2>
                <p>Complete user information</p>
              </div>

              <button onClick={() => setSelectedUser(null)}>
                <X size={21} />
              </button>
            </div>

            {/* Profile */}
            <div className="users-modal-profile">

              <img
                src={selectedUser.image}
                alt={selectedUser.name}
              />

              <div>
                <h3>{selectedUser.name}</h3>
                <span
                  className={`users-status ${selectedUser.status.toLowerCase()}`}
                >
                  {selectedUser.status}
                </span>
              </div>

            </div>

            {/* Details */}
            <div className="users-modal-info">

              <div>
                <Mail size={17} />
                <section>
                  <span>Email Address</span>
                  <strong>{selectedUser.email}</strong>
                </section>
              </div>

              <div>
                <Phone size={17} />
                <section>
                  <span>Phone Number</span>
                  <strong>{selectedUser.phone}</strong>
                </section>
              </div>

              <div>
                <MapPin size={17} />
                <section>
                  <span>Location</span>
                  <strong>{selectedUser.location}</strong>
                </section>
              </div>

              <div>
                <CalendarDays size={17} />
                <section>
                  <span>Registration Date</span>
                  <strong>{selectedUser.joined}</strong>
                </section>
              </div>

              <div>
                <CarFront size={17} />
                <section>
                  <span>Total Listings</span>
                  <strong>{selectedUser.listings}</strong>
                </section>
              </div>

              <div>
                <ShieldCheck size={17} />
                <section>
                  <span>Verification</span>
                  <strong>
                    {selectedUser.verified
                      ? "Verified"
                      : "Not Verified"}
                  </strong>
                </section>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="users-modal-actions">

              <button
                className={
                  selectedUser.status === "Active"
                    ? "users-modal-block"
                    : "users-modal-unblock"
                }
                onClick={() =>
                  handleToggleStatus(selectedUser.id)
                }
              >
                {selectedUser.status === "Active" ? (
                  <>
                    <Ban size={17} />
                    Block User
                  </>
                ) : (
                  <>
                    <CheckCircle size={17} />
                    Unblock User
                  </>
                )}
              </button>

              <button
                className="users-modal-close"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ManageUsers;