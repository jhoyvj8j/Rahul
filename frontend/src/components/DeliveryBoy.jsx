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
  const [errorMsg, setErrorMsg] = useState('');
  const [acceptingId, setAcceptingId] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const ratePerDelivery = 50;
  const totalEarning = (todayDeliveries || []).reduce(
    (sum, d) => sum + (d.count || 0) * ratePerDelivery,
    0
  );

  // ------------------- Geolocation -------------------
  useEffect(() => {
    if (!socket || userData?.role !== 'deliveryBoy') return;
    let watchId = null;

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
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, [socket, userData]);

  // ------------------- API Calls -------------------
  const getAssignments = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-assignments`, {
        withCredentials: true,
      });
      setAvailableAssignments(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const getCurrentOrder = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-current-order`, {
        withCredentials: true,
      });
      setCurrentOrder(result.data?._id ? result.data : null);
    } catch (error) {
      console.log(error);
    }
  };

  const handleTodayDeliveries = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-today-deliveries`, {
        withCredentials: true,
      });
      setTodayDeliveries(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const getErrorText = (error) =>
    error?.response?.data?.message || 'Kuch galat ho gaya, dobara try karein.';

  const acceptOrder = async (assignmentId) => {
    setErrorMsg('');
    setMessage('');
    setAcceptingId(assignmentId);
    try {
      await axios.get(`${serverUrl}/api/order/accept-order/${assignmentId}`, {
        withCredentials: true,
      });
      await getCurrentOrder();
    } catch (error) {
      console.log(error);
      setErrorMsg(getErrorText(error));
      getAssignments();
    } finally {
      setAcceptingId(null);
    }
  };

  const sendOtp = async () => {
    if (!currentOrder?.shopOrder?._id) return;
    setErrorMsg('');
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
      setErrorMsg(getErrorText(error));
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!currentOrder?.shopOrder?._id) return;
    if (!otp.trim()) {
      setErrorMsg('Pehle OTP daalein.');
      return;
    }
    setMessage('');
    setErrorMsg('');
    setVerifying(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/verify-delivery-otp`,
        { orderId: currentOrder._id, shopOrderId: currentOrder.shopOrder._id, otp: otp.trim() },
        { withCredentials: true }
      );
      setMessage(result.data?.message || 'OTP verified!');
      setCurrentOrder(null);
      setOtp('');
      setShowOtpBox(false);
      handleTodayDeliveries();
      getAssignments();
    } catch (error) {
      console.log(error);
      setErrorMsg(getErrorText(error));
    } finally {
      setVerifying(false);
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

  // ------------------- Derived Data -------------------
  const totalOrders = todayDeliveries.reduce((sum, d) => sum + (d.count || 0), 0);

  const coords = userData?.location?.coordinates;
  const riderLocation =
    deliveryBoyLocation || (coords?.length === 2 ? { lat: coords[1], lon: coords[0] } : null);

  const lat = currentOrder?.deliveryAddress?.latitude;
  const lon = currentOrder?.deliveryAddress?.longitude;
  const customerLocation = lat != null && lon != null ? { lat, lon } : null;

  // ------------------- Render -------------------
  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-[#faf8f4] text-[#161616] overflow-x-hidden pb-12 selection:bg-[#b8862b]/30">
      <Nav />

      <main className="w-full max-w-6xl flex flex-col gap-4 sm:gap-6 px-3 sm:px-6 pt-4 sm:pt-6">
        {/* Hero Card */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1c1d21] text-white p-5 sm:p-8 shadow-xl">
          <div className="absolute -right-16 -top-20 w-56 h-56 rounded-full bg-[#c8962e]/20 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d9ab45]">Delivery Dashboard</p>
              <h1 className="mt-1 text-xl sm:text-3xl font-black tracking-tight break-words">
                Welcome back, <span className="text-[#d9ab45]">{userData?.fullName}</span> 👋
              </h1>
            </div>
            <div className="self-start sm:self-auto flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-4 py-2 text-xs font-semibold text-slate-200">
              <span className={`w-2 h-2 shrink-0 rounded-full ${deliveryBoyLocation ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              <span>
                {deliveryBoyLocation
                  ? `${deliveryBoyLocation.lat.toFixed(4)}, ${deliveryBoyLocation.lon.toFixed(4)}`
                  : 'Location N/A'}
              </span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#8a621b] via-[#e0b54f] to-[#b8862b]" />
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="col-span-2 lg:col-span-1 rounded-2xl p-5 bg-gradient-to-br from-[#d9ab45] to-[#a9771f] text-[#161616] shadow-lg shadow-[#b8862b]/20">
            <p className="text-[11px] font-extrabold uppercase tracking-wider">Today's Earning</p>
            <p className="mt-1 text-3xl font-black">₹{totalEarning}</p>
          </div>
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#b8862b]/20 shadow-[0_10px_30px_-18px_rgba(28,29,33,0.25)] p-4 sm:p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Delivered</p>
            <p className="mt-1 text-2xl sm:text-3xl font-black">{totalOrders}</p>
          </div>
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#b8862b]/20 shadow-[0_10px_30px_-18px_rgba(28,29,33,0.25)] p-4 sm:p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Per Delivery</p>
            <p className="mt-1 text-2xl sm:text-3xl font-black">₹{ratePerDelivery}</p>
          </div>
        </section>

        {/* Alerts */}
        {message && (
          <p role="status" className="text-center text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            {message}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="text-center text-sm font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
            {errorMsg}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 items-start">
          {/* Orders / Active Task (mobile par pehle) */}
          <div className="lg:col-span-3 min-w-0">
            {!currentOrder ? (
              <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#b8862b]/20 shadow-[0_10px_30px_-18px_rgba(28,29,33,0.25)] p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 rounded-full bg-[#b8862b]" />
                    <h2 className="text-lg font-black tracking-tight">Available Orders</h2>
                  </div>
                  <span className="text-xs font-black px-3 py-1 rounded-full bg-[#1c1d21] text-[#d9ab45]">
                    {availableAssignments.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {availableAssignments.length > 0 ? (
                    availableAssignments.map((a, index) => (
                      <div
                        key={a?.assignmentId || index}
                        className="rounded-2xl border border-slate-200/80 bg-[#fdfcf9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#b8862b] hover:shadow-md"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <p className="text-sm font-black break-words">{a?.shopName}</p>
                          <p className="text-xs font-medium text-slate-600 break-words">
                            <span className="text-slate-400">Delivery Address:</span> {a?.deliveryAddress?.text}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                              {a?.items?.length || 0} items
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#b8862b]/10 border border-[#b8862b]/20 text-[#8a621b]">
                              ₹{a?.subtotal || 0}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="w-full sm:w-auto shrink-0 rounded-xl bg-[#1c1d21] text-[#e0b54f] px-5 py-3 text-xs font-black uppercase tracking-wider transition-all hover:bg-black active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                          onClick={() => acceptOrder(a.assignmentId)}
                          disabled={acceptingId !== null}
                        >
                          {acceptingId === a?.assignmentId ? 'Accepting...' : 'Accept Order'}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-[#b8862b]/40 bg-[#b8862b]/5">
                      <p className="text-3xl mb-2">📦</p>
                      <p className="text-xs font-black uppercase tracking-wider text-slate-600">No Orders Available Right Now</p>
                      <p className="text-[11px] text-slate-500 mt-1">New requests will pop up automatically.</p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#b8862b]/20 shadow-[0_10px_30px_-18px_rgba(28,29,33,0.25)] p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 rounded-full bg-[#b8862b]" />
                  <h2 className="text-lg font-black tracking-tight">📦 Active Task</h2>
                </div>

                <div className="rounded-2xl bg-[#1c1d21] text-white p-4 mb-4 space-y-1.5">
                  <p className="text-sm font-black text-[#e0b54f] break-words">{currentOrder.shopOrder?.shop?.name}</p>
                  <p className="text-xs font-medium text-slate-300 break-words">{currentOrder.deliveryAddress?.text}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/10">
                      {currentOrder.shopOrder?.shopOrderItems?.length || 0} items
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#c8962e] text-[#161616]">
                      ₹{currentOrder.shopOrder?.subtotal || 0}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-hidden rounded-2xl border border-slate-200 mb-4">
                  {riderLocation && customerLocation ? (
                    <DeliveryBoyTracking data={{ deliveryBoyLocation: riderLocation, customerLocation }} />
                  ) : (
                    <p className="py-12 px-4 text-center text-xs font-bold text-slate-500">
                      Map ke liye location ka intezaar hai...
                    </p>
                  )}
                </div>

                {!showOtpBox ? (
                  <button
                    type="button"
                    className="w-full flex items-center justify-center rounded-xl bg-gradient-to-r from-[#d9ab45] to-[#a9771f] text-[#161616] font-black py-3.5 px-4 text-xs sm:text-sm uppercase tracking-wide shadow-md transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                    onClick={sendOtp}
                    disabled={loading}
                  >
                    {loading ? <ClipLoader size={18} color="#161616" /> : 'Arrived & Mark As Delivered'}
                  </button>
                ) : (
                  <form
                    className="p-4 rounded-2xl border border-[#b8862b]/30 bg-[#b8862b]/5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      verifyOtp();
                    }}
                  >
                    <p className="text-xs font-bold text-slate-700 mb-3">
                      Enter Secure OTP sent to{' '}
                      <span className="font-extrabold text-[#8a621b]">{currentOrder.user?.fullName}</span>
                    </p>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-label="OTP"
                      className="w-full min-w-0 mb-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-lg font-black tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#b8862b]"
                      placeholder="Enter OTP"
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      value={otp}
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#1c1d21] text-[#e0b54f] py-3 text-xs font-black uppercase tracking-wider transition-all hover:bg-black active:scale-95 disabled:opacity-60"
                      disabled={verifying}
                    >
                      {verifying ? 'Verifying...' : 'Verify & Complete Order'}
                    </button>
                    <button
                      type="button"
                      className="w-full mt-3 text-xs font-bold text-[#8a621b] underline disabled:opacity-60"
                      onClick={sendOtp}
                      disabled={loading}
                    >
                      {loading ? 'Sending...' : 'Resend OTP'}
                    </button>
                  </form>
                )}
              </section>
            )}
          </div>

          {/* Chart */}
          <section className="lg:col-span-2 min-w-0 bg-white rounded-2xl sm:rounded-3xl border border-[#b8862b]/20 shadow-[0_10px_30px_-18px_rgba(28,29,33,0.25)] p-4 sm:p-6">
            <h2 className="text-lg font-black tracking-tight">Today's Deliveries</h2>
            <p className="text-xs font-medium text-slate-500 mb-4">Hourly breakdown of completed orders</p>
            {todayDeliveries.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={todayDeliveries} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece7dc" />
                  <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} stroke="#64748b" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#64748b" fontSize={11} />
                  <Tooltip
                    cursor={{ fill: 'rgba(184,134,43,0.08)' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e8dcc0' }}
                    formatter={(value) => [value, 'Orders']}
                    labelFormatter={(label) => `Time: ${label}:00`}
                  />
                  <Bar dataKey="count" fill="#b8862b" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex items-center justify-center rounded-2xl bg-[#faf8f4] text-xs font-bold text-slate-500 text-center px-4">
                Aaj abhi koi delivery nahi hui.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default DeliveryBoy;