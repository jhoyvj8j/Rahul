import React, { useEffect } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiPackage, FiClock, FiAlertCircle } from "react-icons/fi"; // Premium next level icons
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
  }, [socket, myOrders, userData._id, dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center p-4 md:p-8 lg:p-12 text-slate-800 antialiased">
      <div className="w-full max-w-3xl">

        {/* ================= HEADER SECTION ================= */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/")}
              className="p-2.5 bg-white hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group"
              title="Back to Dashboard"
            >
              <IoIosArrowRoundBack
                size={26}
                className="transform group-hover:-translate-x-1 transition-transform"
              />
            </button>

            <div className="flex items-center gap-3">
              <span className="p-2.5 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-xl shadow-md text-slate-950 flex items-center justify-center">
                <FiPackage size={22} />
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">
                Order <span className="text-amber-500">History</span>
              </h1>
            </div>
          </div>

          {/* Active Status Pulse */}
          <div className="flex items-center gap-2 bg-amber-50 text-amber-800 px-3 py-1.5 rounded-full text-xs font-bold border border-amber-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <FiClock size={12} />
            <span className="capitalize">{userData?.role || 'Guest'} Panel</span>
          </div>
        </div>

        {/* ================= ORDERS CONTAINER ================= */}
        {!myOrders || myOrders.length === 0 ? (
          /* Next Level Empty Orders State View */
          <div className="bg-white rounded-3xl border border-amber-100 shadow-xl shadow-slate-200/40 p-12 text-center max-w-md mx-auto mt-12">
            <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
              <FiAlertCircle size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">No Orders Found</h3>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto leading-relaxed">
              {userData?.role === "owner" 
                ? "Your shop hasn't received any customers requests yet. Stay tuned!" 
                : "Looks like you haven't booked any healthy fruit baskets yet."
              }
            </p>
            {userData?.role === "user" && (
              <button
                onClick={() => navigate("/")}
                className="mt-5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-950 px-5 py-2.5 rounded-xl text-xs font-black shadow-md shadow-amber-400/10 active:scale-95 transition-all"
              >
                Browse Shop Now
              </button>
            )}
          </div>
        ) : (
          /* Stack List wrapper with micro-interactions */
          <div className="space-y-4">
            {myOrders.map((order, index) => (
              <div 
                key={order._id || index} 
                className="bg-white rounded-2xl p-2 border border-slate-200/60 shadow-sm transition-all duration-300 hover:shadow-md hover:border-amber-200"
              >
                {userData.role === "user" ? (
                  <UserOrderCard data={order} />
                ) : userData.role === "owner" ? (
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