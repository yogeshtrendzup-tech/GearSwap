import React, { useState } from "react";

import {
  Heart,
  Search,
  Trash2,
  Eye,
  Fuel,
  Gauge,
  CalendarDays,
  ArrowRight,
  CarFront,
} from "lucide-react";

import "./MyFavorites.css";

const initialFavorites = [
  {
    id: 1,
    name: "Hyundai Creta SX",
    year: 2022,
    fuel: "Petrol",
    transmission: "Manual",
    km: "25,000 km",
    price: "₹12.50 Lakh",
    location: "New Delhi",
    image:
      "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=600",
  },
  {
    id: 2,
    name: "Mahindra XUV700 AX5",
    year: 2023,
    fuel: "Diesel",
    transmission: "Automatic",
    km: "18,000 km",
    price: "₹18.75 Lakh",
    location: "Gurgaon",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600",
  },
  {
    id: 3,
    name: "Honda City ZX",
    year: 2021,
    fuel: "Petrol",
    transmission: "Automatic",
    km: "32,000 km",
    price: "₹10.25 Lakh",
    location: "Noida",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600",
  },
  {
    id: 4,
    name: "Tata Nexon XZ+",
    year: 2022,
    fuel: "Petrol",
    transmission: "Manual",
    km: "21,000 km",
    price: "₹9.50 Lakh",
    location: "Delhi",
    image:
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600",
  },
];

const MyFavorites = () => {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [searchTerm, setSearchTerm] = useState("");

  // REMOVE FAVORITE
  const handleRemoveFavorite = (id) => {
    setFavorites((prev) =>
      prev.filter((car) => car.id !== id)
    );
  };

  // SEARCH FAVORITES
  const filteredFavorites = favorites.filter((car) =>
    car.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="favorites-page">

      {/* PAGE HEADER */}
      <div className="favorites-header">
        <div>
          <h1>My Favorites</h1>
          <p>
            All the cars you love, saved in one place.
          </p>
        </div>

        <div className="favorites-count">
          <Heart size={20} fill="currentColor" />
          <span>{favorites.length} Saved Cars</span>
        </div>
      </div>

      {/* SEARCH SECTION */}
      <div className="favorites-toolbar">
        <div className="favorites-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search your favorite cars..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* FAVORITES GRID */}
      {filteredFavorites.length > 0 ? (
        <div className="favorites-grid">

          {filteredFavorites.map((car) => (
            <div className="favorite-card" key={car.id}>

              {/* CAR IMAGE */}
              <div className="favorite-image-wrapper">

                <img
                  src={car.image}
                  alt={car.name}
                  className="favorite-image"
                />

                <button
                  className="remove-favorite-btn"
                  onClick={() =>
                    handleRemoveFavorite(car.id)
                  }
                  title="Remove from favorites"
                >
                  <Heart size={20} fill="currentColor" />
                </button>

                <span className="favorite-location">
                  {car.location}
                </span>

              </div>

              {/* CAR DETAILS */}
              <div className="favorite-card-content">

                <div className="favorite-title">
                  <h3>{car.name}</h3>
                </div>

                <div className="favorite-specifications">

                  <span>
                    <CalendarDays size={16} />
                    {car.year}
                  </span>

                  <span>
                    <Fuel size={16} />
                    {car.fuel}
                  </span>

                  <span>
                    <Gauge size={16} />
                    {car.km}
                  </span>

                </div>

                <div className="favorite-transmission">
                  {car.transmission}
                </div>

                {/* PRICE AND BUTTON */}
                <div className="favorite-card-footer">

                  <div className="favorite-price">
                    <small>Asking Price</small>
                    <h2>{car.price}</h2>
                  </div>

                  <button
                    className="favorite-view-btn"
                    onClick={() => {
                      // Connect to your car details route
                      window.location.href = `/car/${car.id}`;
                    }}
                  >
                    <Eye size={17} />
                    View
                  </button>

                </div>

                {/* REMOVE BUTTON */}
                <button
                  className="favorite-remove-text"
                  onClick={() =>
                    handleRemoveFavorite(car.id)
                  }
                >
                  <Trash2 size={16} />
                  Remove from Favorites
                </button>

              </div>

            </div>
          ))}

        </div>
      ) : (
        /* EMPTY STATE */
        <div className="favorites-empty">

          <div className="empty-favorite-icon">
            <Heart size={45} />
          </div>

          <h2>No Favorite Cars Found</h2>

          <p>
            {favorites.length === 0
              ? "You haven't saved any cars yet."
              : "Try searching with a different car name."}
          </p>

          <button
            className="browse-cars-btn"
            onClick={() => {
              window.location.href = "/buy-cars";
            }}
          >
            <CarFront size={19} />
            Browse Cars
            <ArrowRight size={18} />
          </button>

        </div>
      )}

    </div>
  );
};

export default MyFavorites;