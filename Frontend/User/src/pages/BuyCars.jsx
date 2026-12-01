import React, { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Heart,
  CalendarDays,
  Gauge,
  Fuel,
  Settings2,
  CarFront,
  X,
} from "lucide-react";

import "./BuyCars.css";
import { Link } from "react-router-dom";

const carImages = [
  "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=900",
  "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=900",
  "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900",
  "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900",
  "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900",
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
  "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900",
  "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900",
  "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=900",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900",
];

const carsData = [

   { id: 51, name: "Mahindra Scorpio Classic", year: 2022, km: "34,700 km", fuel: "Diesel", transmission: "Manual", location: "Chandigarh", price: 1410000, image: carImages[4], tag: "Featured" },
  { id: 52, name: "Maruti Suzuki Jimny", year: 2023, km: "9,800 km", fuel: "Petrol", transmission: "Automatic", location: "Delhi", price: 1240000, image: carImages[8], tag: "New" },
  { id: 53, name: "Tata Nexon", year: 2021, km: "41,500 km", fuel: "Petrol", transmission: "Automatic", location: "Mumbai", price: 910000, image: carImages[2], tag: "Featured" },
  { id: 54, name: "Hyundai Creta", year: 2024, km: "5,600 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 1780000, image: carImages[0], tag: "New" },
  { id: 55, name: "BMW 2 Series Gran Coupe", year: 2022, km: "24,900 km", fuel: "Diesel", transmission: "Automatic", location: "Delhi", price: 3380000, image: carImages[5], tag: "Featured" },
  { id: 56, name: "Kia Sonet", year: 2024, km: "6,200 km", fuel: "Diesel", transmission: "Automatic", location: "Chandigarh", price: 1290000, image: carImages[3], tag: "New" },
  { id: 57, name: "Maruti Suzuki XL6", year: 2022, km: "28,300 km", fuel: "Petrol", transmission: "Automatic", location: "Mumbai", price: 1170000, image: carImages[7], tag: "Featured" },
  { id: 58, name: "Honda Jazz", year: 2020, km: "43,900 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 695000, image: carImages[6], tag: "New" },
  { id: 59, name: "Tata Harrier", year: 2024, km: "8,100 km", fuel: "Diesel", transmission: "Automatic", location: "Delhi", price: 2290000, image: carImages[9], tag: "Featured" },
  { id: 60, name: "Mahindra XUV700", year: 2024, km: "7,200 km", fuel: "Petrol", transmission: "Automatic", location: "Mumbai", price: 2420000, image: carImages[4], tag: "New" },
  { id: 61, name: "Hyundai Venue", year: 2023, km: "15,900 km", fuel: "Petrol", transmission: "Automatic", location: "Delhi", price: 1140000, image: carImages[8], tag: "Featured" },
  { id: 62, name: "Maruti Suzuki Alto K10", year: 2023, km: "13,200 km", fuel: "CNG", transmission: "Manual", location: "Chandigarh", price: 485000, image: carImages[7], tag: "New" },
  { id: 63, name: "Tata Altroz", year: 2023, km: "17,400 km", fuel: "Diesel", transmission: "Manual", location: "Bangalore", price: 865000, image: carImages[2], tag: "Featured" },
  { id: 64, name: "Kia Seltos", year: 2024, km: "4,900 km", fuel: "Diesel", transmission: "Automatic", location: "Delhi", price: 1895000, image: carImages[3], tag: "New" },
  { id: 65, name: "BMW Z4", year: 2021, km: "19,000 km", fuel: "Petrol", transmission: "Automatic", location: "Mumbai", price: 6850000, image: carImages[9], tag: "Featured" },
  { id: 66, name: "Honda City", year: 2023, km: "14,600 km", fuel: "Petrol", transmission: "Automatic", location: "Chandigarh", price: 1380000, image: carImages[1], tag: "New" },
  { id: 67, name: "Mahindra Marazzo", year: 2020, km: "52,000 km", fuel: "Diesel", transmission: "Manual", location: "Delhi", price: 875000, image: carImages[4], tag: "Featured" },
  { id: 68, name: "Hyundai i20 N Line", year: 2023, km: "12,100 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 1045000, image: carImages[6], tag: "New" },
  { id: 69, name: "Maruti Suzuki Ignis", year: 2021, km: "29,500 km", fuel: "Petrol", transmission: "Automatic", location: "Mumbai", price: 590000, image: carImages[7], tag: "Featured" },
  { id: 70, name: "Tata Punch EV", year: 2024, km: "5,300 km", fuel: "Electric", transmission: "Automatic", location: "Delhi", price: 1190000, image: carImages[2], tag: "New" },
  { id: 71, name: "Kia Carens", year: 2023, km: "18,700 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 1510000, image: carImages[3], tag: "Featured" },
  { id: 72, name: "Mahindra Thar", year: 2021, km: "38,900 km", fuel: "Petrol", transmission: "Automatic", location: "Chandigarh", price: 1340000, image: carImages[4], tag: "New" },
  { id: 73, name: "Hyundai Kona Electric", year: 2022, km: "24,200 km", fuel: "Electric", transmission: "Automatic", location: "Mumbai", price: 1680000, image: carImages[0], tag: "Featured" },
  { id: 74, name: "Maruti Suzuki Celerio", year: 2022, km: "21,800 km", fuel: "CNG", transmission: "Manual", location: "Delhi", price: 565000, image: carImages[7], tag: "New" },
  { id: 75, name: "BMW X5", year: 2021, km: "35,000 km", fuel: "Diesel", transmission: "Automatic", location: "Delhi", price: 6490000, image: carImages[5], tag: "Featured" },
  { id: 76, name: "Honda Amaze", year: 2023, km: "13,900 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 845000, image: carImages[1], tag: "New" },
  { id: 77, name: "Tata Safari", year: 2021, km: "42,600 km", fuel: "Diesel", transmission: "Manual", location: "Mumbai", price: 1620000, image: carImages[9], tag: "Featured" },
  { id: 78, name: "Maruti Suzuki Invicto", year: 2024, km: "6,400 km", fuel: "Petrol", transmission: "Automatic", location: "Delhi", price: 2580000, image: carImages[8], tag: "New" },
  { id: 79, name: "Hyundai Verna", year: 2021, km: "36,800 km", fuel: "Diesel", transmission: "Automatic", location: "Chandigarh", price: 1120000, image: carImages[1], tag: "Featured" },
  { id: 80, name: "Mahindra XUV 3XO", year: 2024, km: "3,900 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 1210000, image: carImages[4], tag: "New" },
  { id: 81, name: "Kia Sonet", year: 2021, km: "37,100 km", fuel: "Diesel", transmission: "Manual", location: "Delhi", price: 920000, image: carImages[3], tag: "Featured" },
  { id: 82, name: "Tata Tigor EV", year: 2022, km: "26,500 km", fuel: "Electric", transmission: "Automatic", location: "Mumbai", price: 995000, image: carImages[2], tag: "New" },
  { id: 83, name: "Maruti Suzuki Swift", year: 2024, km: "4,500 km", fuel: "Petrol", transmission: "Automatic", location: "Chandigarh", price: 815000, image: carImages[6], tag: "Featured" },
  { id: 84, name: "Hyundai Alcazar", year: 2023, km: "16,300 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 1880000, image: carImages[0], tag: "New" },
  { id: 85, name: "BMW 3 Series", year: 2022, km: "27,400 km", fuel: "Diesel", transmission: "Automatic", location: "Delhi", price: 3890000, image: carImages[5], tag: "Featured" },
  { id: 86, name: "Honda Elevate", year: 2023, km: "11,200 km", fuel: "Petrol", transmission: "Manual", location: "Chandigarh", price: 1310000, image: carImages[0], tag: "New" },
  { id: 87, name: "Mahindra Scorpio-N", year: 2022, km: "31,000 km", fuel: "Diesel", transmission: "Automatic", location: "Mumbai", price: 1940000, image: carImages[4], tag: "Featured" },
  { id: 88, name: "Tata Nexon", year: 2024, km: "5,100 km", fuel: "Petrol", transmission: "Automatic", location: "Delhi", price: 1260000, image: carImages[2], tag: "New" },
  { id: 89, name: "Maruti Suzuki Brezza", year: 2021, km: "39,800 km", fuel: "Petrol", transmission: "Manual", location: "Bangalore", price: 895000, image: carImages[8], tag: "Featured" },
  { id: 90, name: "Hyundai Creta", year: 2020, km: "51,200 km", fuel: "Diesel", transmission: "Manual", location: "Chandigarh", price: 1180000, image: carImages[0], tag: "New" },
  { id: 91, name: "Kia Seltos", year: 2022, km: "28,600 km", fuel: "Petrol", transmission: "Manual", location: "Mumbai", price: 1410000, image: carImages[3], tag: "Featured" },
  { id: 92, name: "BMW i4", year: 2023, km: "9,400 km", fuel: "Electric", transmission: "Automatic", location: "Bangalore", price: 6150000, image: carImages[5], tag: "New" },
  { id: 93, name: "Mahindra Bolero", year: 2021, km: "46,700 km", fuel: "Diesel", transmission: "Manual", location: "Delhi", price: 830000, image: carImages[4], tag: "Featured" },
  { id: 94, name: "Maruti Suzuki Baleno", year: 2022, km: "23,100 km", fuel: "CNG", transmission: "Manual", location: "Mumbai", price: 785000, image: carImages[7], tag: "New" },
  { id: 95, name: "Tata Harrier", year: 2021, km: "44,300 km", fuel: "Diesel", transmission: "Manual", location: "Chandigarh", price: 1540000, image: carImages[9], tag: "Featured" },
  { id: 96, name: "Hyundai Exter", year: 2024, km: "4,200 km", fuel: "CNG", transmission: "Manual", location: "Delhi", price: 835000, image: carImages[0], tag: "New" },
  { id: 97, name: "Honda City", year: 2020, km: "49,500 km", fuel: "Diesel", transmission: "Manual", location: "Bangalore", price: 975000, image: carImages[1], tag: "Featured" },
  { id: 98, name: "Mahindra XUV700", year: 2023, km: "19,300 km", fuel: "Diesel", transmission: "Manual", location: "Chandigarh", price: 2080000, image: carImages[4], tag: "New" },
  { id: 99, name: "Maruti Suzuki Grand Vitara", year: 2024, km: "6,800 km", fuel: "CNG", transmission: "Manual", location: "Mumbai", price: 1320000, image: carImages[8], tag: "Featured" },
  { id: 100, name: "BMW X1", year: 2023, km: "13,700 km", fuel: "Petrol", transmission: "Automatic", location: "Bangalore", price: 4390000, image: carImages[5], tag: "New" },
];

const brands = [
  "Hyundai",
  "Tata",
  "Honda",
  "Kia",
  "Maruti Suzuki",
  "BMW",
  "Mahindra",
];

const formatPrice = (price) =>
  `₹ ${price.toLocaleString("en-IN")}`;

function BuyCars() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [sort, setSort] = useState("latest");
  const [favorites, setFavorites] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedBody, setSelectedBody] = useState("SUV");
  const [mobileFilters, setMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    fuel: "",
    transmission: "",
  });

  const [openSections, setOpenSections] = useState({
    budget: true,
    brand: true,
    body: true,
    fuel: false,
    transmission: false,
    ownership: false,
    year: false,
    km: false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand)
        ? prev.filter((item) => item !== brand)
        : [...prev, brand]
    );
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const filteredCars = useMemo(() => {
    let result = [...carsData];

    if (search.trim()) {
      result = result.filter((car) =>
        car.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (location !== "All Locations") {
      result = result.filter((car) => car.location === location);
    }

    if (selectedBrands.length > 0) {
      result = result.filter((car) =>
        selectedBrands.some((brand) =>
          car.name.toLowerCase().includes(brand.toLowerCase())
        )
      );
    }

    if (filters.minPrice) {
      result = result.filter(
        (car) => car.price >= Number(filters.minPrice)
      );
    }

    if (filters.maxPrice) {
      result = result.filter(
        (car) => car.price <= Number(filters.maxPrice)
      );
    }

    if (filters.fuel) {
      result = result.filter((car) => car.fuel === filters.fuel);
    }

    if (filters.transmission) {
      result = result.filter(
        (car) => car.transmission === filters.transmission
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else {
      result.sort((a, b) => b.year - a.year);
    }

    return result;
  }, [search, location, selectedBrands, filters, sort]);

  const clearFilters = () => {
    setSearch("");
    setLocation("All Locations");
    setSelectedBrands([]);
    setSelectedBody("");
    setFilters({
      minPrice: "",
      maxPrice: "",
      fuel: "",
      transmission: "",
    });
  };

  const SectionHeader = ({ title, section }) => (
    <button
      className="filter-section-heading"
      onClick={() => toggleSection(section)}
    >
      <span>{title}</span>
      {openSections[section] ? (
        <ChevronUp size={18} />
      ) : (
        <ChevronDown size={18} />
      )}
    </button>
  );

  const FilterSidebar = () => (
    <aside className={`buy-filter-sidebar ${mobileFilters ? "show-filters" : ""}`}>
      <div className="filter-top">
        <h3>
          <SlidersHorizontal size={21} />
          Filters
        </h3>

        <button onClick={clearFilters}>Clear All</button>

        <button
          className="filter-close"
          onClick={() => setMobileFilters(false)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="filter-section">
        <SectionHeader title="Budget (Price)" section="budget" />

        {openSections.budget && (
          <div className="price-inputs">
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) =>
                setFilters({ ...filters, minPrice: e.target.value })
              }
            />

            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) =>
                setFilters({ ...filters, maxPrice: e.target.value })
              }
            />
          </div>
        )}
      </div>

      <div className="filter-section">
        <SectionHeader title="Brand" section="brand" />

        {openSections.brand && (
          <div className="filter-options">
            {brands.map((brand) => (
              <label key={brand}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                />
                {brand}
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="filter-section">
        <SectionHeader title="Body Type" section="body" />

        {openSections.body && (
          <div className="body-type-options">
            {["SUV", "Sedan", "Hatchback", "MUV"].map((body) => (
              <button
                key={body}
                className={selectedBody === body ? "active" : ""}
                onClick={() =>
                  setSelectedBody(selectedBody === body ? "" : body)
                }
              >
                <CarFront size={22} />
                <span>{body}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="filter-section">
        <SectionHeader title="Fuel Type" section="fuel" />

        {openSections.fuel && (
          <div className="filter-options">
            {["Petrol", "Diesel", "Electric", "CNG"].map((fuel) => (
              <label key={fuel}>
                <input
                  type="radio"
                  name="fuel"
                  checked={filters.fuel === fuel}
                  onChange={() => setFilters({ ...filters, fuel })}
                />
                {fuel}
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="filter-section">
        <SectionHeader title="Transmission" section="transmission" />

        {openSections.transmission && (
          <div className="filter-options">
            {["Manual", "Automatic"].map((type) => (
              <label key={type}>
                <input
                  type="radio"
                  name="transmission"
                  checked={filters.transmission === type}
                  onChange={() =>
                    setFilters({ ...filters, transmission: type })
                  }
                />
                {type}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* {["Ownership", "Year", "KM Driven"].map((item) => (
        <div className="filter-section" key={item}>
          <SectionHeader
            title={item}
            section={item === "KM Driven" ? "km" : item.toLowerCase()}
          />
        </div>
      ))} */}

      <button
        className="apply-filter-btn"
        onClick={() => setMobileFilters(false)}
      >
        Apply Filters
      </button>
    </aside>
  );

  return (
    <div className="buy-cars-page">
      {/* Hero Section */}
      <section className="buy-hero">
        <div className="buy-hero-content">
          <h1>Find Your Perfect Car</h1>
          <p>
            Explore a wide range of verified used cars from trusted sellers.
          </p>

          <div className="buy-search-box">
            <div className="buy-search-input">
              <Search size={21} />
              <input
                type="text"
                placeholder="Search by brand, model or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="buy-location">
              <MapPin size={19} />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option>All Locations</option>
                <option>Delhi</option>
                <option>Mumbai</option>
                <option>Bangalore</option>
                <option>Chandigarh</option>
              </select>
            </div>

            <button className="buy-search-btn">
              Search Cars
            </button>
          </div>
        </div>
      </section>

      {/* Listings Section */}
      <section className="buy-listings-container">
        <FilterSidebar />

        <main className="buy-listings">
          <div className="buy-listings-header">
            <div>
              <h2>{filteredCars.length} Cars Found</h2>
              <p>Explore cars that match your preferences</p>
            </div>

            <div className="buy-listing-actions">
              <button
                className="mobile-filter-btn"
                onClick={() => setMobileFilters(true)}
              >
                <SlidersHorizontal size={17} />
                Filters
              </button>

              <label>Sort By:</label>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="latest">Recently Listed</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="buy-car-grid">
            {filteredCars.length > 0 ? (
              filteredCars.map((car) => (
                <article className="buy-car-card" key={car.id}>
                  <div className="buy-car-image">
                    <img src={car.image} alt={car.name} />

                    <span
                      className={`car-tag ${
                        car.tag === "Featured" ? "featured" : "new"
                      }`}
                    >
                      ★ {car.tag}
                    </span>

                    <button
                      className={`wishlist-btn ${
                        favorites.includes(car.id) ? "wishlisted" : ""
                      }`}
                      onClick={() => toggleFavorite(car.id)}
                      aria-label="Add to wishlist"
                    >
                      <Heart
                        size={22}
                        fill={
                          favorites.includes(car.id)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>
                  </div>

                  <div className="buy-car-info">
                    <div className="buy-car-title">
                      <h3>{car.name}</h3>
                      <strong>{formatPrice(car.price)}</strong>
                    </div>

                    <div className="buy-car-specs">
                      <span>
                        <CalendarDays size={16} />
                        {car.year}
                      </span>
                      <span>
                        <Gauge size={16} />
                        {car.km}
                      </span>
                      <span>
                        <Fuel size={16} />
                        {car.fuel}
                      </span>
                      <span>
                        <Settings2 size={16} />
                        {car.transmission}
                      </span>
                    </div>

                    <div className="buy-car-location">
                      <MapPin size={16} />
                      {car.location}

                      <span className="emi-label">
                        EMI from ₹
                        {Math.round(car.price / 60).toLocaleString("en-IN")}/mo
                      </span>
                    </div>

                    <div className="buy-car-buttons">
                      <Link
                        to={`/car/${car.id}`}
                        className="view-details-btn"
                      >
                        View Details
                      </Link>

                      <button className="contact-seller-btn">
                        Contact Seller
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="no-cars-found">
                <CarFront size={45} />
                <h3>No Cars Found</h3>
                <p>Try changing your search or filters.</p>
                <button onClick={clearFilters}>Clear Filters</button>
              </div>
            )}
          </div>
        </main>
      </section>
    </div>
  );
}

export default BuyCars;