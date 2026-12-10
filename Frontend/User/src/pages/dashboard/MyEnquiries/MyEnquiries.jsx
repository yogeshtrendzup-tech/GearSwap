import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MessageSquare,
  Eye,
  Phone,
  Mail,
  CalendarDays,
  MapPin,
  X,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDashboard } from "../../../context/DashboardContext";
import { useAuth } from "../../../context/AuthContext";
import {
  formatINR,
  formatDate,
  DEFAULT_CAR_IMAGE,
} from "../../../utils/formatters";
import "./MyEnquiries.css";

const ENQUIRY_STATUSES = ["All", "New", "Responded", "Closed"];

const badgeClass = (status) => {
  switch (status) {
    case "New":
      return "gs-enq-new";
    case "Responded":
      return "gs-enq-responded";
    case "Closed":
      return "gs-enq-closed";
    default:
      return "gs-enq-closed";
  }
};

const MyEnquiries = () => {
  const { user } = useAuth();
  const { enquiries, loading, respondToEnquiry, closeEnquiry } = useDashboard();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyText, setReplyText] = useState("");

  const filteredEnquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enquiries.filter((item) => {
      const carName = item.car?.name || "";
      const sellerName = item.seller?.name || "";
      const buyerName = item.buyer?.name || item.buyerName || "";

      const matchesSearch =
        !q ||
        carName.toLowerCase().includes(q) ||
        buyerName.toLowerCase().includes(q) ||
        sellerName.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [enquiries, searchTerm, statusFilter]);

  const handleRespond = async (id) => {
    if (!replyText.trim()) {
      toast.error("Please enter a response message.");
      return;
    }
    try {
      const updated = await respondToEnquiry(id, replyText.trim());
      setSelectedEnquiry((prev) =>
        prev ? { ...prev, status: updated.status, responseMessage: updated.responseMessage } : null
      );
      setReplyText("");
      toast.success("Response sent to buyer!");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to send response."
      );
    }
  };

  const handleClose = async (id) => {
    try {
      await closeEnquiry(id);
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry((prev) => ({ ...prev, status: "Closed" }));
      }
      toast.success("Enquiry closed.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to close enquiry."
      );
    }
  };

  return (
    <div className="gs-enq-page">
      <div className="gs-page-head">
        <div>
          <h1>My Enquiries</h1>
          <p>
            Review and respond to buyer and seller enquiries on your vehicles.
          </p>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="gs-enq-controls">
        <div className="gs-search-input">
          <Search size={17} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by car, contact name, or message..."
          />
        </div>

        <div className="gs-filter-tabs">
          {ENQUIRY_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={`gs-filter-tab ${statusFilter === status ? "active" : ""}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="gs-enq-list">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="gs-skeleton"
              style={{ height: "150px", borderRadius: "18px" }}
            />
          ))}
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div className="gs-empty-state">
          <MessageSquare size={42} />
          <h3>No enquiries found</h3>
          <p>No enquiries match your current search or filter.</p>
        </div>
      ) : (
        <div className="gs-enq-list">
          {filteredEnquiries.map((enq) => {
            const isSeller = enq.seller?._id === user?.id;
            const counterpartRole = isSeller ? "Buyer" : "Seller";
            const counterpartName = isSeller
              ? enq.buyer?.name || enq.buyerName
              : enq.seller?.name || "Seller";
            const counterpartPhone = isSeller
              ? enq.buyer?.phone || enq.buyerPhone
              : enq.seller?.phone || "Not shared";

            return (
              <article key={enq._id} className="gs-enq-card">
                <img
                  src={enq.car?.images?.[0] || DEFAULT_CAR_IMAGE}
                  alt={enq.car?.name || "Car"}
                  className="gs-enq-car-img"
                />

                <div className="gs-enq-body">
                  <div className="gs-enq-top">
                    <div>
                      <span className="gs-enq-role-tag">
                        {counterpartRole} Enquiry
                      </span>
                      <h3>{enq.car?.name || "Vehicle"}</h3>
                      <p className="gs-enq-car-sub">
                        {enq.car?.year} •{" "}
                        {enq.car?.price ? formatINR(enq.car.price) : ""} •{" "}
                        <MapPin size={12} /> {enq.car?.city || "India"}
                      </p>
                    </div>
                    <span className={`gs-enq-badge ${badgeClass(enq.status)}`}>
                      {enq.status}
                    </span>
                  </div>

                  <p className="gs-enq-msg">"{enq.message}"</p>

                  <div className="gs-enq-footer">
                    <div className="gs-enq-contact">
                      <strong>{counterpartName}</strong>
                      <span>
                        <Phone size={13} /> {counterpartPhone}
                      </span>
                      <span>
                        <CalendarDays size={13} /> {formatDate(enq.createdAt)}
                      </span>
                    </div>

                    <div className="gs-enq-actions">
                      <button
                        type="button"
                        className="gs-dark-btn"
                        onClick={() => setSelectedEnquiry(enq)}
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* DETAILS MODAL */}
      {selectedEnquiry && (
        <div className="gs-modal-backdrop" role="dialog" aria-modal="true">
          <div className="gs-modal-card gs-enq-modal">
            <button
              type="button"
              className="gs-modal-close"
              onClick={() => setSelectedEnquiry(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="gs-modal-content">
              <div className="gs-modal-header">
                <div>
                  <span className="gs-enq-role-tag">
                    {selectedEnquiry.seller?._id === user?.id
                      ? "Incoming Buyer Enquiry"
                      : "Your Sent Enquiry"}
                  </span>
                  <h2>{selectedEnquiry.car?.name || "Vehicle"}</h2>
                  {selectedEnquiry.car?.price && (
                    <p className="gs-modal-price">
                      {formatINR(selectedEnquiry.car.price)}
                    </p>
                  )}
                </div>
                <span
                  className={`gs-enq-badge ${badgeClass(selectedEnquiry.status)}`}
                >
                  {selectedEnquiry.status}
                </span>
              </div>

              <div className="gs-enq-detail-box">
                <div>
                  <span>Buyer</span>
                  <strong>
                    {selectedEnquiry.buyer?.name || selectedEnquiry.buyerName}
                  </strong>
                </div>
                <div>
                  <span>Seller</span>
                  <strong>{selectedEnquiry.seller?.name || "Seller"}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>
                    <Phone size={13} />{" "}
                    {selectedEnquiry.seller?._id === user?.id
                      ? selectedEnquiry.buyer?.phone ||
                        selectedEnquiry.buyerPhone
                      : selectedEnquiry.seller?.phone || "Not shared"}
                  </strong>
                </div>
                <div>
                  <span>Email</span>
                  <strong>
                    <Mail size={13} />{" "}
                    {selectedEnquiry.seller?._id === user?.id
                      ? selectedEnquiry.buyer?.email ||
                        selectedEnquiry.buyerEmail
                      : selectedEnquiry.seller?.email || "Not shared"}
                  </strong>
                </div>
                <div>
                  <span>Enquiry Date</span>
                  <strong>
                    <CalendarDays size={13} />{" "}
                    {formatDate(selectedEnquiry.createdAt)}
                  </strong>
                </div>
              </div>

              <div className="gs-enq-message-box">
                <span>Message</span>
                <p>{selectedEnquiry.message}</p>
              </div>

              {selectedEnquiry.responseMessage && (
                <div className="gs-enq-message-box">
                  <span>Seller Response</span>
                  <p>{selectedEnquiry.responseMessage}</p>
                </div>
              )}

              {selectedEnquiry.seller?._id === user?.id &&
                selectedEnquiry.status !== "Closed" && (
                  <div className="gs-enq-message-box">
                    <span>Reply to Buyer</span>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your response to the buyer..."
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "1px solid rgba(8, 9, 11, 0.16)",
                        fontFamily: "inherit",
                      }}
                    />
                  </div>
                )}

              <div className="gs-enq-modal-actions">
                {selectedEnquiry.car?._id && (
                  <button
                    type="button"
                    className="gs-secondary-btn"
                    onClick={() =>
                      navigate(`/car/${selectedEnquiry.car._id}`)
                    }
                  >
                    <ExternalLink size={15} />
                    View Car
                  </button>
                )}

                {selectedEnquiry.seller?._id === user?.id &&
                  selectedEnquiry.status !== "Closed" && (
                    <button
                      type="button"
                      className="gs-primary-btn"
                      onClick={() => handleRespond(selectedEnquiry._id)}
                    >
                      <CheckCircle2 size={16} />
                      Send Response
                    </button>
                  )}

                {selectedEnquiry.status !== "Closed" && (
                  <button
                    type="button"
                    className="gs-secondary-btn"
                    onClick={() => handleClose(selectedEnquiry._id)}
                  >
                    <XCircle size={16} />
                    Close Enquiry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEnquiries;
