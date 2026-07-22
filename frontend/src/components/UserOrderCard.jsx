import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPackage, FiCalendar, FiCreditCard, FiMapPin, FiChevronRight, FiStar, FiClock } from "react-icons/fi"; // Added FiClock
import { serverUrl } from '../App';

function UserOrderCard({ data }) {
  const navigate = useNavigate();
  const [selectedRating, setSelectedRating] = useState({});

  // 🕒 Flipkart-inspired Precise Date & Time Formatting Engine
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

  // Star Rating Submission Engine (Safe & Unchanged)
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

  // Helper mapping function for global order level status colors
  const getGlobalStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'delivered': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'preparing': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'out of delivery': return 'text-indigo-600 bg-indigo-50 border-indigo-200';
      default: return 'text-amber-600 bg-amber-50 border-amber-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 p-4 md:p-5 space-y-4 relative overflow-hidden text-left">
      
      {/* Top Meta Bracket: Order reference & Global status */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100 text-xs font-bold">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 flex items-center justify-center">
            <FiPackage size={14} />
          </span>
          <div>
            <p className="text-slate-900 font-black text-sm tracking-tight">Order ID: #{data?._id?.slice(-6).toUpperCase()}</p>
            {/* 🕒 Flipkart Style Timestamp Display */}
            <p className="text-slate-500 font-bold text-[11px] flex items-center gap-1.5 mt-0.5 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md w-fit">
              <FiClock size={11} className="text-slate-400" /> {formatDate(data?.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Payment Method Badge */}
          <span className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 uppercase tracking-wider text-[10px]">
            <FiCreditCard size={12} />
            {data?.paymentMethod === "cod" ? "COD" : data?.payment ? "Paid" : "Pending"}
          </span>
          
          {/* Global Tracking status */}
          <span className={`px-2.5 py-1 border rounded-lg uppercase tracking-wider text-[10px] ${getGlobalStatusColor(data?.shopOrders?.[0]?.status)}`}>
            {data?.shopOrders?.[0]?.status || "Processing"}
          </span>
        </div>
      </div>

      {/* Nested Shops Map Loop */}
      {data?.shopOrders?.map((shopOrder) => (
        <div key={shopOrder._id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 space-y-3">
          
          {/* Shop Source Metadata info */}
          <div className="flex items-center gap-1.5 text-xs font-black text-slate-700 uppercase tracking-wider">
            <FiMapPin size={13} className="text-rose-500" />
            <span>Fulfillment Center: <span className="text-slate-900">{shopOrder?.shop?.name}</span></span>
          </div>

          {/* Item Sliders Grid Layout */}
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
            {shopOrder?.shopOrderItems
              ?.filter(item => item?.item)
              ?.map((item) => (
                <div key={item._id} className="flex-shrink-0 w-36 border border-slate-200 bg-white rounded-xl p-2 flex flex-col justify-between shadow-sm group/item">
                  
                  <div>
                    <img
                      src={item?.item?.image || "/placeholder.png"}
                      alt="Product item"
                      className="w-full h-20 object-cover rounded-lg border border-slate-100"
                    />
                    <p className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1 group-hover/item:text-blue-600 transition-colors">
                      {item?.item?.name || "Stock Fruit"}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                      {item?.quantity} Pcs × ₹{item?.price}
                    </p>
                  </div>

                  {/* Flipkart-inspired Interactive Star Reviews Component */}
                  {shopOrder?.status === "delivered" && (
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex flex-col gap-0.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Rate Product</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            className="focus:outline-none transition-transform active:scale-125"
                            onClick={() => handleRating(item?.item?._id, star)}
                          >
                            <FiStar 
                              size={13} 
                              className={`transition-colors ${
                                selectedRating[item?.item?._id] >= star
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 hover:text-amber-300'
                              }`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              ))}
          </div>

          {/* Subtotal Segment Info Footer */}
          <div className="flex justify-between items-center text-xs font-bold pt-2 border-t border-slate-200/60">
            <p className="text-slate-600">Subtotal: <span className="text-slate-900 font-black">₹{shopOrder?.subtotal}</span></p>
            <span className="text-[11px] uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Status: {shopOrder?.status}
            </span>
          </div>

        </div>
      ))}

      {/* Global Card Actions Footer */}
      <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Payable Amount</p>
          <p className="font-black text-slate-900 text-lg tracking-tight">
            ₹{data?.totalAmount}
          </p>
        </div>
        
        {/* Flipkart Style Primary Action Tracker Button */}
        <button
          className="bg-[#fb641b] hover:bg-[#ea560d] text-white px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-md shadow-orange-500/10 active:scale-98 flex items-center gap-1 group"
          onClick={() => navigate(`/track-order/${data?._id}`)}
        >
          Track Shipment
          <FiChevronRight size={14} className="transform group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

    </div>
  );
}

export default UserOrderCard;