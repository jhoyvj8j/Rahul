import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { serverUrl } from '../App';
import { IoIosArrowRoundBack } from "react-icons/io";
import DeliveryBoyTracking from '../components/DeliveryBoyTracking';
import { useSelector } from 'react-redux';
import {
  FiMapPin,
  FiPackage,
  FiPhone,
  FiUser,
  FiTruck,
  FiCheckCircle,
  FiNavigation,
  FiLayers,
  FiClock,
  FiClipboard,
  FiCheckSquare,
  FiSquare,
  FiRefreshCw,
  FiCopy,
  FiCheck,
  FiCalendar,
  FiCreditCard,
  FiHome,
  FiChevronDown,
  FiAlertCircle,
} from 'react-icons/fi';

/*
  Soni Tiles palette
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

// Checklist shown to the customer when the tile shipment reaches the site
const UNLOADING_CHECKLIST = [
  "Count all tile boxes against your order",
  "Match the batch / shade number printed on every box",
  "Open one box and check for broken or chipped tiles",
  "Take a photo of any damage before the driver leaves",
];

// Tracking stages (UI only, backend status values unchanged)
const STAGES = [
  { key: "confirmed", label: "Order Confirmed", sub: "Showroom accepted your order", icon: FiCheckCircle },
  { key: "preparing", label: "Packing & Loading", sub: "Tile boxes packed for dispatch", icon: FiPackage },
  { key: "out of delivery", label: "Out for Delivery", sub: "Truck on the way to your site", icon: FiTruck },
  { key: "delivered", label: "Delivered at Site", sub: "Boxes unloaded at your site", icon: FiHome },
];

// ---------- Date helpers (user's own local time) ----------
function toValidDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function formatDateTime(value) {
  const d = toValidDate(value);
  if (!d) return "";
  const datePart = d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${datePart}, ${timePart}`;
}

function formatTime(value, withSeconds = false) {
  const d = toValidDate(value);
  if (!d) return "";
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: true
  });
}

function timeAgo(value, now) {
  const d = toValidDate(value);
  if (!d) return "";
  const sec = Math.max(0, Math.floor((now - d.getTime()) / 1000));
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec} sec ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const day = Math.floor(hr / 24);
  return `${day} day${day > 1 ? "s" : ""} ago`;
}

// Small self-ticking components, so the map does not re-render every second
function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col items-end leading-tight">
      <span className="font-mono text-sm md:text-base font-extrabold text-white tabular-nums">
        {formatTime(now, true)}
      </span>
      <span className="text-[10px] md:text-[11px] font-semibold text-[#E8D9B5]/80">
        {now.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}
      </span>
    </div>
  );
}

function TimeAgo({ value }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  const text = timeAgo(value, now);
  return text ? <>{text}</> : null;
}

function TrackOrderPage() {
  const { orderId } = useParams();
  const [currentOrder, setCurrentOrder] = useState();
  const [liveLocations, setLiveLocations] = useState({});
  // UI only state
  const [checked, setChecked] = useState({});
  const [lastPing, setLastPing] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);
  const [copied, setCopied] = useState(false);
  const [openItems, setOpenItems] = useState({});
  const navigate = useNavigate();

  const socket = useSelector(state => state.user.socket);

  const toggleCheck = (key) =>
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));

  const toggleItems = (key) =>
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }));

  // 🔹 Get order details (same API call)
  const handleGetOrder = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/order/get-order-by-id/${orderId}`,
        { withCredentials: true }
      );
      setCurrentOrder(result.data);
      setLoadError(false);
      setLastFetched(new Date());
    } catch (error) {
      console.log(error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await handleGetOrder();
    setRefreshing(false);
  };

  // 🔥 SOCKET LISTENER (same event, same data shape)
  useEffect(() => {
    if (!socket) {
      console.log("Socket not ready yet");
      return;
    }

    const handleLocationUpdate = ({ deliveryBoyId, latitude, longitude }) => {
      setLiveLocations(prev => ({
        ...prev,
        [deliveryBoyId]: {
          lat: latitude,
          lon: longitude
        }
      }));
      // UI only: remember when this location came in
      setLastPing(prev => ({ ...prev, [deliveryBoyId]: new Date() }));
    };

    socket.on('updateDeliveryLocation', handleLocationUpdate);

    return () => {
      socket.off('updateDeliveryLocation', handleLocationUpdate);
    };
  }, [socket]);

  // 🔹 Fetch order when page loads
  useEffect(() => {
    setLoading(true);
    handleGetOrder();
  }, [orderId]);

  // Copy order id with fallback
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const shortId = orderId ? String(orderId).slice(-8).toUpperCase() : "";

  const handleCopyId = async () => {
    if (!orderId) return;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(String(orderId));
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = String(orderId);
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) setCopied(true);
  };

  const shopOrders = Array.isArray(currentOrder?.shopOrders) ? currentOrder.shopOrders : [];
  const orderTotal =
    shopOrders.reduce((sum, s) => sum + (Number(s?.subtotal) || 0), 0) ||
    Number(currentOrder?.totalAmount) || 0;
  const paymentLabel =
    currentOrder?.paymentMethod === "cod"
      ? "Pay on Delivery"
      : currentOrder?.payment
        ? "Paid Online"
        : currentOrder ? "Payment Pending" : "";

  return (
    <div className="w-full min-h-screen bg-[#FAF8F4] pb-20 text-[#1A1B1F] antialiased selection:bg-[#D4A840]/30">

      {/* ===== STICKY TOP BAR ===== */}
      <div className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#1A1B1F] via-[#26272C] to-[#1A1B1F] border-b-2 border-[#B8862B] shadow-lg">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="p-2 bg-white/10 hover:bg-[#D4A840] text-white hover:text-[#1A1B1F] rounded-xl transition-all duration-300 group cursor-pointer active:scale-95 flex-shrink-0"
              title="Back to Home"
              aria-label="Back to Home"
            >
              <IoIosArrowRoundBack
                size={24}
                className="transform group-hover:-translate-x-1 transition-transform"
              />
            </button>
            <div className="min-w-0">
              <h1 className="text-base md:text-xl font-extrabold tracking-tight text-white leading-none truncate">
                Track <span className="text-[#D4A840]">Tile Dispatch</span>
              </h1>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[11px] font-semibold text-[#E8D9B5]/80">
                  Order <span className="font-mono font-bold text-[#E8D9B5]">#{shortId}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  aria-label="Copy order id"
                  className={`inline-flex items-center gap-1 text-[10px] font-bold rounded px-1.5 py-0.5 border transition-all cursor-pointer ${
                    copied
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-[#D4A840]/50 text-[#D4A840] hover:bg-[#D4A840] hover:text-[#1A1B1F]"
                  }`}
                >
                  {copied ? <FiCheck size={10} /> : <FiCopy size={10} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          <LiveClock />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 pt-5 flex flex-col gap-5">

        {/* ===== LOADING ===== */}
        {loading && !currentOrder && (
          <div className="flex flex-col gap-4">
            {[0, 1].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-[#E8D9B5] p-5 animate-pulse">
                <div className="h-4 w-40 bg-[#EFE7DA] rounded" />
                <div className="h-3 w-64 bg-[#EFE7DA] rounded mt-3" />
                <div className="h-12 w-full bg-[#EFE7DA] rounded-xl mt-5" />
                <div className="h-3 w-52 bg-[#EFE7DA] rounded mt-5" />
              </div>
            ))}
          </div>
        )}

        {/* ===== ERROR ===== */}
        {!loading && loadError && !currentOrder && (
          <div className="bg-white rounded-2xl border border-red-200 p-8 flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
              <FiAlertCircle size={24} />
            </span>
            <p className="font-extrabold text-[#1A1B1F]">Could not load this order</p>
            <p className="text-sm text-slate-500">Please check your internet and try again.</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A1B1F] text-[#D4A840] text-sm font-extrabold hover:bg-black active:scale-95 transition-all cursor-pointer"
            >
              <FiRefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Try again
            </button>
          </div>
        )}

        {/* ===== ORDER SUMMARY ===== */}
        {currentOrder && (
          <div className="bg-white rounded-2xl border border-[#E8D9B5] shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-[#E8D9B5]">
              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FiCalendar size={11} /> Ordered on
                </p>
                <p className="text-xs md:text-sm font-extrabold text-[#1A1B1F] mt-1">
                  {formatDateTime(currentOrder?.createdAt) || "N/A"}
                </p>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FiCreditCard size={11} /> Payment
                </p>
                <p className="text-xs md:text-sm font-extrabold text-[#1A1B1F] mt-1">{paymentLabel || "N/A"}</p>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FiLayers size={11} /> Shipments
                </p>
                <p className="text-xs md:text-sm font-extrabold text-[#1A1B1F] mt-1">
                  {shopOrders.length} {shopOrders.length === 1 ? "showroom" : "showrooms"}
                </p>
              </div>
              <div className="p-4 bg-[#FBF6EC]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Order total</p>
                <p className="text-base md:text-lg font-extrabold text-[#1A1B1F] mt-0.5">
                  ₹{orderTotal.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#FAF8F4] border-t border-[#E8D9B5]">
              <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                <FiClock size={11} className="text-[#B8862B]" />
                Status updated {lastFetched ? <TimeAgo value={lastFetched} /> : "—"}
                {lastFetched && <span className="text-slate-400">({formatTime(lastFetched, true)})</span>}
              </p>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B8862B] hover:text-[#1A1B1F] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <FiRefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
                {refreshing ? "Refreshing..." : "Refresh status"}
              </button>
            </div>
          </div>
        )}

        {/* ===== SHOP ORDERS ===== */}
        {shopOrders.map((shopOrder, index) => {
          const isDelivered = shopOrder?.status === "delivered";
          const hasRider = Boolean(shopOrder?.assignedDeliveryBoy);
          const orderKey = shopOrder?._id || index;

          // Stage index: from backend status, with rider as a fallback signal
          const statusIdx = STAGES.findIndex((s) => s.key === String(shopOrder?.status || "").toLowerCase());
          let stageIdx = statusIdx === -1 ? 0 : statusIdx;
          if (isDelivered) stageIdx = 3;
          else if (hasRider && stageIdx < 2) stageIdx = 2;

          // Truck position on the road
          const truckPercent = [6, 30, 62, 94][stageIdx];

          const deliveredOn = shopOrder?.deliveredAt || (isDelivered ? shopOrder?.updatedAt : null);
          const riderId = shopOrder?.assignedDeliveryBoy?._id;
          const riderPing = riderId ? lastPing[riderId] : null;

          const items = Array.isArray(shopOrder?.shopOrderItems) ? shopOrder.shopOrderItems : [];
          const itemsOpen = openItems[orderKey] !== false; // open by default

          const checkedCount = UNLOADING_CHECKLIST.filter(
            (_, i) => checked[`${orderKey}-${i}`]
          ).length;
          const checkPercent = Math.round((checkedCount / UNLOADING_CHECKLIST.length) * 100);

          const roadText = isDelivered
            ? "Reached your site"
            : stageIdx === 2
              ? "Truck on the way"
              : stageIdx === 1
                ? "Packing & loading"
                : "Order confirmed";

          return (
            <div
              className="bg-white rounded-2xl shadow-sm border border-[#E8D9B5] flex flex-col relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-[#B8862B]/10"
              key={orderKey}
            >
              {/* Top Accent Bar */}
              <div
                className={`h-1.5 ${
                  isDelivered
                    ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                    : "bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#B8862B]"
                }`}
              />

              {/* Showroom Header & Status Badge */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 md:px-6 py-4 border-b border-[#E8D9B5] bg-gradient-to-r from-[#FBF6EC] to-white">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#1A1B1F] text-[#D4A840] flex items-center justify-center font-extrabold flex-shrink-0">
                    {(shopOrder?.shop?.name || "S").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Shipment {index + 1} · Dispatched from
                    </p>
                    <h2 className="text-base md:text-lg font-extrabold tracking-tight text-[#1A1B1F] truncate">
                      {shopOrder?.shop?.name || "Showroom"}
                    </h2>
                  </div>
                </div>

                {isDelivered ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                    <FiCheckCircle size={13} />
                    Delivered at Site
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 bg-[#FBF3DF] text-[#8A6420] rounded-full border border-[#E8D9B5]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A840] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B8862B]"></span>
                    </span>
                    {STAGES[stageIdx].label}
                  </span>
                )}
              </div>

              <div className="p-5 md:p-6 flex flex-col gap-5">

                {/* Delivered banner with real date */}
                {isDelivered && (
                  <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                    <span className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                      <FiCheckCircle size={20} />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-emerald-800">Your tiles have been delivered</p>
                      {deliveredOn && (
                        <p className="text-xs font-semibold text-emerald-700">{formatDateTime(deliveredOn)}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Truck road tracker */}
                <div className="bg-[#FAF8F4] border border-[#E8D9B5] rounded-xl px-4 pt-4 pb-3">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                    <span className="flex items-center gap-1"><FiLayers size={10} /> Showroom</span>
                    <span className={isDelivered ? "text-emerald-600" : "text-[#B8862B]"}>{roadText}</span>
                    <span className="flex items-center gap-1">Your Site <FiMapPin size={10} /></span>
                  </div>

                  <div className="relative h-12">
                    <div className="absolute left-0 right-0 top-1/2 border-t-2 border-dashed border-[#E8D9B5]" />
                    <div
                      className={`absolute left-0 top-1/2 h-1 -mt-0.5 rounded-full ${
                        isDelivered ? "bg-emerald-500" : "bg-gradient-to-r from-[#B8862B] to-[#D4A840]"
                      }`}
                      style={{
                        width: `${truckPercent}%`,
                        transition: 'width 1s cubic-bezier(0.4, 0.2, 0.2, 1)'
                      }}
                    />
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#1A1B1F] border-2 border-white shadow" />
                    <span
                      className={`absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow ${
                        isDelivered ? "bg-emerald-500" : "bg-[#E8D9B5]"
                      }`}
                    />
                    <div
                      className={`absolute top-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 ${
                        isDelivered
                          ? "bg-emerald-500 text-white border-emerald-200"
                          : "bg-[#1A1B1F] text-[#D4A840] border-[#D4A840]"
                      }`}
                      style={{
                        left: `${truckPercent}%`,
                        transform: 'translate(-50%, -50%)',
                        transition: 'left 1s cubic-bezier(0.4, 0.2, 0.2, 1)'
                      }}
                    >
                      {isDelivered ? <FiCheckCircle size={18} /> : <FiTruck size={18} className={stageIdx === 2 ? "animate-bounce" : ""} />}
                    </div>
                  </div>
                </div>

                {/* Amazon style vertical timeline with real dates */}
                <div className="rounded-xl border border-[#E8D9B5] p-4 md:p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                    <FiClock size={12} className="text-[#B8862B]" /> Shipment timeline
                  </p>
                  <ol className="flex flex-col">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= stageIdx;
                      const isCurrent = idx === stageIdx && !isDelivered;
                      const isLast = idx === STAGES.length - 1;
                      const StageIcon = stage.icon;

                      let when = "";
                      if (idx === 0) when = formatDateTime(currentOrder?.createdAt);
                      if (idx === 3 && isDelivered) when = formatDateTime(deliveredOn);
                      if (idx === 2 && done && riderPing) when = `Live location ${formatTime(riderPing, true)}`;

                      return (
                        <li key={stage.key} className="flex gap-3.5">
                          <div className="flex flex-col items-center">
                            <span
                              className={`relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                                done
                                  ? (isDelivered
                                      ? "bg-emerald-500 border-emerald-500 text-white"
                                      : "bg-[#B8862B] border-[#B8862B] text-white")
                                  : "bg-white border-[#E8D9B5] text-slate-300"
                              } ${isCurrent ? "ring-4 ring-[#D4A840]/30" : ""}`}
                            >
                              {isCurrent && (
                                <span className="absolute inset-0 rounded-full animate-ping bg-[#D4A840]/40"></span>
                              )}
                              <StageIcon size={14} className="relative" />
                            </span>
                            {!isLast && (
                              <span
                                className={`w-0.5 flex-1 min-h-[28px] my-1 rounded-full ${
                                  idx < stageIdx ? (isDelivered ? "bg-emerald-500" : "bg-[#B8862B]") : "bg-[#E8D9B5]"
                                }`}
                              />
                            )}
                          </div>
                          <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
                            <p className={`text-sm leading-tight ${done ? "font-extrabold text-[#1A1B1F]" : "font-semibold text-slate-400"}`}>
                              {stage.label}
                              {isCurrent && (
                                <span className="ml-2 align-middle text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#D4A840] text-[#1A1B1F]">
                                  NOW
                                </span>
                              )}
                            </p>
                            <p className={`text-xs mt-0.5 ${done ? "text-slate-500" : "text-slate-300"}`}>{stage.sub}</p>
                            {when && (
                              <p className="text-[11px] font-semibold text-[#B8862B] mt-1">{when}</p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Items & address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E8D9B5] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleItems(orderKey)}
                      aria-expanded={itemsOpen}
                      className="w-full flex items-center justify-between px-4 py-3 bg-[#FAF8F4] hover:bg-[#FBF3DF] transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <FiPackage className="text-[#B8862B]" size={14} /> Tile designs ({items.length})
                      </span>
                      <FiChevronDown
                        size={16}
                        className={`text-[#B8862B] transition-transform duration-300 ${itemsOpen ? "rotate-0" : "-rotate-90"}`}
                      />
                    </button>
                    <div
                      className="grid transition-all duration-300"
                      style={{ gridTemplateRows: itemsOpen ? "1fr" : "0fr" }}
                    >
                      <div className="overflow-hidden min-h-0">
                        <ul className="divide-y divide-[#E8D9B5]/70">
                          {items.map((i, idx) => {
                            const name = i?.name || i?.item?.name || "Tile design";
                            const image = i?.item?.image || i?.image;
                            return (
                              <li key={i?._id || idx} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FDFBF7] transition-colors">
                                {image ? (
                                  <img src={image} alt={name} className="w-10 h-10 rounded-md object-cover border border-[#E8D9B5] flex-shrink-0" loading="lazy" />
                                ) : (
                                  <span className="w-10 h-10 rounded-md bg-[#EFE7DA] text-[#B8862B] flex items-center justify-center flex-shrink-0">
                                    <FiLayers size={16} />
                                  </span>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-[#1A1B1F] truncate">{name}</p>
                                  {i?.quantity ? (
                                    <p className="text-[11px] text-slate-500">
                                      {i.quantity} {i.quantity > 1 ? "Boxes" : "Box"}
                                      {i?.price ? ` · ₹${i.price}` : ""}
                                    </p>
                                  ) : null}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 border-t border-[#E8D9B5] bg-white">
                      <span className="text-xs font-semibold text-slate-500">Shipment total</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#1A1B1F] text-[#D4A840] font-extrabold text-sm">
                        ₹{(Number(shopOrder?.subtotal) || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E8D9B5] p-4 flex flex-col gap-2">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <FiMapPin className="text-[#B8862B]" size={14} /> Delivery site address
                    </p>
                    <p className="text-sm font-semibold text-[#1A1B1F] leading-relaxed">
                      {currentOrder?.deliveryAddress?.text || "Address not available"}
                    </p>
                  </div>
                </div>

                {/* Delivery partner card */}
                {!isDelivered && (
                  <div className="bg-gradient-to-br from-[#1A1B1F] to-[#26272C] text-white rounded-xl p-4 md:p-5 border border-[#B8862B]/40 shadow-md">
                    {shopOrder?.assignedDeliveryBoy ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative w-12 h-12 rounded-full bg-[#D4A840] text-[#1A1B1F] flex items-center justify-center font-extrabold text-lg flex-shrink-0">
                            {shopOrder.assignedDeliveryBoy.fullName
                              ? String(shopOrder.assignedDeliveryBoy.fullName).charAt(0).toUpperCase()
                              : <FiUser size={22} />}
                            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#1A1B1F]" />
                          </div>
                          <div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D4A840] uppercase tracking-widest">
                              <FiNavigation size={10} /> Your delivery partner
                            </span>
                            <p className="text-base font-extrabold text-white mt-0.5">
                              {shopOrder.assignedDeliveryBoy.fullName || "Delivery partner"}
                            </p>
                            <p className="text-[11px] text-[#E8D9B5]/70">
                              {riderPing ? (
                                <>Location updated <TimeAgo value={riderPing} /></>
                              ) : (
                                "Carrying your tile shipment to site"
                              )}
                            </p>
                          </div>
                        </div>

                        {shopOrder.assignedDeliveryBoy.mobile && (
                          <a
                            href={`tel:${shopOrder.assignedDeliveryBoy.mobile}`}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D4A840] hover:bg-[#B8862B] text-[#1A1B1F] text-xs font-extrabold rounded-lg uppercase tracking-wider shadow-md transition-all active:scale-95"
                          >
                            <FiPhone size={14} />
                            Call Driver
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="py-1 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-[#D4A840]/15 text-[#D4A840] border border-[#D4A840]/30">
                            <FiClock size={18} className="animate-spin" style={{ animationDuration: '3s' }} />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-white">
                              Assigning nearest delivery vehicle...
                            </p>
                            <p className="text-[11px] text-[#E8D9B5]/70">
                              Your tile boxes are ready for loading at the showroom
                            </p>
                          </div>
                        </div>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D4A840] animate-ping flex-shrink-0" />
                      </div>
                    )}
                  </div>
                )}

                {/* Live map (same component, same data) */}
                {shopOrder?.assignedDeliveryBoy &&
                  !isDelivered &&
                  currentOrder?.deliveryAddress && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-extrabold text-[#1A1B1F] flex items-center gap-1.5">
                          <FiNavigation size={13} className="text-[#B8862B]" />
                          Live GPS map
                        </span>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1.5">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          {riderPing ? <>Updated <TimeAgo value={riderPing} /></> : "Waiting for live location"}
                        </span>
                      </div>
                      <div className="w-full rounded-xl overflow-hidden border-2 border-[#E8D9B5] shadow-md">
                        <DeliveryBoyTracking
                          data={{
                            deliveryBoyLocation:
                              liveLocations[shopOrder.assignedDeliveryBoy._id] ||
                              (shopOrder.assignedDeliveryBoy.location?.coordinates
                                ? {
                                    lat: shopOrder.assignedDeliveryBoy.location.coordinates[1],
                                    lon: shopOrder.assignedDeliveryBoy.location.coordinates[0]
                                  }
                                : {
                                    lat: currentOrder.deliveryAddress.latitude,
                                    lon: currentOrder.deliveryAddress.longitude
                                  }),
                            customerLocation: {
                              lat: currentOrder.deliveryAddress.latitude,
                              lon: currentOrder.deliveryAddress.longitude
                            }
                          }}
                        />
                      </div>
                    </div>
                  )}

                {/* Site unloading checklist */}
                {!isDelivered && (
                  <div className="bg-[#FBF6EC] border border-[#E8D9B5] rounded-xl p-4 md:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-extrabold text-[#1A1B1F] uppercase tracking-wider flex items-center gap-2">
                        <FiClipboard className="text-[#B8862B]" size={15} />
                        Check before you accept
                      </p>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#1A1B1F] text-[#D4A840]">
                        {checkedCount}/{UNLOADING_CHECKLIST.length}
                      </span>
                    </div>

                    <div className="mt-3 h-1.5 rounded-full bg-white overflow-hidden border border-[#E8D9B5]">
                      <div
                        className={`h-full rounded-full ${checkPercent === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-[#B8862B] to-[#D4A840]"}`}
                        style={{ width: `${checkPercent}%`, transition: 'width 0.4s ease' }}
                      />
                    </div>

                    <div className="flex flex-col gap-2 mt-3">
                      {UNLOADING_CHECKLIST.map((text, i) => {
                        const key = `${orderKey}-${i}`;
                        const isChecked = !!checked[key];
                        return (
                          <button
                            type="button"
                            key={key}
                            onClick={() => toggleCheck(key)}
                            aria-pressed={isChecked}
                            className={`w-full flex items-start gap-2.5 text-left px-3 py-2.5 rounded-lg border transition-all cursor-pointer active:scale-[0.99] ${
                              isChecked
                                ? "bg-emerald-50 border-emerald-200"
                                : "bg-white border-[#E8D9B5] hover:border-[#D4A840] hover:translate-x-0.5"
                            }`}
                          >
                            {isChecked ? (
                              <FiCheckSquare className="text-emerald-600 mt-0.5 flex-shrink-0" size={16} />
                            ) : (
                              <FiSquare className="text-slate-400 mt-0.5 flex-shrink-0" size={16} />
                            )}
                            <span
                              className={`text-xs font-semibold leading-relaxed ${
                                isChecked ? "text-emerald-700 line-through decoration-emerald-300" : "text-slate-700"
                              }`}
                            >
                              {text}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {checkedCount === UNLOADING_CHECKLIST.length && (
                      <p className="mt-3 text-[11px] font-extrabold text-emerald-700 flex items-center gap-1.5">
                        <FiCheckCircle size={13} /> All checks done. Your tiles are safe to accept.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Empty state */}
        {currentOrder && shopOrders.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-[#D4A840] p-8 text-center">
            <FiPackage className="mx-auto text-[#D4A840]" size={28} />
            <p className="mt-2 font-extrabold text-[#1A1B1F]">No shipments found in this order</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrackOrderPage;