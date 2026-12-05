import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiChevronRight,
  FiChevronDown,
  FiStar,
  FiCheck,
  FiMessageCircle,
  FiCopy,
  FiPackage,
  FiTruck,
  FiHome,
  FiCheckCircle,
  FiCreditCard,
  FiCalendar,
  FiShoppingBag,
  FiRotateCcw,
  FiPhone
} from "react-icons/fi";
import { serverUrl } from '../App';

/*
  Soni Tiles palette
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

// Order of tracking stages (UI only, backend status values unchanged)
const STEPS = ["confirmed", "preparing", "out of delivery", "delivered"];
const STEP_LABELS = ["Order Confirmed", "Packing & Dispatch", "In Transit", "Delivered"];
const STEP_ICONS = [FiCheckCircle, FiPackage, FiTruck, FiHome];
const RATING_TEXT = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

function UserOrderCard({ data, onChatClick }) {
  const navigate = useNavigate();
  const [selectedRating, setSelectedRating] = useState({});
  const [hoverRating, setHoverRating] = useState({});
  const [ratingBusy, setRatingBusy] = useState({});
  const [flipped, setFlipped] = useState({});
  const [collapsed, setCollapsed] = useState({});
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  // Copy timer cleanup on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Short date like "12 Oct"
  const formatShortDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  // Full date & time like "12 Oct 2026, 09:43 AM"
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";

    const formattedDate = date.toLocaleString('en-GB', {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const formattedTime = date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    return `${formattedDate}, ${formattedTime}`;
  };

  // Star Rating Submission Engine (same API call, same payload)
  const handleRating = async (itemId, rating) => {
    if (!itemId || ratingBusy[itemId]) return;
    setRatingBusy(prev => ({ ...prev, [itemId]: true }));
    try {
      await axios.post(
        `${serverUrl}/api/item/rating`,
        { itemId, rating },
        { withCredentials: true }
      );
      setSelectedRating(prev => ({ ...prev, [itemId]: rating }));
    } catch (error) {
      console.log(error);
    } finally {
      setRatingBusy(prev => ({ ...prev, [itemId]: false }));
    }
  };

  // Flip helpers (UI only)
  const setFlip = (id, value) => setFlipped(prev => ({ ...prev, [id]: value }));
  const toggleFlip = (id) => setFlipped(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleCollapse = (id) => setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

  const invoiceCode = data?._id ? String(data._id).slice(-6).toUpperCase() : "";

  // Copy invoice number (UI only, with fallback for old browsers / http)
  const handleCopyInvoice = async () => {
    if (!invoiceCode) return;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(invoiceCode);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = invoiceCode;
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
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  };

  // Index of current stage in STEPS
  const getStepIndex = (status) => {
    const idx = STEPS.indexOf(String(status || "").toLowerCase());
    return idx === -1 ? 0 : idx;
  };

  // Safe total using shop order subtotals
  const calculatedTotal = data?.shopOrders?.reduce((sum, shop) => sum + (Number(shop?.subtotal) || 0), 0) || data?.totalAmount || 0;

  // Optional phone number for tracking info (shown only if available)
  const trackPhone = data?.deliveryAddress?.mobile || data?.deliveryAddress?.phone || data?.mobile || "";

  const paymentLabel = data?.paymentMethod === "cod" ? "Pay on Delivery" : data?.payment ? "Paid Online" : "Payment Pending";
  const paymentTone =
    data?.paymentMethod === "cod"
      ? "bg-[#EFE7DA] text-[#8A6420] border-[#E8D9B5]"
      : data?.payment
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-amber-50 text-amber-700 border-amber-200";

  // Overall status for the header badge (lowest stage across showrooms)
  const shopOrders = Array.isArray(data?.shopOrders) ? data.shopOrders : [];
  const overallIdx = shopOrders.length
    ? Math.min(...shopOrders.map((s) => getStepIndex(s?.status)))
    : 0;
  const overallDelivered = shopOrders.length > 0 && shopOrders.every((s) => String(s?.status || "").toLowerCase() === "delivered");

  const itemCount = shopOrders.reduce(
    (sum, s) => sum + (s?.shopOrderItems?.filter((i) => i?.item)?.length || 0),
    0
  );

  const goToTracking = () => {
    if (data?._id) navigate(`/track-order/${data._id}`);
  };

  return (
    <div className="group/order bg-[#FAF8F4] rounded-xl border border-[#E8D9B5] shadow-sm hover:shadow-xl hover:shadow-[#B8862B]/10 hover:border-[#B8862B]/70 transition-all duration-300 overflow-hidden text-left">

      {/* ===== HEADER (charcoal + gold) ===== */}
      <div className="relative bg-gradient-to-r from-[#1A1B1F] via-[#26272C] to-[#1A1B1F] px-4 md:px-6 py-4 overflow-hidden">
        {/* Tile decoration */}
        <svg viewBox="0 0 100 100" fill="currentColor" className="absolute -right-4 -top-4 w-24 h-24 text-[#D4A840] opacity-10 pointer-events-none">
          <rect x="10" y="10" width="35" height="35" rx="3" />
          <rect x="55" y="10" width="35" height="35" rx="3" />
          <rect x="10" y="55" width="35" height="35" rx="3" />
          <rect x="55" y="55" width="35" height="35" rx="3" />
        </svg>

        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-9 h-9 rounded-lg bg-[#D4A840] text-[#1A1B1F] flex items-center justify-center flex-shrink-0">
                <FiShoppingBag size={17} />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E8D9B5]/70">Invoice</p>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-base md:text-lg font-extrabold tracking-widest text-white">
                    #{invoiceCode || "------"}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyInvoice}
                    aria-label="Copy invoice number"
                    className={`flex items-center gap-1 text-[11px] font-bold rounded-md px-2 py-0.5 border transition-all active:scale-95 cursor-pointer ${
                      copied
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-[#D4A840]/50 text-[#D4A840] hover:bg-[#D4A840] hover:text-[#1A1B1F]"
                    }`}
                  >
                    {copied ? <FiCheck size={11} /> : <FiCopy size={11} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
              overallDelivered ? "bg-emerald-500 text-white" : "bg-[#D4A840] text-[#1A1B1F]"
            }`}
          >
            {!overallDelivered && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1A1B1F] opacity-50"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1A1B1F]"></span>
              </span>
            )}
            {overallDelivered ? <FiCheckCircle size={12} /> : null}
            {STEP_LABELS[overallIdx]}
          </span>
        </div>

        {/* Meta chips */}
        <div className="relative mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 text-[#E8D9B5]">
            <FiCalendar size={11} /> {formatDate(data?.createdAt)}
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border ${paymentTone}`}>
            <FiCreditCard size={11} /> {paymentLabel}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 text-[#E8D9B5]">
            <FiPackage size={11} /> {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
          {trackPhone && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 text-[#E8D9B5]">
              <FiPhone size={11} /> {trackPhone}
            </span>
          )}
        </div>
      </div>

      {/* Track row */}
      <button
        type="button"
        onClick={goToTracking}
        className="group/track w-full flex items-center justify-between bg-white border-b border-[#E8D9B5] px-4 md:px-6 py-3.5 text-sm font-bold text-[#1A1B1F] hover:bg-[#FBF6EC] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <FiTruck className="text-[#B8862B]" size={16} />
          View full order tracking
        </span>
        <FiChevronRight size={18} className="text-[#B8862B] transition-transform group-hover/track:translate-x-1" />
      </button>

      {/* ===== ONE BLOCK PER SHOWROOM ===== */}
      {shopOrders.map((shopOrder, shopIdx) => {
        const shopKey = shopOrder?._id || `shop-${shopIdx}`;
        const currentIdx = getStepIndex(shopOrder?.status);
        const progress = Math.round((currentIdx / (STEPS.length - 1)) * 100);
        const isDelivered = String(shopOrder?.status || "").toLowerCase() === "delivered";
        const deliveredOn = shopOrder?.deliveredAt || shopOrder?.updatedAt;
        const isCollapsed = !!collapsed[shopKey];
        const returnEnd = (() => {
          if (!deliveredOn) return "";
          const d = new Date(deliveredOn);
          if (isNaN(d.getTime())) return "";
          d.setDate(d.getDate() + 7);
          return formatShortDate(d);
        })();

        const validItems = shopOrder?.shopOrderItems?.filter(item => item?.item) || [];

        return (
          <div key={shopKey} className="bg-white mt-2">

            {/* Showroom header (click to collapse) */}
            <button
              type="button"
              onClick={() => toggleCollapse(shopKey)}
              aria-expanded={!isCollapsed}
              className="w-full flex items-center justify-between gap-3 px-4 md:px-6 py-3 bg-gradient-to-r from-[#FBF6EC] to-white border-b border-[#E8D9B5] hover:from-[#F5EBD6] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-md bg-[#1A1B1F] text-[#D4A840] text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  {(shopOrder?.shop?.name || "S").charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-extrabold text-[#1A1B1F] truncate">
                  {shopOrder?.shop?.name || "Soni Tiles Studio"}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-slate-500">
                  · {validItems.length} {validItems.length === 1 ? "item" : "items"}
                </span>
              </span>
              <span className="flex items-center gap-2 flex-shrink-0">
                <span
                  className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                    isDelivered ? "bg-emerald-100 text-emerald-700" : "bg-[#EFE7DA] text-[#8A6420]"
                  }`}
                >
                  {STEP_LABELS[currentIdx]}
                </span>
                <FiChevronDown
                  size={16}
                  className={`text-[#B8862B] transition-transform duration-300 ${isCollapsed ? "-rotate-90" : "rotate-0"}`}
                />
              </span>
            </button>

            {/* Collapsible body */}
            <div
              className="grid transition-all duration-300 ease-out"
              style={{ gridTemplateRows: isCollapsed ? "0fr" : "1fr" }}
            >
              <div className="overflow-hidden min-h-0">

                {/* Items */}
                {validItems.map((item, itemIdx) => {
                  const flipKey = item?._id || `${shopKey}-${itemIdx}`;
                  const isFlipped = !!flipped[flipKey];
                  const itemId = item?.item?._id;
                  const shownRating = hoverRating[itemId] || selectedRating[itemId] || 0;
                  const lineTotal = (Number(item?.price) || 0) * (Number(item?.quantity) || 0);

                  return (
                    <div key={flipKey} className="px-4 md:px-6 py-4 border-b border-[#E8D9B5]/70 hover:bg-[#FDFBF7] transition-colors">
                      <div className="flex items-start gap-4">

                        {/* Left: flip image card */}
                        <div
                          className="flex-shrink-0 w-24 h-24 md:w-28 md:h-28 cursor-pointer"
                          style={{ perspective: '800px' }}
                          onMouseEnter={() => setFlip(flipKey, true)}
                          onMouseLeave={() => setFlip(flipKey, false)}
                          onClick={() => toggleFlip(flipKey)}
                        >
                          <div
                            className="relative w-full h-full"
                            style={{
                              transformStyle: 'preserve-3d',
                              transition: 'transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1)',
                              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                            }}
                          >
                            {/* Front */}
                            <div
                              className="absolute inset-0 rounded-lg overflow-hidden border border-[#E8D9B5] bg-[#EFE7DA] shadow-sm"
                              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                            >
                              <img
                                src={item?.item?.image || "/placeholder.png"}
                                alt={item?.item?.name || "Tile Design"}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                              <span className="absolute bottom-0 left-0 right-0 bg-[#1A1B1F]/85 text-[#D4A840] text-[9px] font-bold text-center py-0.5">
                                Tap for floor preview
                              </span>
                            </div>

                            {/* Back */}
                            <div
                              className="absolute inset-0 rounded-lg bg-[#1A1B1F] border border-[#B8862B] overflow-hidden flex flex-col"
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg)'
                              }}
                            >
                              <div className="grid grid-cols-2 grid-rows-2 gap-[2px] flex-1 min-h-0 bg-[#1A1B1F]">
                                {[0, 1, 2, 3].map((n) => (
                                  <img
                                    key={n}
                                    src={item?.item?.image || "/placeholder.png"}
                                    alt=""
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                  />
                                ))}
                              </div>
                              <p className="text-[9px] text-center text-[#D4A840] font-bold py-0.5 bg-[#1A1B1F]">
                                Floor preview{item?.item?.size ? ` · ${item.item.size}` : ""}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Right: name, variant, price */}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm md:text-base font-bold text-[#1A1B1F] leading-snug line-clamp-2">
                            {item?.item?.name || "Premium Ceramic Tile"}
                          </p>
                          {(item?.item?.size || item?.item?.category) && (
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {item?.item?.size && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EFE7DA] text-[#8A6420]">
                                  {item.item.size}
                                </span>
                              )}
                              {item?.item?.category && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {item.item.category}
                                </span>
                              )}
                            </div>
                          )}
                          <p className="text-xs text-slate-500 mt-2">
                            Seller: <span className="font-semibold text-slate-600">{shopOrder?.shop?.name || "Soni Tiles Studio"}</span>
                          </p>
                          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-lg font-extrabold text-[#1A1B1F]">₹{item?.price}</span>
                            <span className="text-xs font-semibold text-[#B8862B]">
                              × {item?.quantity} {item?.quantity > 1 ? 'Boxes' : 'Box'}
                            </span>
                            {lineTotal > 0 && (
                              <span className="text-xs text-slate-500">
                                = ₹{lineTotal.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Rating (delivered only, same API) */}
                      {isDelivered && itemId && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-[#FBF6EC] border border-[#E8D9B5] px-3 py-2">
                          <span className="text-xs font-semibold text-slate-600">
                            {selectedRating[itemId] ? "Your rating" : "Rate this tile"}
                          </span>
                          <div
                            className="flex items-center gap-0.5"
                            onMouseLeave={() => setHoverRating(prev => ({ ...prev, [itemId]: 0 }))}
                          >
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                disabled={!!ratingBusy[itemId]}
                                className="p-0.5 focus:outline-none transition-transform hover:scale-125 active:scale-110 disabled:opacity-60 cursor-pointer"
                                onMouseEnter={() => setHoverRating(prev => ({ ...prev, [itemId]: star }))}
                                onClick={() => handleRating(itemId, star)}
                              >
                                <FiStar
                                  size={18}
                                  className={`transition-colors ${
                                    shownRating >= star
                                      ? 'fill-[#D4A840] text-[#D4A840]'
                                      : 'text-slate-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          {shownRating > 0 && (
                            <span className="text-xs font-bold text-[#B8862B]">{RATING_TEXT[shownRating]}</span>
                          )}
                          {selectedRating[itemId] && !hoverRating[itemId] ? (
                            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <FiCheck size={12} /> Thanks!
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Horizontal stepper (Flipkart style) */}
                <div className="px-4 md:px-6 pt-5 pb-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-4">
                    <span>Delivery progress</span>
                    <span className="text-[#B8862B] font-extrabold">{progress}%</span>
                  </div>

                  <div className="relative">
                    {/* Track line */}
                    <div className="absolute top-4 left-4 right-4 h-1 rounded-full bg-[#EFE7DA]" />
                    <div className="absolute top-4 left-4 right-4 h-1">
                      <div
                        className={`h-full rounded-full ${
                          isDelivered
                            ? "bg-emerald-500"
                            : "bg-gradient-to-r from-[#B8862B] via-[#D4A840] to-[#B8862B]"
                        }`}
                        style={{ width: `${progress}%`, transition: 'width 1s ease' }}
                      />
                    </div>

                    <div className="relative flex justify-between">
                      {STEP_LABELS.map((label, idx) => {
                        const done = idx <= currentIdx;
                        const isCurrent = idx === currentIdx && !isDelivered;
                        const StepIcon = STEP_ICONS[idx];
                        const dateText =
                          idx === 0 ? formatShortDate(data?.createdAt)
                          : idx === 3 && isDelivered ? formatShortDate(deliveredOn)
                          : "";

                        return (
                          <div key={label} className="flex flex-col items-center w-1/4">
                            <span
                              className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                done
                                  ? (isDelivered
                                      ? "bg-emerald-500 border-emerald-500 text-white"
                                      : "bg-[#B8862B] border-[#B8862B] text-white")
                                  : "bg-white border-[#E8D9B5] text-slate-300"
                              } ${isCurrent ? "ring-4 ring-[#D4A840]/30 scale-110" : ""}`}
                            >
                              {isCurrent && (
                                <span className="absolute inset-0 rounded-full animate-ping bg-[#D4A840]/40"></span>
                              )}
                              <StepIcon size={15} className="relative" />
                            </span>
                            <p
                              className={`mt-2 text-[10px] sm:text-xs text-center leading-tight ${
                                done ? "text-[#1A1B1F] font-bold" : "text-slate-400 font-medium"
                              }`}
                            >
                              {label}
                            </p>
                            {dateText && (
                              <p className="text-[10px] text-slate-500 mt-0.5">{dateText}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* See all updates */}
                <button
                  type="button"
                  onClick={goToTracking}
                  className="group/see flex items-center gap-1 px-4 md:px-6 pt-1 pb-3 text-sm font-bold text-[#B8862B] hover:text-[#8A6420] transition-colors cursor-pointer"
                >
                  See All Updates
                  <FiChevronRight size={16} className="transition-transform group-hover/see:translate-x-1" />
                </button>

                {/* Subtotal and return policy */}
                <div className="mx-4 md:mx-6 mb-4 px-3 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E8D9B5] flex flex-wrap items-center justify-between gap-2 text-sm">
                  <p className="text-slate-600">
                    Lot Subtotal: <span className="text-[#1A1B1F] font-extrabold">₹{shopOrder?.subtotal}</span>
                  </p>
                  {isDelivered && returnEnd && (
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <FiRotateCcw size={12} className="text-[#B8862B]" />
                      Return policy ends on {returnEnd}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* ===== FOOTER: total + actions ===== */}
      <div className="bg-white mt-2 px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8D9B5]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Order Value</p>
          <p className="font-extrabold text-[#1A1B1F] text-2xl tracking-tight">
            ₹{Number(calculatedTotal || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={goToTracking}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border-2 border-[#B8862B] text-[#1A1B1F] text-sm font-extrabold hover:bg-[#B8862B] hover:text-white active:scale-95 transition-all cursor-pointer"
          >
            <FiTruck size={15} /> Track
          </button>
          <button
            type="button"
            onClick={() => { if (typeof onChatClick === 'function') onChatClick(data); }}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1A1B1F] hover:bg-black text-[#D4A840] text-sm font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <FiMessageCircle size={15} /> Chat with us
          </button>
        </div>
      </div>

    </div>
  );
}

export default UserOrderCard;