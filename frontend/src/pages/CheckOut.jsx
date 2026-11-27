import React, { useEffect, useState } from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { TbCurrentLocation } from "react-icons/tb";
import { IoLocationSharp } from "react-icons/io5";
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import L from 'leaflet'
import "leaflet/dist/leaflet.css"
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { setAddress, setLocation } from '../redux/mapSlice';
import { MdDeliveryDining } from "react-icons/md";
import { FaCreditCard, FaLock, FaGem, FaHandshake, FaHome } from "react-icons/fa";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { addMyOrder } from '../redux/userSlice';

/*
  Soni Tiles palette (from the logo)
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

// Leaflet's default marker icon breaks with Vite/Webpack, so point it at the bundled images
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const FREE_DELIVERY_ABOVE = 500
const DELIVERY_FEE = 40

// Cart aur checkout me same unit dikhe. "box" ya "Kg" me se jo chahiye wo rakho.
const UNIT_LABEL = "box"

// Soft marble look: white base with faint gold veins of light
const MARBLE_BG = {
  backgroundImage: [
    'radial-gradient(circle at 12% 8%, rgba(212,168,64,0.12), transparent 38%)',
    'radial-gradient(circle at 92% 78%, rgba(184,134,43,0.10), transparent 42%)',
    'linear-gradient(135deg, #FFFFFF 0%, #FAF8F4 45%, #F3ECDD 100%)',
  ].join(', '),
}

const TRUST_POINTS = [
  { icon: <FaGem />, label: "Premium Quality" },
  { icon: <FaHandshake />, label: "Trusted Dealer" },
  { icon: <FaHome />, label: "Stylish Spaces" },
]

const formatINR = (value) => `₹${(Number(value) || 0).toLocaleString('en-IN')}`

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

const pluralUnit = (n) => (n === 1 ? UNIT_LABEL : `${UNIT_LABEL}s`)

// FIX: hamesha 1 unit ka rate nikalo.
// Cart me `price` = total (pricePerKg x quantity) store hota hai, isliye unit rate `pricePerKg` se lo.
// Agar pricePerKg na mile to total ko quantity se divide karke unit rate nikal lo.
const getUnitPrice = (item) => {
  const perUnit = Number(item?.pricePerKg)
  if (perUnit > 0) return perUnit
  const qty = Number(item?.quantity) || 0
  const total = Number(item?.price) || 0
  return qty > 0 ? total / qty : 0
}

// Gold building mark, inspired by the Soni Tiles logo
function LogoMark({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Soni Tiles logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="soniGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D4A840" />
          <stop offset="1" stopColor="#B8862B" />
        </linearGradient>
      </defs>
      <rect x="8" y="30" width="12" height="22" fill="url(#soniGold)" />
      <polygon points="23,16 34,6 34,52 23,52" fill="url(#soniGold)" />
      <polygon points="37,24 50,18 50,52 37,52" fill="url(#soniGold)" />
      <path
        d="M3 57 Q32 44 61 57"
        fill="none"
        stroke="url(#soniGold)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Keeps the map centred on the selected location
function RecenterMap({ location }) {
  const map = useMap()
  useEffect(() => {
    if (location?.lat && location?.lon) {
      map.setView([location.lat, location.lon], 16, { animate: true })
    }
  }, [location?.lat, location?.lon, map])
  return null
}

// Numbered step header
function StepHeader({ number, title, icon }) {
  return (
    <div className="flex items-center gap-3 bg-[#1A1B1F] border-b-2 border-[#B8862B] px-4 md:px-5 py-3">
      <span className="w-6 h-6 shrink-0 rounded bg-gradient-to-br from-[#D4A840] to-[#B8862B] text-[#1A1B1F] text-xs font-extrabold flex items-center justify-center">
        {number}
      </span>
      <h2 className="text-sm font-bold text-white flex items-center gap-2">
        {title}
        {icon}
      </h2>
    </div>
  )
}

function ErrorNote({ message, className = "" }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className={`rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ${className}`}
    >
      {message}
    </p>
  )
}

// Premium Quality | Trusted Dealer | Stylish Spaces
function TrustStrip() {
  return (
    <section
      aria-label="Why Soni Tiles"
      className="grid grid-cols-3 divide-x divide-[#B8862B]/40 bg-white/90 border border-[#E8D9B5] rounded-xl py-3 shadow-sm"
    >
      {TRUST_POINTS.map(({ icon, label }) => (
        <div
          key={label}
          className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-2 text-center sm:text-left"
        >
          <span className="text-[#1A1B1F] text-xl sm:text-2xl shrink-0">{icon}</span>
          <span className="text-[11px] sm:text-sm font-semibold leading-tight text-[#1A1B1F]">
            {label}
          </span>
        </div>
      ))}
    </section>
  )
}

function CheckOut() {
  const { location, address } = useSelector(state => state.map)
  const { cartItems, userData } = useSelector(state => state.user)
  const [addressInput, setAddressInput] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [placing, setPlacing] = useState(false)
  const [searching, setSearching] = useState(false)
  const [addressError, setAddressError] = useState("")
  const [orderError, setOrderError] = useState("")
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const apiKey = import.meta.env.VITE_GEOAPIKEY
  const items = Array.isArray(cartItems) ? cartItems : []

  // FIX: subtotal = unit price x quantity (pehle total ko dobara quantity se multiply ho raha tha)
  const subtotal = items.reduce(
    (sum, item) => sum + getUnitPrice(item) * (Number(item?.quantity) || 0),
    0
  )
  const totalBoxes = items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0)

  // FIX: cart khali ho to delivery fee nahi lagegi
  const deliveryFee = items.length === 0 || subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  const AmountWithDeliveryFee = subtotal + deliveryFee

  // Free delivery progress (UI only)
  const freeDeliveryGap = Math.max(0, Math.floor(FREE_DELIVERY_ABOVE - subtotal) + 1)
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100)
  )

  const hasLocation = !!(location?.lat && location?.lon)

  const getAddressByLatLng = async (lat, lng) => {
    try {
      const result = await axios.get('https://api.geoapify.com/v1/geocode/reverse', {
        params: { lat, lon: lng, format: 'json', apiKey },
      })
      const first = result?.data?.results?.[0]
      dispatch(setAddress(first?.address_line2 || first?.formatted || ""))
    } catch (error) {
      console.log(error)
      setAddressError("Could not fetch the address for this spot. You can type it manually.")
    }
  }

  const applyLocation = (lat, lon) => {
    dispatch(setLocation({ lat, lon }))
    getAddressByLatLng(lat, lon)
  }

  const onDragEnd = (e) => {
    const { lat, lng } = e.target.getLatLng()
    setAddressError("")
    applyLocation(lat, lng)
  }

  const getCurrentLocation = () => {
    setAddressError("")
    const coords = userData?.location?.coordinates
    if (Array.isArray(coords) && coords.length === 2) {
      applyLocation(coords[1], coords[0])
      return
    }
    if (!navigator.geolocation) {
      setAddressError("Location is not supported on this device. Please search your address.")
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => applyLocation(pos.coords.latitude, pos.coords.longitude),
      () => setAddressError("Could not get your location. Allow location access or search your address."),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const getLatLngByAddress = async () => {
    const query = addressInput.trim()
    if (!query) {
      setAddressError("Please type an address to search.")
      return
    }
    setAddressError("")
    setSearching(true)
    try {
      const result = await axios.get('https://api.geoapify.com/v1/geocode/search', {
        params: { text: query, apiKey },
      })
      const props = result?.data?.features?.[0]?.properties
      if (!props || props.lat == null || props.lon == null) {
        setAddressError("Address not found. Try adding the area or city name.")
        return
      }
      dispatch(setLocation({ lat: props.lat, lon: props.lon }))
    } catch (error) {
      console.log(error)
      setAddressError("Could not search the address right now. Please try again.")
    } finally {
      setSearching(false)
    }
  }

  const openRazorpayWindow = (orderId, razorOrder) => {
    if (!window.Razorpay) {
      setOrderError("Payment gateway could not load. Please refresh the page and try again.")
      setPlacing(false)
      return
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: razorOrder.amount,
      currency: 'INR',
      name: "Soni Tiles",
      description: "Soni Tiles Order",
      order_id: razorOrder.id,
      theme: { color: "#B8862B" },
      handler: async function (response) {
        try {
          const result = await axios.post(`${serverUrl}/api/order/verify-payment`, {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            orderId
          }, { withCredentials: true })
          dispatch(addMyOrder(result.data))
          navigate("/order-placed")
        } catch (error) {
          console.log(error)
          setOrderError(
            getErrorMessage(
              error,
              `We could not verify your payment (ID: ${response?.razorpay_payment_id}). Please contact support before paying again.`
            )
          )
          setPlacing(false)
        }
      },
      modal: {
        ondismiss: () => setPlacing(false),
      },
    }

    try {
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        setOrderError(resp?.error?.description || "Payment failed. Please try again.")
        setPlacing(false)
      })
      rzp.open()
    } catch (error) {
      console.log(error)
      setOrderError("Could not open the payment window. Please try again.")
      setPlacing(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (placing) return
    setOrderError("")

    if (items.length === 0) {
      setOrderError("Your cart is empty.")
      return
    }
    if (!hasLocation) {
      setOrderError("Please set your delivery location on the map first.")
      return
    }
    if (!addressInput.trim()) {
      setOrderError("Please enter your delivery address.")
      return
    }

    // FIX: backend ko saaf data bhejo (unitPrice alag, total alag), taaki wahan double-multiply na ho
    const orderItems = items.map((item) => ({
      ...item,
      unitPrice: getUnitPrice(item),
      lineTotal: getUnitPrice(item) * (Number(item?.quantity) || 0),
    }))

    setPlacing(true)
    try {
      const result = await axios.post(`${serverUrl}/api/order/place-order`, {
        paymentMethod,
        deliveryAddress: {
          text: addressInput.trim(),
          latitude: location.lat,
          longitude: location.lon
        },
        totalAmount: AmountWithDeliveryFee,
        cartItems: orderItems
      }, { withCredentials: true })

      if (paymentMethod === "cod") {
        dispatch(addMyOrder(result.data))
        navigate("/order-placed")
      } else {
        const orderId = result?.data?.orderId
        const razorOrder = result?.data?.razorOrder
        if (!orderId || !razorOrder) {
          throw new Error("Invalid payment order response")
        }
        // placing stays true until the payment window is closed or finished
        openRazorpayWindow(orderId, razorOrder)
      }
    } catch (error) {
      console.log(error)
      setOrderError(getErrorMessage(error, "Could not place your order. Please try again."))
      setPlacing(false)
    }
  }

  useEffect(() => {
    setAddressInput(address || "")
  }, [address])

  const placeOrderLabel = placing
    ? "Please wait..."
    : paymentMethod === "cod"
      ? "Confirm & place order"
      : "Proceed to secure payment"

  const placeOrderDisabled = placing || items.length === 0

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1B1F] selection:bg-[#D4A840]/30"
      style={MARBLE_BG}
    >

      {/* Top bar */}
      <header className="w-full bg-white/95 backdrop-blur sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Go back to home"
              className="p-1 shrink-0 bg-[#1A1B1F] text-[#D4A840] hover:bg-[#B8862B] hover:text-white rounded-md transition-colors cursor-pointer"
              onClick={() => navigate("/")}
            >
              <IoIosArrowRoundBack size={26} />
            </button>
            <LogoMark className="h-9 w-9 sm:h-11 sm:w-11 shrink-0" />
            <div className="leading-tight min-w-0 border-l-2 border-[#B8862B] pl-2.5 sm:pl-3">
              <p className="font-extrabold text-lg sm:text-xl tracking-tight text-[#1A1B1F]">
                Soni <span className="text-[#B8862B]">Tiles</span>
              </p>
              <p className="hidden sm:block text-[11px] italic font-medium text-slate-600">
                Premium Tiles, Premium Living
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#B8862B] shrink-0">
            <FaLock size={11} />
            <span className="hidden sm:inline">Secure checkout</span>
            <span className="sm:hidden">Secure</span>
          </span>
        </div>
        <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#B8862B] to-[#E8D9B5]" />
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-5 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 items-start">

        {/* LEFT: steps */}
        <div className="lg:col-span-2 space-y-4 min-w-0">

          {/* Step 1: delivery address */}
          <section className="bg-white/95 border border-[#E8D9B5] rounded-xl overflow-hidden shadow-sm">
            <StepHeader
              number="1"
              title="Delivery address"
              icon={<IoLocationSharp className="text-[#D4A840]" size={16} />}
            />
            <div className="p-3 sm:p-4 md:p-5 space-y-3">
              <form
                className="flex gap-2 w-full"
                onSubmit={(e) => {
                  e.preventDefault()
                  getLatLngByAddress()
                }}
              >
                <input
                  type="text"
                  className="flex-1 min-w-0 border border-[#E8D9B5] bg-[#FAF8F4] rounded-md px-3 sm:px-3.5 py-2.5 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D4A840] focus:bg-white focus:border-transparent transition-all"
                  placeholder="Enter your site or home address..."
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  aria-label="Delivery address"
                />
                <button
                  type="submit"
                  aria-label="Search address"
                  disabled={searching}
                  className="shrink-0 bg-[#1A1B1F] text-[#D4A840] hover:bg-black px-3 sm:px-4 py-2.5 rounded-md flex items-center justify-center transition shadow-sm cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <IoSearchOutline size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Use my current location"
                  className="shrink-0 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-3 sm:px-4 py-2.5 rounded-md flex items-center justify-center transition shadow-sm cursor-pointer active:scale-95"
                  onClick={getCurrentLocation}
                >
                  <TbCurrentLocation size={17} />
                </button>
              </form>

              <ErrorNote message={addressError} />

              <p className="text-xs text-slate-500">
                Drag the pin on the map to set the exact delivery spot for your tiles.
              </p>

              <div className="relative isolate rounded-lg border border-[#E8D9B5] overflow-hidden shadow-sm">
                <div className="h-56 sm:h-72 md:h-80 w-full flex items-center justify-center bg-[#EFE7DA]">
                  {hasLocation ? (
                    <MapContainer
                      className="w-full h-full"
                      center={[location.lat, location.lon]}
                      zoom={16}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <RecenterMap location={location} />
                      <Marker
                        position={[location.lat, location.lon]}
                        draggable
                        eventHandlers={{ dragend: onDragEnd }}
                      />
                    </MapContainer>
                  ) : (
                    <p className="text-sm text-slate-500 px-6 text-center">
                      Location not set yet. Search an address or tap the location button above.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Step 2: payment */}
          <section className="bg-white/95 border border-[#E8D9B5] rounded-xl overflow-hidden shadow-sm">
            <StepHeader number="2" title="Payment option" />
            <div className="p-3 sm:p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

              <button
                type="button"
                aria-pressed={paymentMethod === "cod"}
                className={`flex items-center gap-3 sm:gap-4 rounded-lg border p-3 sm:p-4 text-left transition-all duration-200 cursor-pointer ${
                  paymentMethod === "cod"
                    ? "border-[#B8862B] bg-[#FBF3DF] ring-1 ring-[#B8862B] shadow-sm"
                    : "border-[#E8D9B5] bg-white hover:border-[#D4A840]"
                }`}
                onClick={() => setPaymentMethod("cod")}
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#1A1B1F] text-[#D4A840] flex-shrink-0">
                  <MdDeliveryDining size={22} />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#1A1B1F]">Cash on delivery</p>
                  <p className="text-xs text-slate-500">Pay when your tiles arrive</p>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={paymentMethod === "online"}
                className={`flex items-center gap-3 sm:gap-4 rounded-lg border p-3 sm:p-4 text-left transition-all duration-200 cursor-pointer ${
                  paymentMethod === "online"
                    ? "border-[#B8862B] bg-[#FBF3DF] ring-1 ring-[#B8862B] shadow-sm"
                    : "border-[#E8D9B5] bg-white hover:border-[#D4A840]"
                }`}
                onClick={() => setPaymentMethod("online")}
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#1A1B1F] text-[#D4A840] flex-shrink-0">
                  <FaCreditCard size={17} />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#1A1B1F]">Pay online</p>
                  <p className="text-xs text-slate-500">Razorpay (UPI, credit and debit cards)</p>
                </div>
              </button>

            </div>
          </section>

          {/* Step 3: items */}
          <section className="bg-white/95 border border-[#E8D9B5] rounded-xl overflow-hidden shadow-sm">
            <StepHeader number="3" title={`Order items (${items.length})`} />
            <div className="divide-y divide-[#E8D9B5]/70">
              {items.length === 0 && (
                <p className="p-5 text-sm text-slate-500">Your cart is empty.</p>
              )}
              {items.map((item, index) => {
                const qty = Number(item?.quantity) || 0
                const price = getUnitPrice(item) // FIX: unit price, total nahi
                return (
                  <div
                    key={item?.id || item?._id || index} // FIX: cart me `id` hai
                    className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 md:px-5"
                  >
                    {item?.image && (
                      <img
                        src={item.image}
                        alt={item?.name || "Tile"}
                        loading="lazy"
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-md object-cover border border-[#E8D9B5] bg-[#EFE7DA] flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#1A1B1F] line-clamp-2 sm:line-clamp-1 break-words">{item?.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {qty} {pluralUnit(qty)} × {formatINR(price)}
                      </p>
                    </div>
                    <p className="text-sm font-extrabold text-[#1A1B1F] whitespace-nowrap shrink-0">
                      {formatINR(price * qty)}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <TrustStrip />
        </div>

        {/* RIGHT: price details */}
        <aside className="lg:sticky lg:top-24 bg-white/95 border border-[#B8862B]/50 rounded-xl overflow-hidden shadow-md">
          <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />
          <div className="px-4 sm:px-5 py-4 border-b border-[#E8D9B5]">
            <h2 className="text-sm font-bold text-slate-500">Price details</h2>
          </div>

          <div className="p-4 sm:p-5 space-y-3 text-sm">
            <div className="flex justify-between gap-3 text-[#1A1B1F]">
              <span>Subtotal ({totalBoxes} {pluralUnit(totalBoxes)})</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-[#1A1B1F]">
              <span>Delivery charges</span>
              <span className={deliveryFee === 0 ? "text-emerald-600 font-bold" : "font-semibold"}>
                {deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}
              </span>
            </div>

            <div className="rounded-md bg-[#FAF8F4] border border-[#E8D9B5] p-3">
              <p className="text-xs text-slate-600">
                {deliveryFee === 0
                  ? "You get free delivery on this order."
                  : `Add ${formatINR(freeDeliveryGap)} more to get free delivery.`}
              </p>
              <div className="mt-2 h-1.5 rounded-full bg-[#EFE7DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B8862B] to-[#D4A840]"
                  style={{ width: `${freeDeliveryProgress}%`, transition: 'width 0.6s ease' }}
                />
              </div>
            </div>

            <div className="border-t border-dashed border-[#D4A840] pt-3 flex justify-between items-baseline gap-3">
              <span className="font-bold text-[#1A1B1F]">Total payable</span>
              <span className="text-xl sm:text-2xl font-extrabold text-[#1A1B1F] tracking-tight">
                {formatINR(AmountWithDeliveryFee)}
              </span>
            </div>

            <div className="hidden lg:block space-y-3">
              <ErrorNote message={orderError} />
              <button
                type="button"
                disabled={placeOrderDisabled}
                className="w-full mt-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] font-extrabold text-sm py-3.5 rounded-md transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={handlePlaceOrder}
              >
                {placeOrderLabel}
              </button>
            </div>

            <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
              <FaLock size={10} /> Your payment details are handled securely
            </p>
          </div>
        </aside>

      </main>

      {/* Footer */}
      <footer className="relative bg-[#1A1B1F] text-center pt-8 pb-28 lg:pb-6 overflow-hidden">
        <svg
          className="absolute top-0 left-0 w-full h-4"
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 40 Q600 -25 1200 40" fill="none" stroke="#D4A840" strokeWidth="3" />
        </svg>
        <p className="text-[#E8D9B5] text-xs italic">Premium Tiles, Premium Living</p>
        <p className="text-[11px] text-[#E8D9B5]/60 mt-1">
          © {new Date().getFullYear()} Soni Tiles
        </p>
      </footer>

      {/* Mobile / tablet: sticky bottom bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#B8862B] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <ErrorNote message={orderError} className="mb-2" />
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-[11px] text-slate-500">Total payable</p>
            <p className="text-lg font-extrabold text-[#1A1B1F]">{formatINR(AmountWithDeliveryFee)}</p>
          </div>
          <button
            type="button"
            disabled={placeOrderDisabled}
            className="flex-1 max-w-xs bg-gradient-to-r from-[#B8862B] to-[#D4A840] text-[#1A1B1F] font-extrabold text-sm py-3 rounded-md shadow-md active:scale-[0.98] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={handlePlaceOrder}
          >
            {placeOrderLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckOut