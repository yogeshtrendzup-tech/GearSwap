import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../utils/api";
import { useAuth } from "./AuthContext";

const DashboardContext = createContext(null);

const EMPTY_STATS = {
  totalListings: 0,
  activeListings: 0,
  pendingListings: 0,
  totalEnquiries: 0,
  favouriteCars: 0,
  unreadNotificationsCount: 0,
};

const EMPTY_CREDITS = {
  freeListingCredits: 0,
  paidListingCredits: 0,
  totalAvailableCredits: 0,
  totalListingsCreated: 0,
  totalPackagesPurchased: 0,
};

export const DashboardProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [stats, setStats] = useState(EMPTY_STATS);
  const [credits, setCredits] = useState(EMPTY_CREDITS);
  const [recentListings, setRecentListings] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [recentNotifications, setRecentNotifications] = useState([]);

  const [listings, setListings] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllDashboardData = useCallback(async () => {
    if (!isAuthenticated) {
      setStats(EMPTY_STATS);
      setCredits(EMPTY_CREDITS);
      setRecentListings([]);
      setRecentEnquiries([]);
      setRecentNotifications([]);
      setListings([]);
      setFavourites([]);
      setEnquiries([]);
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [summaryRes, carsRes, favRes, enqRes, notifRes, creditsRes] = await Promise.all([
        api.get("/user/dashboard"),
        api.get("/user/listings"),
        api.get("/user/favourites"),
        api.get("/user/enquiries"),
        api.get("/user/notifications"),
        api.get("/user/listing-credits").catch(() => ({ data: null })),
      ]);

      if (summaryRes.data?.success) {
        setStats(summaryRes.data.stats || EMPTY_STATS);
        setRecentListings(summaryRes.data.recentListings || []);
        setRecentEnquiries(summaryRes.data.recentEnquiries || []);
        setRecentNotifications(summaryRes.data.recentNotifications || []);
      }

      if (creditsRes?.data?.success && creditsRes.data.credits) {
        setCredits(creditsRes.data.credits);
      }

      if (carsRes.data?.success) setListings(carsRes.data.cars || []);
      if (favRes.data?.success) setFavourites(favRes.data.favourites || []);
      if (enqRes.data?.success) setEnquiries(enqRes.data.enquiries || []);
      if (notifRes.data?.success) {
        setNotifications(notifRes.data.notifications || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchAllDashboardData();
  }, [fetchAllDashboardData]);

  // LISTINGS CRUD
  const addListing = async (formDataPayload) => {
    const { data } = await api.post("/user/listings", formDataPayload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    await fetchAllDashboardData();
    return data.car;
  };

  const updateListing = async (id, updates) => {
    const { data } = await api.put(`/user/listings/${id}`, updates);
    await fetchAllDashboardData();
    return data.car;
  };

  const markListingAsSold = async (id) => {
    const { data } = await api.patch(`/user/listings/${id}/sold`);
    await fetchAllDashboardData();
    return data.car;
  };

  const deleteListing = async (id) => {
    await api.delete(`/user/listings/${id}`);
    await fetchAllDashboardData();
  };

  // FAVOURITES
  const addFavourite = async (carId) => {
    await api.post(`/user/favourites/${carId}`);
    await fetchAllDashboardData();
  };

  const removeFavourite = async (carId) => {
    await api.delete(`/user/favourites/${carId}`);
    await fetchAllDashboardData();
  };

  // ENQUIRIES
  const respondToEnquiry = async (id, responseMessage) => {
    const { data } = await api.patch(`/user/enquiries/${id}/respond`, {
      responseMessage,
    });
    await fetchAllDashboardData();
    return data.enquiry;
  };

  const closeEnquiry = async (id) => {
    const { data } = await api.patch(`/user/enquiries/${id}/close`);
    await fetchAllDashboardData();
    return data.enquiry;
  };

  // NOTIFICATIONS
  const markNotificationAsRead = async (id) => {
    await api.patch(`/user/notifications/${id}/read`);
    await fetchAllDashboardData();
  };

  const markAllNotificationsAsRead = async () => {
    await api.patch("/user/notifications/read-all");
    await fetchAllDashboardData();
  };

  const deleteNotification = async (id) => {
    await api.delete(`/user/notifications/${id}`);
    await fetchAllDashboardData();
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <DashboardContext.Provider
      value={{
        stats,
        credits,
        setCredits,
        recentListings,
        recentEnquiries,
        recentNotifications,
        listings,
        favourites,
        enquiries,
        notifications,
        unreadNotificationsCount,
        loading,
        error,
        refreshDashboard: fetchAllDashboardData,
        addListing,
        updateListing,
        markListingAsSold,
        deleteListing,
        addFavourite,
        removeFavourite,
        respondToEnquiry,
        closeEnquiry,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return ctx;
};
