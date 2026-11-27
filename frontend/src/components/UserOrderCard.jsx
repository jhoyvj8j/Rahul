import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronRight, FiStar, FiCheck, FiMessageCircle, FiCopy } from "react-icons/fi";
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

function UserOrderCard({ data, onChatClick }) {
  const navigate = useNavigate();
  const [selectedRating, setSelectedRating] = useState({});
  const [flipped, setFlipped] = useState({});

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

  // Star Rating Submission Engine (logic unchanged)
  const handleRating = async (itemId, rating) => {
    try {
      await axios.post(
        `${serverUrl}/api/item/rating`,
        { itemId, rating },
        { withCredentials: true }
      );
      setSelectedRating(prev => ({ ...prev, [itemId]: rating }));
    } catch (error) {
      console.log(error);
    }
  };

  // Flip helpers (UI only)
  const setFlip = (id, value) => setFlipped(prev => ({ ...prev, [id]: value }));
  const toggleFlip = (id) => setFlipped(prev => ({ ...prev, [id]: !prev[id] }));

  // Copy invoice number (UI only, fails silently if clipboard is blocked)
  const [copied, setCopied] = useState(false);
  const handleCopyInvoice = async () => {
    try {
      const code = data?._id?.slice(-6).toUpperCase() || "";
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.log(error);
    }
  };

  // Index of current stage in STEPS
  const getStepIndex = (status) => {
    const idx = STEPS.indexOf(status?.toLowerCase());
    return idx === -1 ? 0 : idx;
  };

  // Display friendly status without altering backend data
  const formatStatusLabel = (status) => {
    if (!status) return "Order Confirmed";
    if (status.toLowerCase() === "preparing") return "Packing & Dispatch";
    if (status.toLowerCase() === "out of delivery") return "In Transit";
    if (status.toLowerCase() === "delivered") return "Delivered";
    return status;
  };

  const stepLabels = ["Order Confirmed", "Packing & Dispatch", "In Transit", "Delivered"];

  // Safe total using shop order subtotals
  const calculatedTotal = data?.shopOrders?.reduce((sum, shop) => sum + (shop.subtotal || 0), 0) || data?.totalAmount || 0;

  // Optional phone number for tracking info (shown only if available)
  const trackPhone = data?.deliveryAddress?.mobile || data?.deliveryAddress?.phone || data?.mobile || "";

  const paymentLabel = data?.paymentMethod === "cod" ? "Pay on Delivery" : data?.payment ? "Paid Online" : "Payment Pending";

  return (
    <div className="bg-[#EFE7DA] rounded-lg border border-[#E8D9B5] shadow-sm hover:shadow-lg hover:border-[#B8862B] transition-all duration-300 overflow-hidden text-left">

      {/* Gold accent bar */}
      <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />

      {/* Order info block */}
      <div className="bg-white px-4 md:px-6 py-4 text-sm text-[#1A1B1F]">
        <div className="flex items-center gap-2">
          <p className="font-extrabold">Invoice #{data?._id?.slice(-6).toUpperCase()}</p>
          <button
            type="button"
            onClick={handleCopyInvoice}
            className="flex items-center gap-1 text-[11px] font-bold text-[#B8862B] border border-[#E8D9B5] hover:border-[#B8862B] rounded px-1.5 py-0.5 transition-colors cursor-pointer"
          >
            <FiCopy size={11} /> {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="text-slate-500 text-xs mt-1">Placed on {formatDate(data?.createdAt)} · {paymentLabel}</p>
        {trackPhone && (
          <p className="mt-2 text-sm">Order can be tracked by {trackPhone}.</p>
        )}
        <p className="text-sm">Tracking can be done via Order Details Section.</p>
      </div>

      {/* Row link like "Manage who can access" */}
      <button
        type="button"
        onClick={() => navigate(`/track-order/${data?._id}`)}
        className="w-full flex items-center justify-between bg-white border-t border-[#E8D9B5] px-4 md:px-6 py-4 text-sm font-bold text-[#1A1B1F] hover:bg-[#FAF8F4] transition-colors cursor-pointer"
      >
        View full order tracking
        <FiChevronRight size={18} />
      </button>

      {/* One white block per showroom (like one Flipkart product block) */}
      {data?.shopOrders?.map((shopOrder) => {
        const currentIdx = getStepIndex(shopOrder?.status);
        const progress = Math.round((currentIdx / (STEPS.length - 1)) * 100);
        const isDelivered = shopOrder?.status?.toLowerCase() === "delivered";
        const deliveredOn = shopOrder?.deliveredAt || shopOrder?.updatedAt;
        const returnEnd = (() => {
          if (!deliveredOn) return "";
          const d = new Date(deliveredOn);
          if (isNaN(d.getTime())) return "";
          d.setDate(d.getDate() + 7);
          return formatShortDate(d);
        })();

        return (
          <div key={shopOrder._id} className="bg-white mt-2.5">

            {/* Items */}
            {shopOrder?.shopOrderItems
              ?.filter(item => item?.item)
              ?.map((item) => {
                const isFlipped = !!flipped[item._id];
                const itemId = item?.item?._id;

                return (
                  <div key={item._id} className="px-4 md:px-6 py-4 border-b border-[#E8D9B5]/70">
                    <div className="flex items-start justify-between gap-4">

                      {/* Left: name, variant, seller, price */}
                      <div className="min-w-0">
                        <p className="text-base md:text-lg text-[#1A1B1F] leading-snug">
                          {item?.item?.name || "Premium Ceramic Tile"}
                        </p>
                        {(item?.item?.size || item?.item?.category) && (
                          <p className="text-xs text-slate-500 mt-1.5">
                            {[item?.item?.size, item?.item?.category].filter(Boolean).join(", ")}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 mt-2">
                          Seller: {shopOrder?.shop?.name || "Soni Tiles Studio"}
                        </p>
                        <p className="mt-2 flex items-baseline gap-2">
                          <span className="text-base font-extrabold text-[#1A1B1F]">₹{item?.price}</span>
                          <span className="text-xs font-semibold text-[#B8862B]">
                            {item?.quantity} {item?.quantity > 1 ? 'Boxes' : 'Box'}
                          </span>
                        </p>
                      </div>

                      {/* Right: flip image card */}
                      <div
                        className="flex-shrink-0 w-28 h-28 cursor-pointer"
                        style={{ perspective: '800px' }}
                        onMouseEnter={() => setFlip(item._id, true)}
                        onMouseLeave={() => setFlip(item._id, false)}
                        onClick={() => toggleFlip(item._id)}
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
                            className="absolute inset-0 rounded-md overflow-hidden border border-[#E8D9B5] bg-[#EFE7DA]"
                            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                          >
                            <img
                              src={item?.item?.image || "/placeholder.png"}
                              alt={item?.item?.name || "Tile Design"}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-0 left-0 right-0 bg-[#1A1B1F]/85 text-[#D4A840] text-[9px] font-bold text-center py-0.5">
                              Tap for floor preview
                            </span>
                          </div>

                          {/* Back */}
                          <div
                            className="absolute inset-0 rounded-md bg-[#1A1B1F] border border-[#B8862B] overflow-hidden flex flex-col"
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
                                />
                              ))}
                            </div>
                            <p className="text-[9px] text-center text-[#D4A840] font-bold py-0.5 bg-[#1A1B1F]">
                              Floor preview{item?.item?.size ? ` · ${item.item.size}` : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Rating (delivered only, logic unchanged) */}
                    {isDelivered && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">Rate this tile</span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              type="button"
                              className="focus:outline-none transition-transform active:scale-125"
                              onClick={() => handleRating(itemId, star)}
                            >
                              <FiStar
                                size={16}
                                className={`transition-colors ${
                                  selectedRating[itemId] >= star
                                    ? 'fill-[#D4A840] text-[#D4A840]'
                                    : 'text-slate-300 hover:text-[#D4A840]'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

            {/* Gold delivery progress bar */}
            <div className="px-4 md:px-6 pt-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
                <span>Delivery progress</span>
                <span className="text-[#B8862B] font-bold">{progress}%</span>
              </div>
              <div className="relative h-2 rounded-full bg-[#EFE7DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B8862B] via-[#D4A840] to-[#B8862B]"
                  style={{ width: `${Math.max(progress, 6)}%`, transition: 'width 1s ease' }}
                />
              </div>
            </div>

            {/* Vertical tracking steps */}
            <div className="px-4 md:px-6 pt-5 pb-2">
              {stepLabels.map((label, idx) => {
                const done = idx <= currentIdx;
                const isLast = idx === stepLabels.length - 1;
                const dateText =
                  idx === 0 ? formatShortDate(data?.createdAt)
                  : idx === 3 && isDelivered ? formatShortDate(deliveredOn)
                  : "";

                return (
                  <div key={label} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          done ? (idx === 3 ? 'bg-emerald-600 text-white' : 'bg-[#B8862B] text-white') : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        <FiCheck size={14} strokeWidth={3} />
                      </span>
                      {!isLast && (
                        <span className={`w-0.5 h-7 ${idx < currentIdx ? 'bg-[#B8862B]' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <p className={`text-sm pt-0.5 ${done ? 'text-[#1A1B1F] font-medium' : 'text-slate-400'}`}>
                      {label}{dateText ? `, ${dateText}` : ""}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* See all updates */}
            <button
              type="button"
              onClick={() => navigate(`/track-order/${data?._id}`)}
              className="flex items-center gap-1 px-4 md:px-6 pt-3 pb-4 text-sm font-bold text-[#B8862B] hover:text-[#8A6420] transition-colors cursor-pointer"
            >
              See All Updates <FiChevronRight size={16} />
            </button>

            {/* Subtotal and return policy */}
            <div className="px-4 md:px-6 pb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-slate-600">
                Lot Subtotal: <span className="text-[#1A1B1F] font-extrabold">₹{shopOrder?.subtotal}</span>
              </p>
              {isDelivered && returnEnd && (
                <p className="text-slate-500">Return policy ends on {returnEnd}</p>
              )}
            </div>
          </div>
        );
      })}

      {/* Total order value */}
      <div className="bg-white mt-2.5 px-4 md:px-6 py-4 flex items-center justify-between border-b border-[#E8D9B5]">
        <p className="text-sm font-semibold text-slate-500">Total Order Value</p>
        <p className="font-extrabold text-[#1A1B1F] text-xl tracking-tight">
          ₹{calculatedTotal?.toLocaleString('en-IN')}
        </p>
      </div>

      {/* Chat with us */}
      <button
        type="button"
        onClick={() => { if (typeof onChatClick === 'function') onChatClick(data); }}
        className="w-full bg-[#1A1B1F] hover:bg-black text-[#D4A840] flex items-center justify-center gap-2 py-4 text-sm font-bold transition-colors cursor-pointer"
      >
        <FiMessageCircle size={18} />
        Chat with us
      </button>

    </div>
  );
}

export default UserOrderCard;