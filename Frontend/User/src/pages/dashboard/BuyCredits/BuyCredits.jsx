import React, { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  History,
  Receipt,
  Loader2,
  Coins,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../../utils/api";
import { useAuth } from "../../../context/AuthContext";
import { useDashboard } from "../../../context/DashboardContext";
import { formatINR, formatDateTime } from "../../../utils/formatters";
import ConfirmDialog from "../../../components/ConfirmDialog";
import "./BuyCredits.css";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const statusBadgeClass = (status) => {
  switch (status) {
    case "SUCCESS":
      return "bc-badge-success";
    case "PENDING":
      return "bc-badge-pending";
    case "FAILED":
      return "bc-badge-failed";
    case "REFUNDED":
      return "bc-badge-refunded";
    default:
      return "bc-badge-pending";
  }
};

const actionLabel = (action) => {
  switch (action) {
    case "FREE_CREDIT_USED":
      return "Free Credit Used";
    case "PAID_CREDIT_USED":
      return "Paid Credit Used";
    case "PACKAGE_PURCHASED":
      return "Package Purchased";
    case "REJECTION_REFUND":
      return "Rejection Refund";
    case "ADMIN_ADJUSTMENT":
      return "Admin Adjustment";
    default:
      return action;
  }
};

const BuyCredits = () => {
  const { user } = useAuth();
  const { credits, setCredits, refreshDashboard } = useDashboard();

  const [packages, setPackages] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [creditHistory, setCreditHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPkgId, setProcessingPkgId] = useState(null);
  const [confirmPkg, setConfirmPkg] = useState(null);

  const fetchCreditData = useCallback(async () => {
    try {
      setLoading(true);
      const [pkgRes, creditRes, payRes, histRes] = await Promise.all([
        api.get("/user/listing-packages"),
        api.get("/user/listing-credits"),
        api.get("/user/payment-history"),
        api.get("/user/listing-credit-history"),
      ]);

      if (pkgRes.data?.success) setPackages(pkgRes.data.packages || []);
      if (creditRes.data?.success && creditRes.data.credits) {
        setCredits(creditRes.data.credits);
      }
      if (payRes.data?.success) setPurchases(payRes.data.purchases || []);
      if (histRes.data?.success) setCreditHistory(histRes.data.history || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load listing credits."
      );
    } finally {
      setLoading(false);
    }
  }, [setCredits]);

  useEffect(() => {
    fetchCreditData();
  }, [fetchCreditData]);

  const handleCheckout = async (pkg) => {
    setConfirmPkg(null);
    if (!pkg?._id) return;

    try {
      setProcessingPkgId(pkg._id);

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        toast.error("Unable to load Razorpay Checkout. Check your internet connection.");
        setProcessingPkgId(null);
        return;
      }

      const { data: orderData } = await api.post("/payment/create-order", {
        packageId: pkg._id,
      });

      if (!orderData?.success || !orderData.order?.id) {
        toast.error(orderData?.message || "Failed to initiate payment order.");
        setProcessingPkgId(null);
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency || "INR",
        name: "GearSwap",
        description: `${pkg.name} (${pkg.credits} Car Listing Credits)`,
        order_id: orderData.order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#ffc900",
        },
        handler: async (response) => {
          try {
            const { data: verifyRes } = await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes?.success) {
              toast.success(
                verifyRes.message ||
                  `Payment successful! ${pkg.credits} credits added.`
              );
              if (verifyRes.credits) {
                setCredits(verifyRes.credits);
              }
              await Promise.all([fetchCreditData(), refreshDashboard()]);
            } else {
              toast.error(
                verifyRes?.message || "Payment verification failed."
              );
            }
          } catch (verifyErr) {
            toast.error(
              verifyErr.response?.data?.message ||
                "Payment verification failed. Contact support if amount was debited."
            );
            await fetchCreditData();
          } finally {
            setProcessingPkgId(null);
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await api.post("/payment/failed", {
                razorpay_order_id: orderData.order.id,
                reason: "Checkout cancelled by user",
              });
            } catch {
              // ignore
            }
            toast.info("Payment cancelled. No credits were deducted or added.");
            setProcessingPkgId(null);
            fetchCreditData();
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (resp) => {
        try {
          await api.post("/payment/failed", {
            razorpay_order_id: orderData.order.id,
            reason:
              resp?.error?.description ||
              resp?.error?.reason ||
              "Payment failed",
          });
        } catch {
          // ignore
        }
        toast.error(
          resp?.error?.description ||
            "Payment failed. No credits were added. Please try again."
        );
        setProcessingPkgId(null);
        fetchCreditData();
      });

      rzp.open();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not start payment checkout."
      );
      setProcessingPkgId(null);
    }
  };

  return (
    <div className="bc-page">
      <div className="bc-header">
        <div>
          <span className="bc-kicker">SELLER CREDITS</span>
          <h1>Buy Listing Credits</h1>
          <p>
            Free credits are used first, followed by paid credits. Paid credits
            never expire.
          </p>
        </div>

        <button
          type="button"
          className="bc-refresh-btn"
          onClick={fetchCreditData}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "bc-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Current Credit Balance */}
      <div className="bc-balance-grid">
        <div className="bc-balance-card">
          <div className="bc-balance-icon bc-icon-dark">
            <Sparkles size={20} />
          </div>
          <div>
            <span className="bc-balance-label">Free Credits</span>
            <h2>{credits?.freeListingCredits ?? 0}</h2>
            <small>2 free credits on registration</small>
          </div>
        </div>

        <div className="bc-balance-card">
          <div className="bc-balance-icon bc-icon-dark">
            <CreditCard size={20} />
          </div>
          <div>
            <span className="bc-balance-label">Paid Credits</span>
            <h2>{credits?.paidListingCredits ?? 0}</h2>
            <small>Lifetime validity, no expiry</small>
          </div>
        </div>

        <div className="bc-balance-card bc-balance-highlight">
          <div className="bc-balance-icon bc-icon-yellow">
            <Coins size={20} />
          </div>
          <div>
            <span className="bc-balance-label">Total Available Credits</span>
            <h2>{credits?.totalAvailableCredits ?? 0}</h2>
            <small>
              Listings created: {credits?.totalListingsCreated ?? 0} • Packs
              bought: {credits?.totalPackagesPurchased ?? 0}
            </small>
          </div>
        </div>
      </div>

      {/* Available Packages */}
      <section className="bc-section">
        <div className="bc-section-head">
          <h2>Available Listing Packages</h2>
          <span className="bc-secure-pill">
            <ShieldCheck size={15} />
            Secured by Razorpay
          </span>
        </div>

        {loading && packages.length === 0 ? (
          <div className="bc-loading">
            <Loader2 size={24} className="bc-spin" />
            Loading packages...
          </div>
        ) : packages.length === 0 ? (
          <div className="bc-empty">No active listing packages available.</div>
        ) : (
          <div className="bc-packages-grid">
            {packages.map((pkg) => {
              const features =
                pkg.features && pkg.features.length > 0
                  ? pkg.features
                  : [
                      `${pkg.credits} Additional Car Listings`,
                      pkg.validity || "Lifetime Validity",
                      "No Expiry",
                      "Buy Multiple Times",
                    ];

              return (
                <div key={pkg._id} className="bc-package-card">
                  <div className="bc-package-top">
                    <span className="bc-pack-badge">BEST VALUE</span>
                    <h3>{pkg.name}</h3>
                    <p>
                      {pkg.description ||
                        "Unlock additional car listings on GearSwap."}
                    </p>
                  </div>

                  <div className="bc-package-price">
                    <strong>{formatINR(pkg.price)}</strong>
                    <span>one-time • {pkg.credits} listing credits</span>
                  </div>

                  <ul className="bc-package-features">
                    {features.map((feat) => (
                      <li key={feat}>
                        <CheckCircle2 size={16} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="bc-buy-btn"
                    disabled={processingPkgId === pkg._id}
                    onClick={() => setConfirmPkg(pkg)}
                  >
                    {processingPkgId === pkg._id ? (
                      <>
                        <Loader2 size={17} className="bc-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard size={17} />
                        Buy Now — {formatINR(pkg.price)}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment & Credit History */}
      <div className="bc-history-grid">
        <section className="bc-card">
          <div className="bc-card-head">
            <Receipt size={18} />
            <h2>Payment History</h2>
          </div>

          {purchases.length === 0 ? (
            <p className="bc-empty-text">No package purchases yet.</p>
          ) : (
            <div className="bc-table-wrap">
              <table className="bc-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Amount</th>
                    <th>Order ID</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <strong>{p.packageName || p.package?.name}</strong>
                        <small className="bc-sub">
                          +{p.creditsAdded || p.package?.credits || 0} credits
                        </small>
                      </td>
                      <td>{formatINR(p.amount)}</td>
                      <td className="bc-mono">{p.razorpayOrderId}</td>
                      <td>
                        <span
                          className={`bc-badge ${statusBadgeClass(
                            p.paymentStatus
                          )}`}
                        >
                          {p.paymentStatus}
                        </span>
                      </td>
                      <td>{formatDateTime(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bc-card">
          <div className="bc-card-head">
            <History size={18} />
            <h2>Credit Usage History</h2>
          </div>

          {creditHistory.length === 0 ? (
            <p className="bc-empty-text">No credit activity recorded yet.</p>
          ) : (
            <div className="bc-audit-list">
              {creditHistory.map((item) => (
                <div key={item._id} className="bc-audit-item">
                  <div className="bc-audit-info">
                    <strong>{actionLabel(item.action)}</strong>
                    <p>{item.description}</p>
                    <small>{formatDateTime(item.createdAt)}</small>
                  </div>
                  <span
                    className={`bc-delta ${
                      item.credits > 0 ? "bc-delta-plus" : "bc-delta-minus"
                    }`}
                  >
                    {item.credits > 0 ? `+${item.credits}` : item.credits}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmPkg)}
        title="Confirm Package Purchase"
        message={
          confirmPkg
            ? `You are about to purchase ${confirmPkg.name} for ${formatINR(
                confirmPkg.price
              )} to receive ${
                confirmPkg.credits
              } lifetime listing credits via Razorpay.`
            : ""
        }
        confirmText={
          confirmPkg ? `Proceed to Pay ${formatINR(confirmPkg.price)}` : "Proceed"
        }
        cancelText="Cancel"
        variant="warning"
        onConfirm={() => handleCheckout(confirmPkg)}
        onCancel={() => setConfirmPkg(null)}
      />
    </div>
  );
};

export default BuyCredits;
