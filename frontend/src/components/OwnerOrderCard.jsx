import axios from 'axios';
import React, { useState } from 'react';
import { MdPhone, MdLocationOn } from "react-icons/md";
import { FiUser, FiPackage, FiTruck, FiLayers, FiCreditCard, FiClock } from "react-icons/fi"; // Added FiClock
import { serverUrl } from '../App';
import { useDispatch } from 'react-redux';
import { updateOrderStatus } from '../redux/userSlice';

function OwnerOrderCard({ data }) {
  const [availableBoys, setAvailableBoys] = useState([]);
  const dispatch = useDispatch();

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

  // API Status updater engine (Safe & Unchanged)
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

  // Helper dynamic colors for Order Statuses
  const getStatusBadge = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'preparing': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'out of delivery': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 p-5 space-y-5 relative overflow-hidden text-left">
      
      {/* Top Header Row: User Info & Payment Status */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-slate-100 rounded-lg text-slate-600">
              <FiUser size={14} />
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              {data?.user?.fullName || "Guest Customer"}
            </h2>
          </div>
          <p className="text-xs text-slate-400 pl-7">{data?.user?.email}</p>
          
          <a 
            href={`tel:${data?.user?.mobile}`} 
            className="flex items-center gap-1.5 text-xs text-blue-600 font-bold pl-7 mt-1 hover:underline"
          >
            <MdPhone size={14} />
            <span>{data?.user?.mobile || "No Mobile"}</span>
          </a>

          {/* 🕒 Flipkart Style Timestamp Badge */}
          <div className="pl-7 mt-2">
            <p className="text-slate-500 font-bold text-[11px] flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md w-fit">
              <FiClock size={11} className="text-slate-400" /> {formatDate(data?.createdAt)}
            </p>
          </div>
        </div>

        {/* Flipkart Style Payment Method Banner */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <FiCreditCard size={14} className="text-slate-500" />
          <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            {data?.paymentMethod === "online" ? (
              <span>Online: <span className={data?.payment ? "text-emerald-600" : "text-rose-500"}>{data?.payment ? "PAID" : "PENDING"}</span></span>
            ) : (
              <span>Method: <span className="text-amber-600">{data?.paymentMethod || "COD"}</span></span>
            )}
          </div>
        </div>
      </div>

      {/* Delivery Address Details */}
      <div className="flex gap-2 text-slate-600 text-xs bg-slate-50/50 p-3 rounded-xl border border-slate-100">
        <MdLocationOn size={16} className="text-rose-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium text-slate-700 leading-relaxed">
            {data?.deliveryAddress?.text || "No address supplied"}
          </p>
          <p className="text-[10px] text-slate-400 font-mono">
            GPS Mapping Context: [ Lat: {data?.deliveryAddress?.latitude || 0} , Lon: {data?.deliveryAddress?.longitude || 0} ]
          </p>
        </div>
      </div>

      {/* Ordered Items Horizontal Carousel */}
      <div className="space-y-2">
        <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
          <FiPackage size={12} className="text-amber-500" /> Items Summary
        </h4>
        <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
          {data?.shopOrders?.shopOrderItems
            ?.filter(i => i?.item)
            ?.map((item, index) => (
              <div key={index} className="flex-shrink-0 w-36 border border-slate-200 rounded-xl p-2 bg-white shadow-sm flex flex-col justify-between">
                <img
                  src={item?.item?.image || "/no-image.png"}
                  alt=""
                  className="w-full h-20 object-cover rounded-lg border border-slate-100"
                />
                <div className="mt-1.5">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1">
                    {item?.item?.name || "Stock Item"}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                    {item?.quantity} Pcs × ₹{item?.price}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Control Action Center: Status Badges and Triggers */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
        
        {/* Dynamic Left Status Indicators */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <FiLayers size={12} /> Live Status:
          </span>
          <span className={`px-2.5 py-1 text-xs font-extrabold border rounded-lg uppercase tracking-wider ${getStatusBadge(data?.shopOrders?.status)}`}>
            {data?.shopOrders?.status || "Pending"}
          </span>
        </div>

        {/* Premium Flipkart Blue Dropdown Selector */}
        <div className="relative">
          <select
            className="rounded-xl border border-slate-200 bg-white pl-3 pr-8 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer appearance-none transition-all"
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
          {/* Custom absolute layout indicator arrow */}
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>

      {/* Delivery Logistics Console Box */}
      {data?.shopOrders?.status === "out of delivery" && (
        <div className="mt-2 p-3 border border-indigo-100 rounded-xl text-xs bg-indigo-50/40 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-indigo-950 uppercase tracking-wider text-[11px]">
            <FiTruck size={13} className="text-indigo-600" />
            {data?.shopOrders?.assignedDeliveryBoy ? (
              <span>Assigned Delivery Personnel</span>
            ) : (
              <span>Available Couriers Nearby</span>
            )}
          </div>

          <div className="text-slate-600 font-medium">
            {availableBoys?.length > 0 ? (
              <div className="space-y-1">
                {availableBoys.map((b, i) => (
                  <div key={i} className="bg-white px-2 py-1 rounded border border-indigo-100/60 font-semibold text-slate-700 flex justify-between">
                    <span>👤 {b?.fullName}</span>
                    <span className="text-indigo-600 font-mono">{b?.mobile}</span>
                  </div>
                ))}
              </div>
            ) : data?.shopOrders?.assignedDeliveryBoy ? (
              <div className="bg-white p-2 rounded-xl border border-indigo-100/60 font-bold text-slate-700 flex items-center justify-between">
                <span>👤 {data.shopOrders.assignedDeliveryBoy.fullName}</span>
                <a href={`tel:${data.shopOrders.assignedDeliveryBoy.mobile}`} className="text-blue-600 font-mono hover:underline bg-blue-50 px-2 py-0.5 rounded">
                  {data.shopOrders.assignedDeliveryBoy.mobile}
                </a>
              </div>
            ) : (
              <div className="text-slate-400 italic flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                Waiting for delivery boy nodes to pick up request...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Net Payable Total Box */}
      <div className="flex items-center justify-between pt-2 text-right border-t border-slate-100/60">
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Net Bill Value</span>
        <div className="font-black text-slate-900 text-base tracking-tight">
          Total: <span className="text-emerald-600">₹{data?.shopOrders?.subtotal || 0}</span>
        </div>
      </div>

    </div>
  );
}

export default OwnerOrderCard;