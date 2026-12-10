import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  MessageSquare,
  Phone,
  Mail,
  CalendarDays,
  Eye,
  Trash2,
  X,
} from "lucide-react";
import { adminRequest, formatDate, formatINR } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";
import CustomSelect from "../../components/CustomSelect";
import "./ManageEnquiries.css";

const ManageEnquiries = () => {
  const toast = useAdminToast();
  const [activeTab, setActiveTab] = useState("enquiries"); // enquiries | contacts

  // Car Enquiries state
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Contact Messages state
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactSearch, setContactSearch] = useState("");
  const [contactStatus, setContactStatus] = useState("All");
  const [selectedContact, setSelectedContact] = useState(null);
  const [deleteContactTarget, setDeleteContactTarget] = useState(null);

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort,
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (dateFilter) params.set("date", dateFilter);

      const res = await adminRequest(`/admin/enquiries?${params.toString()}`);
      setEnquiries(res.enquiries || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (err) {
      toast?.error(err.message || "Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, statusFilter, dateFilter]);

  const fetchContacts = useCallback(async () => {
    try {
      setContactsLoading(true);
      const params = new URLSearchParams({ limit: "30" });
      if (contactSearch.trim()) params.set("search", contactSearch.trim());
      if (contactStatus !== "All") params.set("status", contactStatus);

      const res = await adminRequest(`/admin/contacts?${params.toString()}`);
      setContacts(res.contacts || []);
    } catch (err) {
      toast?.error(err.message || "Failed to load contact messages.");
    } finally {
      setContactsLoading(false);
    }
  }, [contactSearch, contactStatus]);

  useEffect(() => {
    if (activeTab === "enquiries") {
      fetchEnquiries();
    } else {
      fetchContacts();
    }
  }, [activeTab, fetchEnquiries, fetchContacts]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await adminRequest(`/admin/enquiries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast?.success(`Enquiry marked as ${status}.`);
      if (selectedEnquiry?._id === id) setSelectedEnquiry(res.enquiry);
      fetchEnquiries();
    } catch (err) {
      toast?.error(err.message || "Failed to update status.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminRequest(`/admin/enquiries/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast?.success("Enquiry deleted.");
      setDeleteTarget(null);
      fetchEnquiries();
    } catch (err) {
      toast?.error(err.message || "Failed to delete enquiry.");
    }
  };

  const handleContactStatusChange = async (id, status) => {
    try {
      const res = await adminRequest(`/admin/contacts/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast?.success(`Contact marked as ${status}.`);
      if (selectedContact?._id === id) setSelectedContact(res.contact);
      fetchContacts();
    } catch (err) {
      toast?.error(err.message || "Failed to update contact status.");
    }
  };

  const handleDeleteContact = async () => {
    if (!deleteContactTarget) return;
    try {
      await adminRequest(`/admin/contacts/${deleteContactTarget._id}`, {
        method: "DELETE",
      });
      toast?.success("Contact message deleted.");
      setDeleteContactTarget(null);
      fetchContacts();
    } catch (err) {
      toast?.error(err.message || "Failed to delete contact message.");
    }
  };

  return (
    <div className="manage-enquiries-page">
      <div className="manage-enquiries-header">
        <div>
          <span className="manage-subtitle">COMMUNICATIONS</span>
          <h1>Manage Enquiries & Contact Messages</h1>
          <p>Monitor buyer-to-seller enquiries and public Contact Us messages.</p>
        </div>
      </div>

      {/* SECTION TABS */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "18px", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => setActiveTab("enquiries")}
          style={{
            padding: "10px 18px",
            borderRadius: "10px",
            border: "1px solid rgba(8,9,11,0.14)",
            background: activeTab === "enquiries" ? "#08090b" : "#fff",
            color: activeTab === "enquiries" ? "#ffc900" : "#08090b",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Car Enquiries
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("contacts")}
          style={{
            padding: "10px 18px",
            borderRadius: "10px",
            border: "1px solid rgba(8,9,11,0.14)",
            background: activeTab === "contacts" ? "#08090b" : "#fff",
            color: activeTab === "contacts" ? "#ffc900" : "#08090b",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Contact Form Messages
        </button>
      </div>

      {activeTab === "enquiries" ? (
        <>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
            <div
              style={{
                flex: 1,
                minWidth: "220px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#fff",
                padding: "10px 14px",
                borderRadius: "10px",
                border: "1px solid rgba(8,9,11,0.12)",
              }}
            >
              <Search size={17} />
              <input
                type="text"
                placeholder="Search by buyer, seller, or car..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{ border: "none", outline: "none", width: "100%" }}
              />
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(8,9,11,0.12)", background: "#fff" }}
            />

            <CustomSelect
              compact
              value={sort}
              onChange={setSort}
              ariaLabel="Sort enquiries"
              options={[
                { value: "newest", label: "Newest First" },
                { value: "oldest", label: "Oldest First" },
              ]}
            />
          </div>

          <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
            {["All", "New", "Responded", "Closed"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setStatusFilter(f);
                  setPage(1);
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: "999px",
                  border: "1px solid rgba(8,9,11,0.12)",
                  background: statusFilter === f ? "#08090b" : "#fff",
                  color: statusFilter === f ? "#ffc900" : "#08090b",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {loading ? (
            <p>Loading enquiries...</p>
          ) : enquiries.length === 0 ? (
            <div style={{ background: "#fff", padding: "40px", borderRadius: "16px", textAlign: "center" }}>
              <MessageSquare size={36} />
              <h3>No enquiries found</h3>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {enquiries.map((enq) => (
                <div
                  key={enq._id}
                  style={{
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "18px",
                    boxShadow: "0 6px 18px rgba(8,9,11,0.06)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: 1, minWidth: "240px" }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "6px" }}>
                      <h3 style={{ margin: 0 }}>{enq.car?.name || "Vehicle"}</h3>
                      <span style={{ fontSize: "12px", fontWeight: 700, padding: "3px 10px", borderRadius: "999px", background: "#f5f3ef" }}>
                        {enq.status}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 8px", color: "#444" }}>"{enq.message}"</p>
                    <div style={{ fontSize: "12.5px", color: "#666", display: "flex", gap: "14px", flexWrap: "wrap" }}>
                      <span>Buyer: <strong>{enq.buyer?.name || enq.buyerName}</strong></span>
                      <span>Seller: <strong>{enq.seller?.name || "Seller"}</strong></span>
                      <span><Phone size={12} /> {enq.buyer?.phone || enq.buyerPhone}</span>
                      <span><CalendarDays size={12} /> {formatDate(enq.createdAt)}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(enq)}
                      style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #ddd", background: "#f5f3ef", cursor: "pointer" }}
                    >
                      <Eye size={14} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(enq)}
                      style={{ padding: "8px 10px", borderRadius: "8px", border: "none", background: "#dc2626", color: "#fff", cursor: "pointer" }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "20px" }}>
              <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
            <div
              style={{
                flex: 1,
                minWidth: "220px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#fff",
                padding: "10px 14px",
                borderRadius: "10px",
                border: "1px solid rgba(8,9,11,0.12)",
              }}
            >
              <Search size={17} />
              <input
                type="text"
                placeholder="Search contact messages by name, email, or subject..."
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                style={{ border: "none", outline: "none", width: "100%" }}
              />
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["All", "New", "In Progress", "Resolved"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setContactStatus(st)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "999px",
                    border: "1px solid rgba(8,9,11,0.12)",
                    background: contactStatus === st ? "#08090b" : "#fff",
                    color: contactStatus === st ? "#ffc900" : "#08090b",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {contactsLoading ? (
            <p>Loading contact messages...</p>
          ) : contacts.length === 0 ? (
            <div style={{ background: "#fff", padding: "40px", borderRadius: "16px", textAlign: "center" }}>
              <MessageSquare size={36} />
              <h3>No contact messages found</h3>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {contacts.map((c) => (
                <div
                  key={c._id}
                  style={{
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "18px",
                    boxShadow: "0 6px 18px rgba(8,9,11,0.06)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: 1, minWidth: "240px" }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "6px" }}>
                      <h3 style={{ margin: 0 }}>{c.subject}</h3>
                      <span style={{ fontSize: "12px", fontWeight: 700, padding: "3px 10px", borderRadius: "999px", background: "#ffc900", color: "#08090b" }}>
                        {c.status}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 8px", color: "#444" }}>"{c.message}"</p>
                    <div style={{ fontSize: "12.5px", color: "#666", display: "flex", gap: "14px", flexWrap: "wrap" }}>
                      <span><strong>{c.name}</strong></span>
                      <span><Mail size={12} /> {c.email}</span>
                      {c.phone && <span><Phone size={12} /> {c.phone}</span>}
                      <span><CalendarDays size={12} /> {formatDate(c.createdAt)}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => setSelectedContact(c)}
                      style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #ddd", background: "#f5f3ef", cursor: "pointer" }}
                    >
                      <Eye size={14} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteContactTarget(c)}
                      style={{ padding: "8px 10px", borderRadius: "8px", border: "none", background: "#dc2626", color: "#fff", cursor: "pointer" }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Enquiry Modal */}
      {selectedEnquiry && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "520px", width: "100%", padding: "24px", position: "relative" }}>
            <button type="button" onClick={() => setSelectedEnquiry(null)} style={{ position: "absolute", top: "14px", right: "14px", border: "none", background: "#f5f3ef", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={16} /></button>
            <h2>{selectedEnquiry.car?.name}</h2>
            {selectedEnquiry.car?.price && <p><strong>{formatINR(selectedEnquiry.car.price)}</strong></p>}
            <p><strong>Buyer:</strong> {selectedEnquiry.buyer?.name || selectedEnquiry.buyerName} ({selectedEnquiry.buyer?.email || selectedEnquiry.buyerEmail})</p>
            <p><strong>Seller:</strong> {selectedEnquiry.seller?.name} ({selectedEnquiry.seller?.email})</p>
            <p><strong>Message:</strong> {selectedEnquiry.message}</p>
            {selectedEnquiry.responseMessage && <p><strong>Seller Response:</strong> {selectedEnquiry.responseMessage}</p>}
            <div style={{ display: "flex", gap: "8px", marginTop: "16px", flexWrap: "wrap" }}>
              {["New", "Responded", "Closed"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(selectedEnquiry._id, st)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: selectedEnquiry.status === st ? "#08090b" : "#ffc900",
                    color: selectedEnquiry.status === st ? "#ffc900" : "#08090b",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Mark {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {selectedContact && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "520px", width: "100%", padding: "24px", position: "relative" }}>
            <button type="button" onClick={() => setSelectedContact(null)} style={{ position: "absolute", top: "14px", right: "14px", border: "none", background: "#f5f3ef", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={16} /></button>
            <h2>{selectedContact.subject}</h2>
            <p><strong>From:</strong> {selectedContact.name} ({selectedContact.email})</p>
            {selectedContact.phone && <p><strong>Phone:</strong> {selectedContact.phone}</p>}
            <p><strong>Date:</strong> {formatDate(selectedContact.createdAt)}</p>
            <p><strong>Message:</strong> {selectedContact.message}</p>
            <div style={{ display: "flex", gap: "8px", marginTop: "16px", flexWrap: "wrap" }}>
              {["New", "In Progress", "Resolved"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleContactStatusChange(selectedContact._id, st)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: selectedContact.status === st ? "#08090b" : "#ffc900",
                    color: selectedContact.status === st ? "#ffc900" : "#08090b",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Mark {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Enquiry Modal */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "400px", width: "100%", padding: "24px" }}>
            <h3>Delete Enquiry</h3>
            <p>Are you sure you want to delete this enquiry?</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" onClick={handleDelete} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px" }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Contact Modal */}
      {deleteContactTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "400px", width: "100%", padding: "24px" }}>
            <h3>Delete Contact Message</h3>
            <p>Are you sure you want to delete this message from "{deleteContactTarget.name}"?</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" onClick={() => setDeleteContactTarget(null)}>Cancel</button>
              <button type="button" onClick={handleDeleteContact} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEnquiries;
