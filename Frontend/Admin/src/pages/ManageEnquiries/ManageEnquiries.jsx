import React, { useState } from "react";
import {
  Search,
  MessageSquare,
  Mail,
  Phone,
  CarFront,
  CalendarDays,
  MapPin,
  Eye,
  Trash2,
  X,
  CheckCircle,
  Clock,
  CircleDot,
  Send,
} from "lucide-react";

import "./ManageEnquiries.css";

const ManageEnquiries = () => {
  const [enquiries, setEnquiries] = useState([
    {
      id: 1,
      buyer: "Rahul Sharma",
      buyerEmail: "rahul@gmail.com",
      buyerPhone: "+91 9876543210",
      seller: "Amit Verma",
      sellerEmail: "amit@gmail.com",
      car: "Hyundai Creta SX",
      carPrice: "₹12,50,000",
      carImage:
        "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=300",
      message:
        "Hello, I am interested in this car. Is it still available? I would also like to schedule a test drive.",
      date: "22 Nov 2026",
      location: "New Delhi",
      status: "New",
    },
    {
      id: 2,
      buyer: "Priya Singh",
      buyerEmail: "priya@gmail.com",
      buyerPhone: "+91 9876543211",
      seller: "Vikas Kumar",
      sellerEmail: "vikas@gmail.com",
      car: "Maruti Swift ZXi",
      carPrice: "₹6,50,000",
      carImage:
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300",
      message:
        "I want to know more about the vehicle's service history and insurance details.",
      date: "21 Nov 2026",
      location: "Noida",
      status: "Responded",
    },
    {
      id: 3,
      buyer: "Mohit Gupta",
      buyerEmail: "mohit@gmail.com",
      buyerPhone: "+91 9876543212",
      seller: "Rahul Verma",
      sellerEmail: "rahulv@gmail.com",
      car: "Honda City VX",
      carPrice: "₹8,75,000",
      carImage:
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=300",
      message:
        "Can you please share the final negotiable price?",
      date: "20 Nov 2026",
      location: "Gurgaon",
      status: "Closed",
    },
    {
      id: 4,
      buyer: "Aman Singh",
      buyerEmail: "aman@gmail.com",
      buyerPhone: "+91 9876543213",
      seller: "Rohit Sharma",
      sellerEmail: "rohit@gmail.com",
      car: "Tata Nexon XZ+",
      carPrice: "₹9,20,000",
      carImage:
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=300",
      message:
        "Is the car available for inspection this weekend?",
      date: "19 Nov 2026",
      location: "Jaipur",
      status: "New",
    },
    {
      id: 5,
      buyer: "Karan Mehta",
      buyerEmail: "karan@gmail.com",
      buyerPhone: "+91 9876543214",
      seller: "Amit Verma",
      sellerEmail: "amit@gmail.com",
      car: "Kia Seltos HTK",
      carPrice: "₹10,80,000",
      carImage:
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=300",
      message:
        "I am interested in purchasing this vehicle. Please contact me.",
      date: "18 Nov 2026",
      location: "Mumbai",
      status: "Responded",
    },
  ]);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // Statistics
  const totalEnquiries = enquiries.length;

  const newEnquiries = enquiries.filter(
    (item) => item.status === "New"
  ).length;

  const respondedEnquiries = enquiries.filter(
    (item) => item.status === "Responded"
  ).length;

  const closedEnquiries = enquiries.filter(
    (item) => item.status === "Closed"
  ).length;

  // Search and filter
  const filteredEnquiries = enquiries.filter((item) => {
    const value = search.toLowerCase();

    const matchesSearch =
      item.buyer.toLowerCase().includes(value) ||
      item.seller.toLowerCase().includes(value) ||
      item.car.toLowerCase().includes(value) ||
      item.buyerEmail.toLowerCase().includes(value);

    const matchesFilter =
      activeFilter === "All" || item.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Update status
  const handleStatusChange = (id, status) => {
    setEnquiries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelectedEnquiry((prev) =>
      prev && prev.id === id ? { ...prev, status } : prev
    );
  };

  // Delete enquiry
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this enquiry?"
    );

    if (!confirmDelete) return;

    setEnquiries((prev) =>
      prev.filter((item) => item.id !== id)
    );

    setSelectedEnquiry(null);
  };

  const filters = ["All", "New", "Responded", "Closed"];

  return (
    <div className="manage-enquiries">

      {/* Heading */}
      <div className="enquiries-heading">
        <div>
          <span className="enquiries-breadcrumb">
            Admin / Manage Enquiries
          </span>

          <h1>Manage Enquiries</h1>

          <p>
            Monitor buyer enquiries and manage communication.
          </p>
        </div>

        <div className="enquiries-total-badge">
          <MessageSquare size={19} />
          {totalEnquiries} Total Enquiries
        </div>
      </div>

      {/* Statistics */}
      <div className="enquiries-stats">

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon total">
            <MessageSquare size={22} />
          </div>

          <div>
            <p>Total Enquiries</p>
            <h2>{totalEnquiries}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon new">
            <CircleDot size={22} />
          </div>

          <div>
            <p>New Enquiries</p>
            <h2>{newEnquiries}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon responded">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Responded</p>
            <h2>{respondedEnquiries}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon closed">
            <Clock size={22} />
          </div>

          <div>
            <p>Closed</p>
            <h2>{closedEnquiries}</h2>
          </div>
        </div>

      </div>

      {/* Enquiries Table */}
      <div className="enquiries-table-card">

        <div className="enquiries-toolbar">
          <div>
            <h2>All Enquiries</h2>
            <p>View and manage customer enquiries.</p>
          </div>

          <div className="enquiries-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search buyer, seller or car..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="enquiries-filters">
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
        <div className="enquiries-table-wrapper">
          <table className="enquiries-table">

            <thead>
              <tr>
                <th>Buyer</th>
                <th>Car Details</th>
                <th>Seller</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((item) => (
                  <tr key={item.id}>

                    <td>
                      <div className="enquiry-buyer">
                        <div className="enquiry-avatar">
                          {item.buyer.charAt(0)}
                        </div>

                        <div>
                          <h4>{item.buyer}</h4>
                          <p>{item.buyerEmail}</p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="enquiry-car">
                        <img
                          src={item.carImage}
                          alt={item.car}
                        />

                        <div>
                          <h4>{item.car}</h4>
                          <p>{item.carPrice}</p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="enquiry-seller">
                        <h4>{item.seller}</h4>
                        <p>{item.sellerEmail}</p>
                      </div>
                    </td>

                    <td>{item.date}</td>

                    <td>
                      <span
                        className={`enquiry-status ${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="enquiry-actions">

                        <button
                          className="enquiry-view-btn"
                          title="View Details"
                          onClick={() =>
                            setSelectedEnquiry(item)
                          }
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="enquiry-delete-btn"
                          title="Delete"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="enquiries-empty">
                      <MessageSquare size={40} />
                      <h3>No Enquiries Found</h3>
                      <p>Try changing your search or filter.</p>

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

        <div className="enquiries-table-footer">
          Showing <strong>{filteredEnquiries.length}</strong> of{" "}
          <strong>{totalEnquiries}</strong> enquiries
        </div>

      </div>

      {/* Enquiry Details Modal */}
      {selectedEnquiry && (
        <div
          className="enquiry-modal-overlay"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="enquiry-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="enquiry-modal-header">
              <div>
                <h2>Enquiry Details</h2>
                <p>View complete enquiry information</p>
              </div>

              <button
                onClick={() => setSelectedEnquiry(null)}
              >
                <X size={21} />
              </button>
            </div>

            {/* Car */}
            <div className="enquiry-modal-car">
              <img
                src={selectedEnquiry.carImage}
                alt={selectedEnquiry.car}
              />

              <div>
                <h3>{selectedEnquiry.car}</h3>
                <strong>{selectedEnquiry.carPrice}</strong>
              </div>
            </div>

            {/* Buyer / Seller */}
            <div className="enquiry-modal-grid">

              <div>
                <span>Buyer</span>
                <strong>{selectedEnquiry.buyer}</strong>
              </div>

              <div>
                <span>Seller</span>
                <strong>{selectedEnquiry.seller}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedEnquiry.buyerEmail}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{selectedEnquiry.buyerPhone}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>{selectedEnquiry.location}</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{selectedEnquiry.date}</strong>
              </div>

            </div>

            {/* Message */}
            <div className="enquiry-message-box">
              <h4>Buyer's Message</h4>
              <p>{selectedEnquiry.message}</p>
            </div>

            {/* Status */}
            <div className="enquiry-status-control">
              <label>Update Enquiry Status</label>

              <select
                value={selectedEnquiry.status}
                onChange={(e) =>
                  handleStatusChange(
                    selectedEnquiry.id,
                    e.target.value
                  )
                }
              >
                <option value="New">New</option>
                <option value="Responded">Responded</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="enquiry-modal-footer">

              <button
                className="enquiry-modal-delete"
                onClick={() =>
                  handleDelete(selectedEnquiry.id)
                }
              >
                <Trash2 size={16} />
                Delete
              </button>

              <button
                className="enquiry-modal-close"
                onClick={() => setSelectedEnquiry(null)}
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

export default ManageEnquiries;