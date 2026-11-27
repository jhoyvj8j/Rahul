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
} from 'react-icons/fi';

// Checklist shown to the customer when the tile shipment reaches the site
const UNLOADING_CHECKLIST = [
  "Count all tile boxes against your order",
  "Match the batch / shade number printed on every box",
  "Open one box and check for broken or chipped tiles",
  "Take a photo of any damage before the driver leaves",
];

function TrackOrderPage() {
  const { orderId } = useParams();
  const [currentOrder, setCurrentOrder] = useState();
  const [liveLocations, setLiveLocations] = useState({});
  // UI only: unloading checklist ticks
  const [checked, setChecked] = useState({});
  const navigate = useNavigate();

  const socket = useSelector(state => state.user.socket);

  const toggleCheck = (key) =>
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));

  // 🔹 Get order details (Safe & Unchanged)
  const handleGetOrder = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/order/get-order-by-id/${orderId}`,
        { withCredentials: true }
      );
      setCurrentOrder(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  // 🔥 FIXED SOCKET LISTENER (Safe & Unchanged)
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
    };

    socket.on('updateDeliveryLocation', handleLocationUpdate);

    return () => {
      socket.off('updateDeliveryLocation', handleLocationUpdate);
    };
  }, [socket]);

  // 🔹 Fetch order when page loads (Safe & Unchanged)
  useEffect(() => {
    handleGetOrder();
  }, [orderId]);

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] pb-20 text-slate-800 antialiased selection:bg-amber-400/30">
      <div className="max-w-4xl mx-auto p-4 md:p-8 flex flex-col gap-6">

        {/* Top Header Section */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-4 border-b border-slate-200/80">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2.5 bg-white hover:bg-slate-900 text-slate-800 hover:text-amber-400 rounded-2xl shadow-sm border border-slate-200/70 transition-all duration-300 group cursor-pointer active:scale-95"
              title="Back to Home"
            >
              <IoIosArrowRoundBack
                size={26}
                className="transform group-hover:-translate-x-1 transition-transform"
              />
            </button>

            <div className="flex items-center gap-3">
              <span className="p-3 bg-slate-900 rounded-2xl shadow-md shadow-slate-900/15 text-amber-400 border border-slate-800">
                <FiTruck size={22} />
              </span>
              <div>
                <h1 className="text-xl md:text-3xl font-black tracking-tight text-slate-950 leading-none">
                  Track <span className="text-amber-500">Tile Dispatch</span>
                </h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
                  Order ID: <span className="text-slate-700">#{orderId?.slice(-8)}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Live Status Pill */}
          <span className="bg-slate-900 text-amber-400 font-black px-4 py-2 rounded-full text-xs uppercase tracking-wider shadow-sm border border-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            Live Site Tracking
          </span>
        </div>

        {/* Shop Orders Loop */}
        {currentOrder?.shopOrders?.map((shopOrder, index) => {
          const isDelivered = shopOrder.status === "delivered";
          const hasRider = Boolean(shopOrder.assignedDeliveryBoy);

          // UI only: truck position on the road (0 = showroom, 1 = on the way, 2 = site)
          const stage = isDelivered ? 2 : hasRider ? 1 : 0;
          const truckPercent = [6, 50, 94][stage];
          const orderKey = shopOrder._id || index;

          const checkedCount = UNLOADING_CHECKLIST.filter(
            (_, i) => checked[`${orderKey}-${i}`]
          ).length;

          return (
            <div
              className="bg-white rounded-3xl shadow-sm border border-slate-200/70 flex flex-col gap-6 relative overflow-hidden transition-all duration-300 hover:shadow-md p-5 md:p-7"
              key={orderKey}
            >
              {/* Top Accent Bar */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  isDelivered
                    ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                    : "bg-gradient-to-r from-slate-900 via-amber-400 to-amber-500"
                }`}
              />

              {/* Showroom Header & Status Badge */}
              <div className="flex flex-wrap items-center justify-between gap-3 w-full border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/60">
                    <FiLayers size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Dispatched From Showroom
                    </p>
                    <h2 className="text-lg md:text-xl font-black tracking-tight text-slate-950">
                      {shopOrder.shop?.name || "Showroom"}
                    </h2>
                  </div>
                </div>

                <div>
                  {isDelivered ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 uppercase tracking-wider">
                      <FiCheckCircle size={13} />
                      Delivered at Site
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200 uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                      In Transit
                    </span>
                  )}
                </div>
              </div>

              {/* NEW: Tile truck road tracker */}
              <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl px-4 pt-4 pb-3">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                  <span>Showroom</span>
                  <span className={isDelivered ? "text-emerald-600" : "text-amber-600"}>
                    {isDelivered
                      ? "Reached your site"
                      : hasRider
                      ? "Truck on the way"
                      : "Loading boxes"}
                  </span>
                  <span>Your Site</span>
                </div>

                <div className="relative h-12">
                  {/* Road */}
                  <div className="absolute left-0 right-0 top-1/2 border-t-2 border-dashed border-slate-300" />
                  {/* Travelled part */}
                  <div
                    className={`absolute left-0 top-1/2 h-1 -mt-0.5 rounded-full ${
                      isDelivered ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                    style={{
                      width: `${truckPercent}%`,
                      transition: 'width 1s cubic-bezier(0.4, 0.2, 0.2, 1)'
                    }}
                  />
                  {/* Start & end markers */}
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-900 border-2 border-white shadow" />
                  <span
                    className={`absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow ${
                      isDelivered ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  />
                  {/* Truck */}
                  <div
                    className={`absolute top-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 ${
                      isDelivered
                        ? "bg-emerald-500 text-white border-emerald-200"
                        : "bg-slate-900 text-amber-400 border-amber-400"
                    }`}
                    style={{
                      left: `${truckPercent}%`,
                      transform: 'translate(-50%, -50%)',
                      transition: 'left 1s cubic-bezier(0.4, 0.2, 0.2, 1)'
                    }}
                  >
                    {isDelivered ? <FiCheckCircle size={18} /> : <FiTruck size={18} />}
                  </div>
                </div>
              </div>

              {/* Visual 3-Step Dispatch Progress Bar */}
              <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-4">
                <div className="grid grid-cols-3 gap-2 text-center relative">
                  {/* Step 1 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center shadow-sm">
                      <FiCheckCircle size={15} />
                    </div>
                    <p className="text-[11px] font-black text-slate-900">Order Confirmed</p>
                    <p className="text-[10px] text-slate-400 hidden sm:block">Boxes packed</p>
                  </div>

                  {/* Step 2 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                        hasRider || isDelivered
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      <FiTruck size={15} />
                    </div>
                    <p className="text-[11px] font-black text-slate-900">Out for Delivery</p>
                    <p className="text-[10px] text-slate-400 hidden sm:block">
                      {hasRider ? "Vehicle en route" : "Assigning vehicle"}
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                        isDelivered
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      <FiMapPin size={15} />
                    </div>
                    <p className="text-[11px] font-black text-slate-900">Site Delivered</p>
                    <p className="text-[10px] text-slate-400 hidden sm:block">Unloaded safely</p>
                  </div>
                </div>
              </div>

              {/* Order Items & Site Destination Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/60 p-4 md:p-5 rounded-2xl border border-slate-200/60">
                <div className="space-y-2">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FiPackage className="text-amber-500" size={14} /> Selected Tile Designs
                  </p>
                  <p className="text-sm font-black text-slate-900 leading-relaxed">
                    {shopOrder.shopOrderItems?.map(i => i.name).join(", ")}
                  </p>
                  <div className="pt-1.5 flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">Total Paid:</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-400 font-black text-sm">
                      ₹{Number(shopOrder.subtotal).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 md:pl-5">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FiMapPin className="text-amber-500" size={14} /> Delivery Site Address
                  </p>
                  <p className="text-xs md:text-sm font-bold text-slate-700 leading-relaxed">
                    {currentOrder.deliveryAddress?.text}
                  </p>
                </div>
              </div>

              {/* Delivery Executive / Driver Status Card */}
              {!isDelivered && (
                <div className="bg-slate-950 text-white rounded-2xl p-4 md:p-5 border border-slate-800 shadow-md">
                  {shopOrder.assignedDeliveryBoy ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                          <FiUser size={22} />
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-400 uppercase tracking-widest">
                            <FiNavigation size={10} /> Assigned Delivery Partner
                          </span>
                          <p className="text-base font-black text-white mt-0.5">
                            {shopOrder.assignedDeliveryBoy.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Carrying your tile shipment to site
                          </p>
                        </div>
                      </div>

                      <a
                        href={`tel:${shopOrder.assignedDeliveryBoy.mobile}`}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black rounded-xl uppercase tracking-wider shadow-md transition-all active:scale-95"
                      >
                        <FiPhone size={14} />
                        Call Driver
                      </a>
                    </div>
                  ) : (
                    <div className="py-1 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/30">
                          <FiClock size={18} className="animate-spin" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-white">
                            Assigning Nearest Delivery Vehicle...
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Your tile boxes are ready for loading at the showroom
                          </p>
                        </div>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping flex-shrink-0" />
                    </div>
                  )}
                </div>
              )}

              {/* Real-time Tracking Map Component Container */}
              {shopOrder.assignedDeliveryBoy &&
                !isDelivered &&
                currentOrder?.deliveryAddress && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <FiNavigation size={13} className="text-amber-500" />
                        Live GPS Map View
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                        Updating Live
                      </span>
                    </div>
                    <div className="w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-md">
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

              {/* NEW: Site unloading checklist (shown until delivered) */}
              {!isDelivered && (
                <div className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4 md:p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <FiClipboard className="text-amber-600" size={15} />
                      Check Before You Accept
                    </p>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-400">
                      {checkedCount}/{UNLOADING_CHECKLIST.length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {UNLOADING_CHECKLIST.map((text, i) => {
                      const key = `${orderKey}-${i}`;
                      const isChecked = !!checked[key];
                      return (
                        <button
                          type="button"
                          key={key}
                          onClick={() => toggleCheck(key)}
                          className={`w-full flex items-start gap-2.5 text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer active:scale-[0.99] ${
                            isChecked
                              ? "bg-emerald-50 border-emerald-200"
                              : "bg-white border-slate-200 hover:border-amber-300"
                          }`}
                        >
                          {isChecked ? (
                            <FiCheckSquare className="text-emerald-600 mt-0.5 flex-shrink-0" size={16} />
                          ) : (
                            <FiSquare className="text-slate-400 mt-0.5 flex-shrink-0" size={16} />
                          )}
                          <span
                            className={`text-xs font-bold leading-relaxed ${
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
                    <p className="mt-3 text-[11px] font-black text-emerald-700 flex items-center gap-1.5">
                      <FiCheckCircle size={13} /> All checks done. Your tiles are safe to accept.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TrackOrderPage;