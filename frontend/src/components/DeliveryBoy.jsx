import React, { useEffect, useState } from 'react';
import Nav from './Nav';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { serverUrl } from '../App';
import DeliveryBoyTracking from './DeliveryBoyTracking';
import { ClipLoader } from 'react-spinners';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function DeliveryBoy() {
  const { userData, socket } = useSelector((state) => state.user);

  const [currentOrder, setCurrentOrder] = useState(null);
  const [availableAssignments, setAvailableAssignments] = useState([]);
  const [otp, setOtp] = useState('');
  const [showOtpBox, setShowOtpBox] = useState(false);
  const [todayDeliveries, setTodayDeliveries] = useState([]);
  const [deliveryBoyLocation, setDeliveryBoyLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const ratePerDelivery = 50;
  const totalEarning = (todayDeliveries || []).reduce(
    (sum, d) => sum + (d.count || 0) * ratePerDelivery,
    0
  );

  // ------------------- Geolocation -------------------
  useEffect(() => {
    if (!socket || userData.role !== 'deliveryBoy') return;
    let watchId;

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          setDeliveryBoyLocation({ lat: latitude, lon: longitude });
          socket.emit('updateLocation', {
            latitude,
            longitude,
            userId: userData._id,
          });
        },
        (error) => {
          console.log(error);
        },
        { enableHighAccuracy: true }
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [socket, userData]);

  // ------------------- API Calls -------------------
  const getAssignments = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-assignments`, {
        withCredentials: true,
      });
      setAvailableAssignments(result.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const getCurrentOrder = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-current-order`, {
        withCredentials: true,
      });
      setCurrentOrder(result.data || null);
    } catch (error) {
      console.log(error);
    }
  };

  const handleTodayDeliveries = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-today-deliveries`, {
        withCredentials: true,
      });
      setTodayDeliveries(result.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const acceptOrder = async (assignmentId) => {
    try {
      await axios.get(`${serverUrl}/api/order/accept-order/${assignmentId}`, {
        withCredentials: true,
      });
      await getCurrentOrder();
    } catch (error) {
      console.log(error);
    }
  };

  const sendOtp = async () => {
    setLoading(true);
    try {
      await axios.post(
        `${serverUrl}/api/order/send-delivery-otp`,
        { orderId: currentOrder._id, shopOrderId: currentOrder.shopOrder._id },
        { withCredentials: true }
      );
      setShowOtpBox(true);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setMessage('');
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/verify-delivery-otp`,
        { orderId: currentOrder._id, shopOrderId: currentOrder.shopOrder._id, otp },
        { withCredentials: true }
      );
      setMessage(result.data.message || 'OTP verified!');
      setCurrentOrder(null);
      setOtp('');
      setShowOtpBox(false);
      handleTodayDeliveries();
    } catch (error) {
      console.log(error);
    }
  };

  // ------------------- Socket Listener -------------------
  useEffect(() => {
    if (!socket) return;
    const handleNewAssignment = (data) => {
      setAvailableAssignments((prev) => [...(prev || []), data]);
    };
    socket.on('newAssignment', handleNewAssignment);
    return () => socket.off('newAssignment', handleNewAssignment);
  }, [socket]);

  // ------------------- Initial Load -------------------
  useEffect(() => {
    if (!userData) return;
    getAssignments();
    getCurrentOrder();
    handleTodayDeliveries();
  }, [userData]);

  // ------------------- Render -------------------
  return (
    <div className="w-screen min-h-screen flex flex-col gap-6 items-center bg-[#fafafa] text-slate-800 overflow-y-auto pb-12 selection:bg-amber-200">
      <Nav />
      
      <div className="w-full max-w-[800px] flex flex-col gap-6 items-center px-4">
        
        {/* Profile Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-start items-center w-full text-center gap-2 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-amber-400" />
          <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900">
            Welcome back, <span className="text-amber-500">{userData?.fullName}</span> 👋
          </h1>
          <p className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100 flex gap-4 mt-1">
            <span><strong className="text-slate-700">Lat:</strong> {deliveryBoyLocation?.lat?.toFixed(4) || 'N/A'}</span>
            <span><strong className="text-slate-700">Lon:</strong> {deliveryBoyLocation?.lon?.toFixed(4) || 'N/A'}</span>
          </p>
        </div>

        {/* Earning & Delivery Analytics Section */}
        <div className="bg-white rounded-3xl shadow-sm p-6 w-full border border-slate-100 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Today's Deliveries</h2>
              <p className="text-xs font-medium text-slate-400">Hourly breakdown of completed orders</p>
            </div>
            
            <div className="px-5 py-3 bg-amber-50 rounded-2xl border border-amber-200/40 text-left flex items-center gap-4 min-w-[180px]">
              <div className="w-10 h-10 rounded-full bg-amber-400/10 flex items-center justify-center font-bold text-amber-600 text-lg">₹</div>
              <div>
                <p className="text-[11px] font-extrabold text-amber-600 uppercase tracking-wider">Today's Earning</p>
                <span className="text-xl font-black text-slate-900">₹{totalEarning}</span>
              </div>
            </div>
          </div>

          <div className="w-full pr-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={todayDeliveries || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} stroke="#94a3b8" fontSize={11} fontWeight={600} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} fontWeight={600} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                  formatter={(value) => [value, 'Orders']} 
                  labelFormatter={(label) => `Time: ${label}:00`} 
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Available Orders Section */}
        {!currentOrder && (
          <div className="bg-white rounded-3xl p-6 shadow-sm w-full border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-5 rounded-full bg-amber-400 block"></span>
              <h2 className="text-lg font-black tracking-tight text-slate-900">Available Orders</h2>
            </div>
            
            <div className="flex flex-col gap-4">
              {availableAssignments?.length > 0 ? (
                availableAssignments.map((a, index) => (
                  <div className="border border-slate-100 bg-slate-50/40 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:border-amber-200 hover:bg-white hover:shadow-md hover:shadow-amber-100/30" key={index}>
                    <div className="space-y-1">
                      <p className="text-sm font-black text-slate-900">{a?.shopName}</p>
                      <p className="text-xs font-semibold text-slate-500">
                        <span className="text-slate-400 font-medium">Delivery Address:</span> {a?.deliveryAddress?.text}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-600">{a?.items?.length} items</span>
                        <span className="text-[11px] font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 text-amber-600">₹{a?.subtotal}</span>
                      </div>
                    </div>
                    
                    <button
                      className="w-full md:w-auto bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-5 py-2 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95 shrink-0"
                      onClick={() => acceptOrder(a.assignmentId)}
                    >
                      Accept Order
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">No Orders Available Right Now</p>
                  <p className="text-[11px] text-slate-400 mt-1">New requests will pop up automatically.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Current Active Order Section */}
        {currentOrder && (
          <div className="bg-white rounded-3xl p-6 shadow-sm w-full border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-400" />
            
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-5 rounded-full bg-emerald-400 block"></span>
              <h2 className="text-lg font-black tracking-tight text-slate-900">📦 Active Task</h2>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-4 space-y-1">
              <p className="font-black text-sm text-slate-900">{currentOrder?.shopOrder?.shop?.name}</p>
              <p className="text-xs font-semibold text-slate-500">{currentOrder?.deliveryAddress?.text}</p>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-600">
                  {currentOrder?.shopOrder?.shopOrderItems?.length || 0} items
                </span>
                <span className="text-[11px] font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-emerald-600">
                  ₹{currentOrder?.shopOrder?.subtotal || 0}
                </span>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-inner mb-4">
              <DeliveryBoyTracking
                data={{
                  deliveryBoyLocation: deliveryBoyLocation || {
                    lat: userData.location.coordinates[1],
                    lon: userData.location.coordinates[0],
                  },
                  customerLocation: {
                    lat: currentOrder.deliveryAddress.latitude,
                    lon: currentOrder.deliveryAddress.longitude,
                  },
                }}
              />
            </div>

            {!showOtpBox ? (
              <button
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3 px-4 rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center text-sm uppercase tracking-wide"
                onClick={sendOtp}
                disabled={loading}
              >
                {loading ? <ClipLoader size={18} color="white" /> : 'Arrived & Mark As Delivered'}
              </button>
            ) : (
              <div className="p-4 border border-amber-200 bg-amber-50/40 rounded-2xl animate-in fade-in duration-300">
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Enter Secure OTP sent to <span className="text-amber-600 font-extrabold">{currentOrder.user.fullName}</span>
                </p>
                
                <input
                  type="number"
                  className="w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl mb-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  placeholder="X X X X X X"
                  onChange={(e) => setOtp(e.target.value)}
                  value={otp}
                />
                
                {message && (
                  <p className="text-center text-emerald-600 font-extrabold text-sm bg-emerald-50 border border-emerald-100 py-1.5 rounded-lg mb-3">
                    {message}
                  </p>
                )}
                
                <button
                  className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-sm active:scale-95"
                  onClick={verifyOtp}
                >
                  Verify & Complete Order
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default DeliveryBoy;