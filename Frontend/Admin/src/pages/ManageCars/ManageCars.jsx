import React, { useState } from "react";
import {
  Search,
  CarFront,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Check,
  X,
  Trash2,
  MapPin,
  CalendarDays,
  Fuel,
  Settings2,
  MoreVertical,
  Filter,
  IndianRupee,
} from "lucide-react";

import "./ManageCars.css";

const ManageCars = () => {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedCar, setSelectedCar] = useState(null);

  // Demo Data
  const [cars, setCars] = useState([
    {
      id: 1,
      name: "Hyundai Creta SX",
      brand: "Hyundai",
      image:
        "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=500",
      seller: "Rahul Sharma",
      email: "rahul@gmail.com",
      price: 1250000,
      location: "New Delhi",
      year: 2022,
      fuel: "Petrol",
      transmission: "Manual",
      km: "25,000 km",
      date: "23 Nov 2026",
      status: "Approved",
    },
    {
      id: 2,
      name: "Tata Nexon XZ+",
      brand: "Tata",
      image:
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500",
      seller: "Amit Verma",
      email: "amit@gmail.com",
      price: 920000,
      location: "Gurgaon",
      year: 2023,
      fuel: "Diesel",
      transmission: "Manual",
      km: "18,000 km",
      date: "22 Nov 2026",
      status: "Pending",
    },
    {
      id: 3,
      name: "Maruti Suzuki Swift",
      brand: "Maruti Suzuki",
      image:
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500",
      seller: "Priya Singh",
      email: "priya@gmail.com",
      price: 650000,
      location: "Noida",
      year: 2021,
      fuel: "Petrol",
      transmission: "Manual",
      km: "32,000 km",
      date: "21 Nov 2026",
      status: "Approved",
    },
    {
      id: 4,
      name: "Honda City ZX",
      brand: "Honda",
      image:
        "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=500",
      seller: "Vikas Kumar",
      email: "vikas@gmail.com",
      price: 1180000,
      location: "Jaipur",
      year: 2022,
      fuel: "Petrol",
      transmission: "Automatic",
      km: "20,000 km",
      date: "20 Nov 2026",
      status: "Rejected",
    },
    {
      id: 5,
      name: "Kia Seltos HTK",
      brand: "Kia",
      image:
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500",
      seller: "Mohit Gupta",
      email: "mohit@gmail.com",
      price: 1050000,
      location: "Mumbai",
      year: 2023,
      fuel: "Diesel",
      transmission: "Automatic",
      km: "15,000 km",
      date: "19 Nov 2026",
      status: "Pending",
    },
    {
      id: 6,
      name: "Mahindra Thar LX",
      brand: "Mahindra",
      image:
        "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=500",
      seller: "Aman Singh",
      email: "aman@gmail.com",
      price: 1450000,
      location: "Chandigarh",
      year: 2024,
      fuel: "Diesel",
      transmission: "Manual",
      km: "10,000 km",
      date: "18 Nov 2026",
      status: "Approved",
    },
  ]);

  // Statistics
  const totalCars = cars.length;

  const approvedCars = cars.filter(
    (car) => car.status === "Approved"
  ).length;

  const pendingCars = cars.filter(
    (car) => car.status === "Pending"
  ).length;

  const rejectedCars = cars.filter(
    (car) => car.status === "Rejected"
  ).length;

  // Filters
  const filters = [
    "All",
    "Approved",
    "Pending",
    "Rejected",
  ];

  // Search and Filter Logic
  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      car.name.toLowerCase().includes(search.toLowerCase()) ||
      car.seller.toLowerCase().includes(search.toLowerCase()) ||
      car.brand.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" || car.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Approve Car
  const handleApprove = (id) => {
    setCars((prevCars) =>
      prevCars.map((car) =>
        car.id === id
          ? { ...car, status: "Approved" }
          : car
      )
    );

    setSelectedCar(null);
  };

  // Reject Car
  const handleReject = (id) => {
    setCars((prevCars) =>
      prevCars.map((car) =>
        car.id === id
          ? { ...car, status: "Rejected" }
          : car
      )
    );

    setSelectedCar(null);
  };

  // Delete Car
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this car listing?"
    );

    if (!confirmDelete) return;

    setCars((prevCars) =>
      prevCars.filter((car) => car.id !== id)
    );

    setSelectedCar(null);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="manage-cars">

      {/* Page Heading */}
      <div className="manage-cars-heading">
        <div>
          <span className="manage-breadcrumb">
            Admin / Manage Cars
          </span>

          <h1>Manage Car Listings</h1>

          <p>
            Manage, review and monitor all car listings on GearSwap.
          </p>
        </div>

        <div className="manage-car-total">
          <CarFront size={19} />
          <span>{totalCars} Total Listings</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="manage-car-stats">

        <div className="manage-stat-card">
          <div className="manage-stat-icon total-icon">
            <CarFront size={23} />
          </div>

          <div>
            <p>Total Cars</p>
            <h2>{totalCars}</h2>
          </div>
        </div>

        <div className="manage-stat-card">
          <div className="manage-stat-icon approved-icon">
            <CheckCircle size={23} />
          </div>

          <div>
            <p>Approved Cars</p>
            <h2>{approvedCars}</h2>
          </div>
        </div>

        <div className="manage-stat-card">
          <div className="manage-stat-icon pending-icon">
            <Clock size={23} />
          </div>

          <div>
            <p>Pending Approval</p>
            <h2>{pendingCars}</h2>
          </div>
        </div>

        <div className="manage-stat-card">
          <div className="manage-stat-icon rejected-icon">
            <XCircle size={23} />
          </div>

          <div>
            <p>Rejected Cars</p>
            <h2>{rejectedCars}</h2>
          </div>
        </div>

      </div>

      {/* Listings Section */}
      <div className="manage-listings-card">

        {/* Toolbar */}
        <div className="manage-listings-toolbar">

          <div>
            <h2>All Car Listings</h2>
            <p>Review and manage submitted vehicles.</p>
          </div>

          <div className="manage-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search car or seller..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        {/* Filters */}
        <div className="manage-car-filters">

          <div className="filter-label">
            <Filter size={17} />
            <span>Filter:</span>
          </div>

          {filters.map((filter) => (
            <button
              key={filter}
              className={`manage-filter-btn ${
                activeFilter === filter ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}

        </div>

        {/* Car Cards */}
        <div className="manage-car-list">

          {filteredCars.length > 0 ? (
            filteredCars.map((car) => (
              <div className="manage-car-item" key={car.id}>

                {/* Image */}
                <div className="manage-car-image">
                  <img src={car.image} alt={car.name} />

                  <span className={`manage-status ${car.status.toLowerCase()}`}>
                    {car.status}
                  </span>
                </div>

                {/* Details */}
                <div className="manage-car-details">

                  <div className="manage-car-title">
                    <div>
                      <h3>{car.name}</h3>

                      <span className="manage-car-brand">
                        {car.brand}
                      </span>
                    </div>

                    <h3 className="manage-car-price">
                      {formatPrice(car.price)}
                    </h3>
                  </div>

                  <div className="manage-car-specs">

                    <span>
                      <CalendarDays size={15} />
                      {car.year}
                    </span>

                    <span>
                      <Fuel size={15} />
                      {car.fuel}
                    </span>

                    <span>
                      <Settings2 size={15} />
                      {car.transmission}
                    </span>

                    <span>
                      <CarFront size={15} />
                      {car.km}
                    </span>

                  </div>

                  <div className="manage-car-meta">

                    <div className="manage-seller-info">
                      <span>Seller:</span>
                      <strong>{car.seller}</strong>
                    </div>

                    <div className="manage-location">
                      <MapPin size={14} />
                      {car.location}
                    </div>

                    <div className="manage-date">
                      {car.date}
                    </div>

                  </div>

                  {/* Actions */}
                  <div className="manage-car-actions">

                    <button
                      className="manage-view-btn"
                      onClick={() => setSelectedCar(car)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>

                    {car.status === "Pending" && (
                      <>
                        <button
                          className="manage-approve-btn"
                          onClick={() => handleApprove(car.id)}
                        >
                          <Check size={16} />
                          Approve
                        </button>

                        <button
                          className="manage-reject-btn"
                          onClick={() => handleReject(car.id)}
                        >
                          <X size={16} />
                          Reject
                        </button>
                      </>
                    )}

                    <button
                      className="manage-delete-btn"
                      title="Delete Listing"
                      onClick={() => handleDelete(car.id)}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>
              </div>
            ))
          ) : (
            <div className="manage-empty-state">
              <CarFront size={45} />

              <h3>No Cars Found</h3>

              <p>
                No car listings match your search or selected filter.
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
          )}

        </div>

        {/* Footer */}
        <div className="manage-listings-footer">
          Showing <strong>{filteredCars.length}</strong> of{" "}
          <strong>{totalCars}</strong> listings
        </div>

      </div>

      {/* Car Details Modal */}
      {selectedCar && (
        <div
          className="manage-modal-overlay"
          onClick={() => setSelectedCar(null)}
        >
          <div
            className="manage-car-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="manage-modal-header">
              <div>
                <h2>Car Details</h2>
                <p>Complete listing information</p>
              </div>

              <button onClick={() => setSelectedCar(null)}>
                <X size={21} />
              </button>
            </div>

            <img
              className="manage-modal-image"
              src={selectedCar.image}
              alt={selectedCar.name}
            />

            <div className="manage-modal-car-title">
              <div>
                <h3>{selectedCar.name}</h3>
                <p>{selectedCar.brand}</p>
              </div>

              <h3>{formatPrice(selectedCar.price)}</h3>
            </div>

            <div className="manage-modal-info">

              <div>
                <span>Seller</span>
                <strong>{selectedCar.seller}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedCar.email}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>{selectedCar.location}</strong>
              </div>

              <div>
                <span>Manufacturing Year</span>
                <strong>{selectedCar.year}</strong>
              </div>

              <div>
                <span>Fuel Type</span>
                <strong>{selectedCar.fuel}</strong>
              </div>

              <div>
                <span>Transmission</span>
                <strong>{selectedCar.transmission}</strong>
              </div>

              <div>
                <span>Kilometers Driven</span>
                <strong>{selectedCar.km}</strong>
              </div>

              <div>
                <span>Listing Date</span>
                <strong>{selectedCar.date}</strong>
              </div>

            </div>

            <div className="manage-modal-actions">

              {selectedCar.status === "Pending" && (
                <>
                  <button
                    className="manage-approve-btn"
                    onClick={() => handleApprove(selectedCar.id)}
                  >
                    <Check size={17} />
                    Approve Listing
                  </button>

                  <button
                    className="manage-reject-btn"
                    onClick={() => handleReject(selectedCar.id)}
                  >
                    <X size={17} />
                    Reject Listing
                  </button>
                </>
              )}

              <button
                className="manage-modal-close"
                onClick={() => setSelectedCar(null)}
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

export default ManageCars;