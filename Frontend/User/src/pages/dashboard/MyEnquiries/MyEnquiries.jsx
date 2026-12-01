import React, { useState } from "react";

import {
  Search,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  Phone,
  Mail,
  CalendarDays,
  CarFront,
  MapPin,
  X,
} from "lucide-react";

import "./MyEnquiries.css";

const initialEnquiries = [
  {
    id: 1,
    buyerName: "Amit Sharma",
    email: "amit@gmail.com",
    phone: "+91 9876543210",
    carName: "Hyundai Creta SX",
    carPrice: "₹12.50 Lakh",
    message:
      "Hello, I am interested in this car. Is the price negotiable? I would also like to schedule a test drive.",
    date: "20 Nov 2026",
    status: "New",
    location: "New Delhi",
    image:
      "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=500",
  },
  {
    id: 2,
    buyerName: "Rahul Mehta",
    email: "rahul@gmail.com",
    phone: "+91 9876543211",
    carName: "Maruti Suzuki Swift",
    carPrice: "₹6.10 Lakh",
    message:
      "I want to know more about the vehicle condition and service history.",
    date: "19 Nov 2026",
    status: "Responded",
    location: "Gurgaon",
    image:
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=500",
  },
  {
    id: 3,
    buyerName: "Priya Verma",
    email: "priya@gmail.com",
    phone: "+91 9876543212",
    carName: "Honda City ZX",
    carPrice: "₹9.75 Lakh",
    message:
      "Is this car still available? Please share the final price.",
    date: "18 Nov 2026",
    status: "Closed",
    location: "Noida",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500",
  },
  {
    id: 4,
    buyerName: "Ankit Singh",
    email: "ankit@gmail.com",
    phone: "+91 9876543213",
    carName: "Tata Nexon XZ+",
    carPrice: "₹10.20 Lakh",
    message:
      "Can I visit tomorrow to inspect the car?",
    date: "17 Nov 2026",
    status: "New",
    location: "Delhi",
    image:
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500",
  },
];

const MyEnquiries = () => {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // FILTER BUTTONS
  const filters = ["All", "New", "Responded", "Closed"];

  // UPDATE ENQUIRY STATUS
  const handleStatusChange = (id, status) => {
    setEnquiries((prev) =>
      prev.map((enquiry) =>
        enquiry.id === id
          ? { ...enquiry, status }
          : enquiry
      )
    );

    setSelectedEnquiry((prev) =>
      prev?.id === id ? { ...prev, status } : prev
    );
  };

  // DELETE ENQUIRY
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this enquiry?"
    );

    if (!confirmDelete) return;

    setEnquiries((prev) =>
      prev.filter((enquiry) => enquiry.id !== id)
    );

    setSelectedEnquiry(null);
  };

  // SEARCH AND FILTER
  const filteredEnquiries = enquiries.filter((enquiry) => {
    const matchesSearch =
      enquiry.buyerName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      enquiry.carName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesFilter =
      activeFilter === "All" ||
      enquiry.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // STATISTICS
  const stats = [
    {
      title: "Total Enquiries",
      value: enquiries.length,
      icon: MessageSquare,
      className: "enquiry-stat-yellow",
    },
    {
      title: "New Enquiries",
      value: enquiries.filter((e) => e.status === "New").length,
      icon: Clock,
      className: "enquiry-stat-white",
    },
    {
      title: "Responded",
      value: enquiries.filter((e) => e.status === "Responded").length,
      icon: CheckCircle,
      className: "enquiry-stat-white",
    },
    {
      title: "Closed",
      value: enquiries.filter((e) => e.status === "Closed").length,
      icon: XCircle,
      className: "enquiry-stat-yellow",
    },
  ];

  return (
    <div className="my-enquiries-page">

      {/* PAGE HEADER */}
      <div className="enquiries-header">
        <div>
          <h1>My Enquiries</h1>
          <p>
            Manage and track enquiries received from potential buyers.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="enquiry-stats">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              className={`enquiry-stat-card ${stat.className}`}
              key={index}
            >
              <div className="enquiry-stat-icon">
                <Icon size={23} />
              </div>

              <div>
                <h2>{stat.value}</h2>
                <p>{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* TOOLBAR */}
      <div className="enquiries-toolbar">

        <div className="enquiries-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search buyer or car name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="enquiry-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter ? "active-filter" : ""
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

      </div>

      {/* ENQUIRY LIST */}
      <div className="enquiries-list">

        {filteredEnquiries.length > 0 ? (
          filteredEnquiries.map((enquiry) => (
            <div className="enquiry-card" key={enquiry.id}>

              {/* CAR IMAGE */}
              <div className="enquiry-car-image">
                <img src={enquiry.image} alt={enquiry.carName} />
              </div>

              {/* ENQUIRY DETAILS */}
              <div className="enquiry-main-info">

                <div className="enquiry-card-header">
                  <div>
                    <h3>{enquiry.buyerName}</h3>
                    <span className="enquiry-date">
                      <CalendarDays size={14} />
                      {enquiry.date}
                    </span>
                  </div>

                  <span
                    className={`enquiry-status ${enquiry.status.toLowerCase()}`}
                  >
                    {enquiry.status}
                  </span>
                </div>

                <div className="enquiry-car-info">
                  <CarFront size={17} />
                  <span>{enquiry.carName}</span>
                  <strong>{enquiry.carPrice}</strong>
                </div>

                <p className="enquiry-message">
                  {enquiry.message}
                </p>

                <div className="enquiry-contact-info">
                  <span>
                    <Mail size={15} />
                    {enquiry.email}
                  </span>

                  <span>
                    <Phone size={15} />
                    {enquiry.phone}
                  </span>

                  <span>
                    <MapPin size={15} />
                    {enquiry.location}
                  </span>
                </div>

              </div>

              {/* ACTIONS */}
              <div className="enquiry-actions">

                <button
                  className="enquiry-view-btn"
                  onClick={() => setSelectedEnquiry(enquiry)}
                >
                  <Eye size={17} />
                  View
                </button>

                <button
                  className="enquiry-delete-btn"
                  onClick={() => handleDelete(enquiry.id)}
                  title="Delete enquiry"
                >
                  <Trash2 size={18} />
                </button>

              </div>

            </div>
          ))
        ) : (
          <div className="enquiries-empty">
            <MessageSquare size={45} />

            <h2>No Enquiries Found</h2>

            <p>
              No enquiries match your search or selected filter.
            </p>
          </div>
        )}

      </div>

      {/* ENQUIRY DETAILS MODAL */}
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
              <h2>Enquiry Details</h2>

              <button
                onClick={() => setSelectedEnquiry(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="enquiry-modal-body">

              <h3>{selectedEnquiry.buyerName}</h3>

              <p>
                <Mail size={17} />
                {selectedEnquiry.email}
              </p>

              <p>
                <Phone size={17} />
                {selectedEnquiry.phone}
              </p>

              <p>
                <MapPin size={17} />
                {selectedEnquiry.location}
              </p>

              <div className="enquiry-modal-car">
                <img
                  src={selectedEnquiry.image}
                  alt={selectedEnquiry.carName}
                />

                <div>
                  <h4>{selectedEnquiry.carName}</h4>
                  <strong>{selectedEnquiry.carPrice}</strong>
                </div>
              </div>

              <div className="enquiry-modal-message">
                <h4>Buyer's Message</h4>
                <p>{selectedEnquiry.message}</p>
              </div>

              <div className="enquiry-modal-status">
                <label>Update Status</label>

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

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MyEnquiries;