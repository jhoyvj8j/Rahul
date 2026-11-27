import React, { useEffect } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  FiPackage,
  FiClock,
  FiLayers,
  FiArrowRight,
  FiShield,
} from "react-icons/fi";
import UserOrderCard from '../components/UserOrderCard';
import OwnerOrderCard from '../components/OwnerOrderCard';
import { setMyOrders, updateRealtimeOrderStatus } from '../redux/userSlice';

function MyOrders() {
  const { userData, myOrders, socket } = useSelector(state => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Socket Realtime Observers (Safe & Unchanged)
  useEffect(() => {
    socket?.on('newOrder', (data) => {
      if (data.shopOrders?.owner._id === userData._id) {
        dispatch(setMyOrders([data, ...myOrders]));
      }
    });

    socket?.on('update-status', ({ orderId, shopId, status, userId }) => {
      if (userId === userData._id) {
        dispatch(updateRealtimeOrderStatus({ orderId, shopId, status }));
      }
    });

    return () => {
      socket?.off('newOrder');
      socket?.off('update-status');
    };
  }, [socket, myOrders, userData?._id, dispatch]);

  const isOwner = userData?.role === "owner";

  return (
    <div className="min-h-screen bg-[#f8fafc] flex justify-center p-4 md:p-8 lg:p-10 text-slate-800 antialiased selection:bg-amber-400/30">
      <div className="w-full max-w-4xl">

        {/* ================= HEADER SECTION ================= */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200/80">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2.5 bg-white hover:bg-slate-900 text-slate-800 hover:text-amber-400 rounded-2xl shadow-sm border border-slate-200/70 transition-all duration-300 group cursor-pointer active:scale-95"
              title="Back to Dashboard"
            >
              <IoIosArrowRoundBack
                size={26}
                className="transform group-hover:-translate-x-1 transition-transform"
              />
            </button>

            <div className="flex items-center gap-3">
              <span className="p-3 bg-slate-900 rounded-2xl shadow-md shadow-slate-900/15 text-amber-400 border border-slate-800 flex items-center justify-center">
                <FiPackage size={22} />
              </span>
              <div>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-950 leading-none">
                  {isOwner ? "Showroom" : "Tile"}{" "}
                  <span className="text-amber-500">Order History</span>
                </h1>
                <p className="text-xs font-semibold text-slate-400 mt-1">
                  {isOwner
                    ? "Manage incoming customer tile orders & site dispatches"
                    : "Track your tile bookings, boxes & live delivery updates"}
                </p>
              </div>
            </div>
          </div>

          {/* Right Status & Count Badges */}
          <div className="flex items-center gap-2.5">
            {myOrders && myOrders.length > 0 && (
              <span className="bg-white text-slate-800 font-black px-3.5 py-2 rounded-full text-xs border border-slate-200/80 shadow-sm">
                {myOrders.length} {myOrders.length === 1 ? "Order" : "Orders"}
              </span>
            )}

            <div className="flex items-center gap-2 bg-slate-900 text-amber-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border border-slate-800 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              <FiClock size={12} />
              <span>{userData?.role || 'Guest'} Panel</span>
            </div>
          </div>
        </div>

        {/* ================= ORDERS CONTAINER ================= */}
        {!myOrders || myOrders.length === 0 ? (
          /* Modern Empty Orders State View */
          <div className="bg-white rounded-3xl border border-slate-200/70 shadow-xl shadow-slate-200/40 p-10 md:p-14 text-center max-w-md mx-auto mt-10">
            <div className="w-20 h-20 bg-amber-50 border-2 border-dashed border-amber-300 rounded-3xl flex items-center justify-center mx-auto mb-6 text-amber-500 shadow-inner">
              <FiLayers size={34} />
            </div>

            <h3 className="text-2xl font-black text-slate-900 tracking-tight">
              No Tile Orders Found
            </h3>

            <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto leading-relaxed">
              {isOwner
                ? "Your showroom hasn't received any customer tile requests yet. Live orders will appear here automatically!"
                : "Looks like you haven't booked any floor, wall, or designer tiles yet."}
            </p>

            {userData?.role === "user" && (
              <button
                onClick={() => navigate("/")}
                className="mt-7 inline-flex items-center gap-2.5 bg-slate-900 hover:bg-amber-400 text-amber-400 hover:text-slate-950 px-7 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg shadow-slate-900/15 active:scale-95 transition-all cursor-pointer group"
              >
                Explore Soni Tiles
                <FiArrowRight
                  size={16}
                  className="transform group-hover:translate-x-1 transition-transform"
                />
              </button>
            )}
          </div>
        ) : (
          /* Stack List Wrapper */
          <div className="space-y-5">
            {/* Subtle Live Sync Strip */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-white rounded-2xl border border-slate-200/70 text-xs text-slate-500 shadow-sm">
              <span className="flex items-center gap-2 font-semibold">
                <FiShield className="text-amber-500" size={14} />
                Real-time order &amp; dispatch status active
              </span>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Live Synced
              </span>
            </div>

            {myOrders.map((order, index) => (
              <div
                key={order._id || index}
                className="bg-white rounded-3xl p-2 md:p-3 border border-slate-200/70 shadow-sm transition-all duration-300 hover:shadow-md hover:border-amber-300/80"
              >
                {userData?.role === "user" ? (
                  <UserOrderCard data={order} />
                ) : userData?.role === "owner" ? (
                  <OwnerOrderCard data={order} />
                ) : null}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyOrders;