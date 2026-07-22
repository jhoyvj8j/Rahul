import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { serverUrl } from '../App'
import { IoIosArrowRoundBack } from "react-icons/io";
import DeliveryBoyTracking from '../components/DeliveryBoyTracking'
import { useSelector } from 'react-redux'
import { FiMapPin, FiPackage, FiPhone, FiUser } from 'react-icons/fi';

function TrackOrderPage() {
  const { orderId } = useParams()
  const [currentOrder, setCurrentOrder] = useState()
  const [liveLocations, setLiveLocations] = useState({})
  const navigate = useNavigate()

  const socket = useSelector(state => state.user.socket)

  // 🔹 Get order details
  const handleGetOrder = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/order/get-order-by-id/${orderId}`,
        { withCredentials: true }
      )
      setCurrentOrder(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  // 🔥 FIXED SOCKET LISTENER
  useEffect(() => {
    if (!socket) {
      console.log("Socket not ready yet")
      return
    }

    const handleLocationUpdate = ({ deliveryBoyId, latitude, longitude }) => {
      setLiveLocations(prev => ({
        ...prev,
        [deliveryBoyId]: {
          lat: latitude,
          lon: longitude
        }
      }))
    }

    socket.on('updateDeliveryLocation', handleLocationUpdate)

    return () => {
      socket.off('updateDeliveryLocation', handleLocationUpdate)
    }
  }, [socket])

  // 🔹 Fetch order when page loads
  useEffect(() => {
    handleGetOrder()
  }, [orderId])

  return (
    <div className='w-full min-h-screen bg-[#fafafa] pb-12 text-slate-800 selection:bg-amber-200'>
      <div className='max-w-4xl mx-auto p-4 flex flex-col gap-6'>
        
        {/* Back Button & Header */}
        <div className='flex items-center gap-3 mt-4 mb-2 group fit-content w-fit'>
          <button 
            onClick={() => navigate("/")}
            className='p-2 bg-white rounded-full shadow-sm border border-slate-100 text-slate-700 hover:text-amber-500 hover:shadow-md transition-all active:scale-90'
          >
            <IoIosArrowRoundBack size={28} />
          </button>
          <div>
            <h1 className='text-xl md:text-2xl font-black tracking-tight text-slate-900'>Track Order</h1>
            <p className='text-[11px] font-bold text-slate-400 uppercase tracking-wider'>ID: {orderId?.slice(-8)}</p>
          </div>
        </div>

        {/* Shop Orders Loop */}
        {currentOrder?.shopOrders?.map((shopOrder, index) => (
          <div
            className='bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-5 relative overflow-hidden transition-all duration-300 hover:shadow-md'
            key={index}
          >
            {/* Top Indicator Accent */}
            <div className={`absolute top-0 left-0 right-0 h-1.5 ${shopOrder.status === "delivered" ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            
            {/* Header: Shop Name & Status Badge */}
            <div className='flex items-center justify-between w-full border-b border-slate-100 pb-3'>
              <h2 className='text-lg font-black tracking-tight text-slate-900'>
                {shopOrder.shop.name}
              </h2>
              <div>
                {shopOrder.status === "delivered" ? (
                  <span className='text-[11px] font-black px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 uppercase tracking-wider'>
                    Delivered
                  </span>
                ) : (
                  <span className='text-[11px] font-black px-3 py-1 bg-amber-50 text-amber-600 rounded-full border border-amber-100 uppercase tracking-wider animate-pulse'>
                    On The Way
                  </span>
                )}
              </div>
            </div>

            {/* Order Details Grid */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/50'>
              <div className='space-y-1.5'>
                <p className='text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5'>
                  <FiPackage className='text-slate-400' size={13} /> Order Items
                </p>
                <p className='text-sm font-black text-slate-800 leading-relaxed'>
                  {shopOrder.shopOrderItems?.map(i => i.name).join(", ")}
                </p>
                <p className='text-xs font-bold text-slate-500 pt-1'>
                  <span className='text-slate-400 font-medium'>Total Paid:</span> <strong className='text-slate-900 font-extrabold text-sm'>₹{shopOrder.subtotal}</strong>
                </p>
              </div>

              <div className='space-y-1.5 border-t md:border-t-0 md:border-l border-slate-200/60 pt-3 md:pt-0 md:pl-4'>
                <p className='text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5'>
                  <FiMapPin className='text-slate-400' size={13} /> Destination
                </p>
                <p className='text-xs font-semibold text-slate-600 leading-relaxed'>
                  {currentOrder.deliveryAddress?.text}
                </p>
              </div>
            </div>

            {/* Delivery Executive Status Info */}
            {shopOrder.status !== "delivered" && (
              <div className='border border-slate-100 bg-white rounded-2xl p-4 flex flex-col gap-3'>
                {shopOrder.assignedDeliveryBoy ? (
                  <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 rounded-full bg-amber-400/10 flex items-center justify-center text-amber-500'>
                        <FiUser size={18} />
                      </div>
                      <div>
                        <p className='text-[10px] font-bold text-slate-400 uppercase tracking-wider'>Delivery Hero</p>
                        <p className='text-sm font-black text-slate-900'>{shopOrder.assignedDeliveryBoy.fullName}</p>
                      </div>
                    </div>
                    
                    <a 
                      href={`tel:${shopOrder.assignedDeliveryBoy.mobile}`}
                      className='inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-amber-400 hover:text-slate-950 text-white text-xs font-black rounded-xl uppercase tracking-wider shadow-sm transition-all active:scale-95'
                    >
                      <FiPhone size={13} />
                      Call Rider
                    </a>
                  </div>
                ) : (
                  <div className='py-2 px-1 flex items-center gap-3 text-slate-500'>
                    <div className='w-2 h-2 rounded-full bg-amber-400 animate-ping' />
                    <p className='text-xs font-bold tracking-wide text-slate-500'>
                      Finding the nearest delivery partner...
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Real-time Tracking Map Component Container */}
            {shopOrder.assignedDeliveryBoy &&
              shopOrder.status !== "delivered" &&
              currentOrder?.deliveryAddress && (
                <div className="w-full rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
                  <DeliveryBoyTracking
                    data={{
                      deliveryBoyLocation:
                        liveLocations[shopOrder.assignedDeliveryBoy._id] || {
                          lat: shopOrder.assignedDeliveryBoy.location.coordinates[1],
                          lon: shopOrder.assignedDeliveryBoy.location.coordinates[0]
                        },
                      customerLocation: {
                        lat: currentOrder.deliveryAddress.latitude,
                        lon: currentOrder.deliveryAddress.longitude
                      }
                    }}
                  />
                </div>
              )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default TrackOrderPage