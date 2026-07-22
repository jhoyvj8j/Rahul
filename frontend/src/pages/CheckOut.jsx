import React, { useEffect, useState } from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { TbCurrentLocation } from "react-icons/tb";
import { IoLocationSharp } from "react-icons/io5";
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import "leaflet/dist/leaflet.css"
import { setAddress, setLocation } from '../redux/mapSlice';
import { MdDeliveryDining } from "react-icons/md";
import { FaCreditCard } from "react-icons/fa";
import axios from 'axios';
import { FaMobileScreenButton } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { addMyOrder, setTotalAmount } from '../redux/userSlice';

function RecenterMap({ location }) {
  if (location.lat && location.lon) {
    const map = useMap()
    map.setView([location.lat, location.lon], 16, { animate: true })
  }
  return null
}

function CheckOut() {
  const { location, address } = useSelector(state => state.map)
  const { cartItems, totalAmount, userData } = useSelector(state => state.user)
  const [addressInput, setAddressInput] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const apiKey = import.meta.env.VITE_GEOAPIKEY
  const deliveryFee = totalAmount > 500 ? 0 : 40
  const AmountWithDeliveryFee = totalAmount + deliveryFee

  // 🎨 Design Framework Colors
  const primaryColor = "#f59e0b"; // Premium Amber/Yellow
  const bgColor = "#fafafa"; // Surface Soft White

  const onDragEnd = (e) => {
    const { lat, lng } = e.target._latlng
    dispatch(setLocation({ lat, lon: lng }))
    getAddressByLatLng(lat, lng)
  }

  const getCurrentLocation = () => {
    const latitude = userData.location.coordinates[1]
    const longitude = userData.location.coordinates[0]
    dispatch(setLocation({ lat: latitude, lon: longitude }))
    getAddressByLatLng(latitude, longitude)
  }

  const getAddressByLatLng = async (lat, lng) => {
    try {
      const result = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&format=json&apiKey=${apiKey}`)
      dispatch(setAddress(result?.data?.results[0].address_line2))
    } catch (error) {
      console.log(error)
    }
  }

  const getLatLngByAddress = async () => {
    try {
      const result = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(addressInput)}&apiKey=${apiKey}`)
      const { lat, lon } = result.data.features[0].properties
      dispatch(setLocation({ lat, lon }))
    } catch (error) {
      console.log(error)
    }
  }

  const handlePlaceOrder = async () => {
    try {
      const result = await axios.post(`${serverUrl}/api/order/place-order`, {
        paymentMethod,
        deliveryAddress: {
          text: addressInput,
          latitude: location.lat,
          longitude: location.lon
        },
        totalAmount: AmountWithDeliveryFee,
        cartItems
      }, { withCredentials: true })

      if (paymentMethod === "cod") {
        dispatch(addMyOrder(result.data))
        navigate("/order-placed")
      } else {
        const orderId = result.data.orderId
        const razorOrder = result.data.razorOrder
        openRazorpayWindow(orderId, razorOrder)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const openRazorpayWindow = (orderId, razorOrder) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: razorOrder.amount,
      currency: 'INR',
      name: "Rahul",
      description: "Food Delivery Website",
      order_id: razorOrder.id,
      handler: async function (response) {
        try {
          const result = await axios.post(`${serverUrl}/api/order/verify-payment`, {
            razorpay_payment_id: response.razorpay_payment_id,
            orderId
          }, { withCredentials: true })
          dispatch(addMyOrder(result.data))
          navigate("/order-placed")
        } catch (error) {
          console.log(error)
        }
      }
    }
    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  useEffect(() => {
    setAddressInput(address)
  }, [address])

  return (
    <div className='min-h-screen flex items-center justify-center p-4 md:p-8 selection:bg-amber-200' style={{ backgroundColor: bgColor }}>
      
      {/* Top Floating Back Button */}
      <div 
        className='absolute top-5 left-5 z-20 p-1.5 bg-white border border-slate-200 rounded-xl hover:bg-amber-400 transition-colors shadow-xs cursor-pointer text-slate-800'
        onClick={() => navigate("/")}
      >
        <IoIosArrowRoundBack size={26} />
      </div>

      {/* Main Checkout Box Container */}
      <div className='w-full max-w-3xl bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-8 relative overflow-hidden transition-all hover:shadow-md'>
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-amber-500" />
        
        <h1 className='text-3xl font-black text-slate-900 tracking-tight'>
          Checkout<span className='text-amber-500'>.</span>
        </h1>

        {/* Section 1: Location Settings */}
        <section className="space-y-3">
          <h2 className='text-xs font-black uppercase tracking-wider flex items-center gap-2 text-slate-700'>
            <IoLocationSharp className='text-amber-500' size={16} /> Delivery Destination
          </h2>
          
          <div className='flex gap-2 w-full'>
            <input 
              type="text" 
              className='flex-1 border border-slate-200 bg-slate-50/40 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all' 
              placeholder='Enter your current address details...' 
              value={addressInput} 
              onChange={(e) => setAddressInput(e.target.value)} 
            />
            <button 
              className='bg-slate-900 text-white hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95' 
              onClick={getLatLngByAddress}
            >
              <IoSearchOutline size={16} />
            </button>
            <button 
              className='bg-amber-400 hover:bg-amber-500 text-slate-950 px-4 py-2.5 rounded-xl flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95' 
              onClick={getCurrentLocation}
            >
              <TbCurrentLocation size={16} />
            </button>
          </div>

          {/* Leaflet Map Card Container */}
          <div className='rounded-2xl border border-slate-100 overflow-hidden shadow-2xs'>
            <div className='h-60 w-full flex items-center justify-center z-0'>
              <MapContainer
                className={"w-full h-full"}
                center={[location?.lat, location?.lon]}
                zoom={16}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterMap location={location} />
                <Marker position={[location?.lat, location?.lon]} draggable eventHandlers={{ dragend: onDragEnd }} />
              </MapContainer>
            </div>
          </div>
        </section>

        {/* Section 2: Payment Gateways Selector */}
        <section className="space-y-3">
          <h2 className='text-xs font-black uppercase tracking-wider text-slate-700'>Payment Option</h2>
          
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            {/* Cash on Delivery option */}
            <div 
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                paymentMethod === "cod" 
                  ? "border-amber-400 bg-amber-50/20 shadow-xs ring-1 ring-amber-400" 
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`} 
              onClick={() => setPaymentMethod("cod")}
            >
              <span className='inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-2xs'>
                <MdDeliveryDining size={20} />
              </span>
              <div>
                <p className='font-black text-sm text-slate-900 tracking-tight'>Cash On Delivery</p>
                <p className='text-[11px] text-slate-400 font-medium'>Pay when your food arrives</p>
              </div>
            </div>

            {/* Online payment option */}
            <div 
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                paymentMethod === "online" 
                  ? "border-amber-400 bg-amber-50/20 shadow-xs ring-1 ring-amber-400" 
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`} 
              onClick={() => setPaymentMethod("online")}
            >
              <div className='flex items-center gap-1.5'>
                <span className='inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-2xs'>
                  <FaCreditCard size={16} />
                </span>
              </div>
              <div>
                <p className='font-black text-sm text-slate-900 tracking-tight'>Instant Online Pay</p>
                <p className='text-[11px] text-slate-400 font-medium'>Razorpay (UPI, Credit/Debit)</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Financial Summary Statement */}
        <section className="space-y-3">
          <h2 className='text-xs font-black uppercase tracking-wider text-slate-700'>Receipt Summary</h2>
          
          <div className='rounded-2xl border border-slate-100 bg-slate-50/40 p-5 space-y-3'>
            {cartItems.map((item, index) => (
              <div key={index} className='flex justify-between text-xs font-bold text-slate-600'>
                <span className='font-semibold'>{item.name} <span className="text-slate-400 font-normal">x {item.quantity}</span></span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            
            <hr className='border-slate-100 my-1' />
            
            <div className='flex justify-between text-xs font-bold text-slate-500'>
              <span>Subtotal</span>
              <span>₹{totalAmount}</span>
            </div>
            
            <div className='flex justify-between text-xs font-bold text-slate-500'>
              <span>Delivery Charges</span>
              <span className={deliveryFee === 0 ? "text-emerald-600 uppercase font-black tracking-wide" : ""}>
                {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
              </span>
            </div>
            
            <hr className='border-slate-200/60 my-1' />
            
            <div className='flex justify-between text-base font-black text-slate-900 pt-1'>
              <span>Final Bill Total</span>
              <span>₹{AmountWithDeliveryFee}</span>
            </div>
          </div>
        </section>

        {/* Dynamic Action Trigger Button */}
        <button 
          className='w-full font-black text-xs uppercase tracking-wider py-4 rounded-xl transition-all duration-200 shadow-sm active:scale-98 cursor-pointer text-slate-950 border border-transparent hover:brightness-95'
          style={{ backgroundColor: primaryColor }}
          onClick={handlePlaceOrder}
        >
          {paymentMethod === "cod" ? "Confirm & Place Order" : "Proceed to Secure Gateway"}
        </button>

      </div>
    </div>
  )
}

export default CheckOut