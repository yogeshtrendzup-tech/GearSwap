import React, { useState } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  Eye,
  MessageSquare,
  Pencil,
  Trash2,
  MoreVertical,
  CarFront,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import "./MyListing.css";

const initialListings = [
  {
    id: 1,
    name: "Hyundai Creta SX",
    year: 2022,
    km: "32,000 km",
    fuel: "Petrol",
    transmission: "Manual",
    price: "₹12,50,000",
    status: "Active",
    views: 128,
    enquiries: 12,
    image:
      "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=600",
  },
  {
    id: 2,
    name: "Maruti Suzuki Swift",
    year: 2021,
    km: "25,000 km",
    fuel: "Petrol",
    transmission: "Manual",
    price: "₹6,50,000",
    status: "Pending",
    views: 85,
    enquiries: 8,
    image:
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600",
  },
  {
    id: 3,
    name: "Honda City ZX",
    year: 2020,
    km: "40,000 km",
    fuel: "Diesel",
    transmission: "Automatic",
    price: "₹9,75,000",
    status: "Sold",
    views: 210,
    enquiries: 18,
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600",
  },
  {
    id: 4,
    name: "Tata Nexon XZ+",
    year: 2023,
    km: "15,000 km",
    fuel: "Petrol",
    transmission: "Manual",
    price: "₹10,20,000",
    status: "Active",
    views: 156,
    enquiries: 14,
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600",
  },
];

const MyListings = () => {
  const [listings, setListings] = useState(initialListings);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filters = ["All", "Active", "Pending", "Sold"];

  // Filter listings
  const filteredListings = listings.filter((car) => {
    const matchesSearch = car.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      activeFilter === "All" || car.status === activeFilter;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const totalListings = listings.length;
  const activeListings = listings.filter(
    (car) => car.status === "Active"
  ).length;

  const pendingListings = listings.filter(
    (car) => car.status === "Pending"
  ).length;

  const soldListings = listings.filter(
    (car) => car.status === "Sold"
  ).length;

  // Delete listing
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this listing?"
    );

    if (confirmDelete) {
      setListings((prev) => prev.filter((car) => car.id !== id));
    }
  };

  // Change status
  const handleMarkSold = (id) => {
    setListings((prev) =>
      prev.map((car) =>
        car.id === id ? { ...car, status: "Sold" } : car
      )
    );
  };

  return (
    <div className="my-listings-page">

      {/* PAGE HEADER */}
      <div className="my-listings-header">
        <div>
          <span className="listing-subtitle">YOUR GARAGE</span>
          <h1>My Listings</h1>
          <p>Manage and track all your car listings in one place.</p>
        </div>

        <button className="add-listing-btn">
          <Plus size={20} />
          Post New Car
        </button>
      </div>

      {/* STATISTICS */}
      <div className="listing-stats">

        <div className="listing-stat-card">
          <div className="listing-stat-icon">
            <CarFront size={23} />
          </div>
          <div>
            <h2>{totalListings.toString().padStart(2, "0")}</h2>
            <p>Total Listings</p>
          </div>
        </div>

        <div className="listing-stat-card">
          <div className="listing-stat-icon">
            <CheckCircle size={23} />
          </div>
          <div>
            <h2>{activeListings.toString().padStart(2, "0")}</h2>
            <p>Active Listings</p>
          </div>
        </div>

        <div className="listing-stat-card">
          <div className="listing-stat-icon">
            <Clock size={23} />
          </div>
          <div>
            <h2>{pendingListings.toString().padStart(2, "0")}</h2>
            <p>Pending Approval</p>
          </div>
        </div>

        <div className="listing-stat-card">
          <div className="listing-stat-icon">
            <XCircle size={23} />
          </div>
          <div>
            <h2>{soldListings.toString().padStart(2, "0")}</h2>
            <p>Sold Cars</p>
          </div>
        </div>

      </div>

      {/* LISTINGS SECTION */}
      <div className="listings-management">

        {/* FILTER HEADER */}
        <div className="listings-toolbar">

          <div className="listing-tabs">
            {filters.map((filter) => (
              <button
                key={filter}
                className={
                  activeFilter === filter ? "listing-tab active" : "listing-tab"
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === "All" && (
                  <span>{totalListings}</span>
                )}
              </button>
            ))}
          </div>

          <div className="listing-search-filter">

            <div className="listing-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search your cars..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button className="listing-filter-btn">
              <SlidersHorizontal size={18} />
              Filter
            </button>

          </div>

        </div>

        {/* LISTING CARDS */}
        <div className="my-listings-container">

          {filteredListings.length > 0 ? (
            filteredListings.map((car) => (
              <div className="my-listing-card" key={car.id}>

                <div className="my-listing-image">
                  <img src={car.image} alt={car.name} />

                  <span className={`car-status ${car.status.toLowerCase()}`}>
                    {car.status}
                  </span>
                </div>

                <div className="my-listing-details">

                  <div className="my-listing-title">
                    <div>
                      <h3>{car.name}</h3>
                      <p>Listed on GearSwap</p>
                    </div>

                    <button className="listing-menu-btn">
                      <MoreVertical size={21} />
                    </button>
                  </div>

                  <div className="my-listing-specs">
                    <span>{car.year}</span>
                    <span>{car.km}</span>
                    <span>{car.fuel}</span>
                    <span>{car.transmission}</span>
                  </div>

                  <h2 className="my-listing-price">{car.price}</h2>

                  <div className="my-listing-bottom">

                    <div className="my-listing-metrics">
                      <span>
                        <Eye size={17} />
                        {car.views} Views
                      </span>

                      <span>
                        <MessageSquare size={17} />
                        {car.enquiries} Enquiries
                      </span>
                    </div>

                    <div className="my-listing-actions">

                      <button
                        className="edit-listing-btn"
                        title="Edit listing"
                      >
                        <Pencil size={17} />
                      </button>

                      {car.status !== "Sold" && (
                        <button
                          className="mark-sold-btn"
                          onClick={() => handleMarkSold(car.id)}
                        >
                          Mark Sold
                        </button>
                      )}

                      <button
                        className="delete-listing-btn"
                        title="Delete listing"
                        onClick={() => handleDelete(car.id)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                  </div>

                </div>

              </div>
            ))
          ) : (
            <div className="empty-listings">
              <CarFront size={55} />
              <h3>No Listings Found</h3>
              <p>Try changing your search or selected filter.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default MyListings;