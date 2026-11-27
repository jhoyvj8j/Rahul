import axios from 'axios';
import React, { useState } from 'react';
import { MdPhone, MdLocationOn } from "react-icons/md";
import { FiUser, FiPackage, FiTruck, FiLayers, FiCreditCard, FiClock, FiCheck, FiCopy, FiExternalLink } from "react-icons/fi";
import { serverUrl } from '../App';
import { useDispatch } from 'react-redux';
import { updateOrderStatus } from '../redux/userSlice';

/*
  Soni Tiles palette
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

// Order of stages (UI only, backend status values unchanged)
const STEPS = ["pending", "preparing", "out of delivery", "delivered"];
const STEP_LABELS = ["Order Received", "Packing", "In Transit", "Delivered"];

function OwnerOrderCard({ data }) {
  const [availableBoys, setAvailableBoys] = useState([]);
  const [flipped, setFlipped] = useState({});
  const [copied, setCopied] = useState(false);
  const dispatch = useDispatch();

  // Precise Date & Time Formatting Engine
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

    return `${formattedDate} • ${formattedTime}`;
  };

  // API Status updater engine (logic unchanged)
  const handleUpdateStatus = async (orderId, shopId, status) => {
    if (!status) return;
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/update-status/${orderId}/${shopId}`,
        { status },
        { withCredentials: true }
      );
      dispatch(updateOrderStatus({ orderId, shopId, status }));
      setAvailableBoys(result.data?.availableBoys || []);
    } catch (error) {
      console.log(error);
    }
  };

  // Flip helpers (UI only)
  const setFlip = (id, value) => setFlipped(prev => ({ ...prev, [id]: value }));
  const toggleFlip = (id) => setFlipped(prev => ({ ...prev, [id]: !prev[id] }));

  // Copy invoice number (fails silently if clipboard is blocked)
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

  // Status badge in Soni Tiles theme
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-[#FBF3DF] text-[#8A6420] border-[#E8D9B5]';
      case 'preparing': return 'bg-[#EFE7DA] text-[#1A1B1F] border-[#D4A840]';
      case 'out of delivery': return 'bg-[#1A1B1F] text-[#D4A840] border-[#B8862B]';
      case 'delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const status = data?.shopOrders?.status;
  const rawIdx = STEPS.indexOf(status?.toLowerCase());
  const currentIdx = rawIdx === -1 ? 0 : rawIdx;
  const progress = Math.round((currentIdx / (STEPS.length - 1)) * 100);

  const lat = data?.deliveryAddress?.latitude;
  const lon = data?.deliveryAddress?.longitude;
  const mapsLink = lat && lon ? `https://www.google.com/maps?q=${lat},${lon}` : "";

  const items = data?.shopOrders?.shopOrderItems?.filter(i => i?.item) || [];

  return (
    <div className="bg-[#FAF8F4] rounded-lg border border-[#E8D9B5] shadow-sm hover:shadow-lg hover:border-[#B8862B] transition-all duration-300 overflow-hidden text-left">

      {/* Gold accent bar */}
      <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />

      {/* Header: customer info and payment */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 px-4 md:px-5 py-4 bg-[#1A1B1F] text-white">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#B8862B] rounded-md text-[#1A1B1F]">
              <FiUser size={14} />
            </span>
            <h2 className="text-base font-extrabold tracking-tight">
              {data?.user?.fullName || "Guest Customer"}
            </h2>
          </div>
          <p className="text-xs text-[#E8D9B5]/70 pl-9">{data?.user?.email}</p>

          <a
            href={`tel:${data?.user?.mobile}`}
            className="flex items-center gap-1.5 text-xs text-[#D4A840] font-bold pl-9 mt-1 hover:underline"
          >
            <MdPhone size={14} />
            <span>{data?.user?.mobile || "No Mobile"}</span>
          </a>

          <div className="pl-9 mt-2 flex flex-wrap items-center gap-2">
            <p className="text-[#E8D9B5] font-medium text-[11px] flex items-center gap-1.5 bg-white/10 border border-white/15 px-2 py-0.5 rounded-md w-fit">
              <FiClock size={11} className="text-[#D4A840]" /> {formatDate(data?.createdAt)}
            </p>
            <button
              type="button"
              onClick={handleCopyInvoice}
              className="flex items-center gap-1 text-[11px] font-bold text-[#D4A840] border border-[#B8862B]/60 hover:border-[#D4A840] rounded-md px-2 py-0.5 transition-colors cursor-pointer"
            >
              <FiCopy size={11} /> #{data?._id?.slice(-6).toUpperCase()} {copied ? "· Copied" : ""}
            </button>
          </div>
        </div>

        {/* Payment banner */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-white/10 px-3 py-1.5 rounded-md border border-white/15">
          <FiCreditCard size={14} className="text-[#D4A840]" />
          <div className="text-[11px] font-bold text-white">
            {data?.paymentMethod === "online" ? (
              <span>Online: <span className={data?.payment ? "text-emerald-400" : "text-rose-400"}>{data?.payment ? "Paid" : "Pending"}</span></span>
            ) : (
              <span>Method: <span className="text-[#D4A840] uppercase">{data?.paymentMethod || "COD"}</span></span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-5 space-y-5">

        {/* Delivery address */}
        <div className="flex gap-2 text-xs bg-white p-3 rounded-lg border border-[#E8D9B5]">
          <MdLocationOn size={18} className="text-[#B8862B] flex-shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-medium text-[#1A1B1F] leading-relaxed">
              {data?.deliveryAddress?.text || "No address supplied"}
            </p>
            {mapsLink && (
              <a
                href={mapsLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B8862B] hover:text-[#8A6420] transition-colors"
              >
                Open in Maps <FiExternalLink size={11} />
              </a>
            )}
          </div>
        </div>

        {/* Items as flip cards */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[#8A6420] flex items-center gap-1.5">
            <FiPackage size={13} className="text-[#B8862B]" /> Items in this order ({items.length})
          </h4>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {items.map((item, index) => {
              const key = item?._id || index;
              const isFlipped = !!flipped[key];
              const imgSrc = item?.item?.image || "/no-image.png";

              return (
                <div
                  key={key}
                  className="flex-shrink-0 w-40 cursor-pointer"
                  onMouseEnter={() => setFlip(key, true)}
                  onMouseLeave={() => setFlip(key, false)}
                  onClick={() => toggleFlip(key)}
                >
                  <div className="w-40 h-32" style={{ perspective: '800px' }}>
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
                        <img src={imgSrc} alt={item?.item?.name || ""} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 left-0 right-0 bg-[#1A1B1F]/85 text-[#D4A840] text-[9px] font-bold text-center py-0.5">
                          Tap for floor preview
                        </span>
                      </div>

                      {/* Back: tile laid 2x2 like on a floor */}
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
                            <img key={n} src={imgSrc} alt="" className="w-full h-full object-cover" />
                          ))}
                        </div>
                        <p className="text-[9px] text-center text-[#D4A840] font-bold py-0.5 bg-[#1A1B1F]">
                          Floor preview{item?.item?.size ? ` · ${item.item.size}` : ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2">
                    <p className="text-xs font-bold text-[#1A1B1F] line-clamp-1">
                      {item?.item?.name || "Stock Item"}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                      {item?.quantity} {item?.quantity > 1 ? 'Boxes' : 'Box'} × ₹{item?.price}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress tracker */}
        <div className="bg-white border border-[#E8D9B5] rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
            <span className="flex items-center gap-1"><FiLayers size={12} /> Order progress</span>
            <span className="text-[#B8862B] font-bold">{progress}%</span>
          </div>
          <div className="relative h-2 rounded-full bg-[#EFE7DA] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B8862B] via-[#D4A840] to-[#B8862B]"
              style={{ width: `${Math.max(progress, 6)}%`, transition: 'width 1s ease' }}
            />
          </div>

          <div className="flex items-start mt-4">
            {STEP_LABELS.map((label, idx) => {
              const done = idx <= currentIdx;
              return (
                <React.Fragment key={label}>
                  <div className="flex flex-col items-center w-16 flex-shrink-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        done ? (idx === 3 ? 'bg-emerald-600 text-white' : 'bg-[#B8862B] text-white') : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <FiCheck size={14} strokeWidth={3} />
                    </span>
                    <span className={`text-[10px] text-center mt-1 leading-tight ${done ? 'text-[#1A1B1F] font-semibold' : 'text-slate-400'}`}>
                      {label}
                    </span>
                  </div>
                  {idx < STEP_LABELS.length - 1 && (
                    <div className={`flex-1 h-0.5 mt-3 ${idx < currentIdx ? 'bg-[#B8862B]' : 'bg-slate-200'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Status badge and update dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E8D9B5]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Live status:</span>
            <span className={`px-2.5 py-1 text-xs font-bold border rounded-md ${getStatusBadge(status)}`}>
              {status || "Pending"}
            </span>
          </div>

          <div className="relative">
            <select
              className="rounded-md border border-[#B8862B] bg-white pl-3 pr-8 py-2 text-xs font-bold text-[#1A1B1F] focus:outline-none focus:ring-2 focus:ring-[#D4A840]/40 cursor-pointer appearance-none transition-all"
              onChange={(e) =>
                handleUpdateStatus(
                  data?._id,
                  data?.shopOrders?.shop?._id,
                  e.target.value
                )
              }
              defaultValue=""
            >
              <option value="" disabled hidden>Update Progress</option>
              <option value="pending">Set Pending</option>
              <option value="preparing">Set Preparing</option>
              <option value="out of delivery">Out Of Delivery</option>
              <option value="delivered">Delivered</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#B8862B]">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>
        </div>

        {/* Delivery logistics box */}
        {status === "out of delivery" && (
          <div className="p-3 border border-[#B8862B]/50 rounded-lg text-xs bg-[#1A1B1F] space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-[#D4A840] text-[11px]">
              <FiTruck size={13} />
              {data?.shopOrders?.assignedDeliveryBoy ? (
                <span>Assigned Delivery Personnel</span>
              ) : (
                <span>Available Couriers Nearby</span>
              )}
            </div>

            <div className="text-[#E8D9B5] font-medium">
              {availableBoys?.length > 0 ? (
                <div className="space-y-1">
                  {availableBoys.map((b, i) => (
                    <div key={i} className="bg-white/10 px-2 py-1.5 rounded border border-white/10 font-semibold flex justify-between">
                      <span>👤 {b?.fullName}</span>
                      <a
                        href={`tel:${b?.mobile}`}
                        aria-label="Call courier"
                        className="inline-flex items-center gap-1 text-[#D4A840] font-mono hover:underline"
                      >
                        <MdPhone size={14} />
                        {b?.mobile}
                      </a>
                    </div>
                  ))}
                </div>
              ) : data?.shopOrders?.assignedDeliveryBoy ? (
                <div className="bg-white/10 p-2 rounded-md border border-white/10 font-bold flex items-center justify-between">
                  <span>👤 {data.shopOrders.assignedDeliveryBoy.fullName}</span>
                  <a
                    href={`tel:${data.shopOrders.assignedDeliveryBoy.mobile}`}
                    aria-label="Call delivery partner"
                    className="inline-flex items-center gap-1.5 text-[#1A1B1F] font-mono bg-[#D4A840] px-2.5 py-1 rounded-md hover:bg-[#B8862B] transition-colors"
                  >
                    <MdPhone size={15} />
                    {data.shopOrders.assignedDeliveryBoy.mobile}
                  </a>
                </div>
              ) : (
                <div className="text-[#E8D9B5]/70 italic flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A840] animate-pulse"></span>
                  Waiting for a delivery partner to accept the request...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Net total */}
        <div className="flex items-center justify-between pt-3 border-t border-[#E8D9B5]">
          <span className="text-xs text-slate-500 font-semibold">Net Bill Value</span>
          <div className="font-extrabold text-[#1A1B1F] text-xl tracking-tight">
            ₹{(data?.shopOrders?.subtotal || 0).toLocaleString('en-IN')}
          </div>
        </div>

      </div>
    </div>
  );
}

export default OwnerOrderCard;