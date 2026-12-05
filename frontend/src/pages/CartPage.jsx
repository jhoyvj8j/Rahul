import React, { useEffect, useRef, useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import {
  FiShoppingCart,
  FiArrowRight,
  FiLayers,
  FiHeadphones,
  FiMessageSquare,
  FiHelpCircle,
  FiClock,
  FiMapPin,
  FiShield,
  FiPhoneCall,
  FiCheck,
  FiTruck,
  FiCreditCard,
  FiPackage,
  FiChevronUp,
  FiGift,
  FiRotateCcw,
} from "react-icons/fi";
import { FaGem, FaHandshake, FaHome } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CartItemCard from "../components/CartItemCard";

/*
  Soni Tiles palette (from the logo)
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

// Keep these in sync with CheckOut.jsx so the cart and checkout totals always match
const FREE_DELIVERY_ABOVE = 500;
const DELIVERY_FEE = 40;

const SHOWROOM_PHONE = "+918473882732";

// Soft marble look: white base with faint gold veins of light
const MARBLE_BG = {
  backgroundImage: [
    "radial-gradient(circle at 12% 8%, rgba(212,168,64,0.12), transparent 38%)",
    "radial-gradient(circle at 92% 78%, rgba(184,134,43,0.10), transparent 42%)",
    "linear-gradient(135deg, #FFFFFF 0%, #FAF8F4 45%, #F3ECDD 100%)",
  ].join(", "),
};

const TRUST_POINTS = [
  { icon: <FaGem />, label: "Premium Quality", sub: "Durable, chip-resistant tiles" },
  { icon: <FaHandshake />, label: "Trusted Dealer", sub: "Verified local showrooms" },
  { icon: <FaHome />, label: "Stylish Spaces", sub: "Designs for every room" },
];

// Checkout steps (UI only)
const CHECKOUT_STEPS = [
  { label: "Cart", icon: FiShoppingCart },
  { label: "Address", icon: FiMapPin },
  { label: "Payment", icon: FiCreditCard },
];

const formatINR = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

// The cart used pricePerKg while checkout used price, so accept either one
const getUnitPrice = (item) => Number(item?.pricePerKg ?? item?.price) || 0;

// Animated rupee value (display only; the real number is passed in unchanged)
function AnimatedINR({ value, className = "" }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    if (from === target) {
      setShown(target);
      return undefined;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 450;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(from + (target - from) * eased));
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
        setShown(target);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      fromRef.current = target;
    };
  }, [target]);

  return <span className={`tabular-nums ${className}`}>{formatINR(shown)}</span>;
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
        <linearGradient id="soniGoldCart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D4A840" />
          <stop offset="1" stopColor="#B8862B" />
        </linearGradient>
      </defs>
      <rect x="8" y="30" width="12" height="22" fill="url(#soniGoldCart)" />
      <polygon points="23,16 34,6 34,52 23,52" fill="url(#soniGoldCart)" />
      <polygon points="37,24 50,18 50,52 37,52" fill="url(#soniGoldCart)" />
      <path
        d="M3 57 Q32 44 61 57"
        fill="none"
        stroke="url(#soniGoldCart)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Cart -> Address -> Payment (Flipkart style)
function CheckoutSteps() {
  return (
    <ol className="flex items-center justify-center gap-1 sm:gap-2" aria-label="Checkout steps">
      {CHECKOUT_STEPS.map(({ label, icon: StepIcon }, idx) => {
        const active = idx === 0;
        return (
          <li key={label} className="flex items-center gap-1 sm:gap-2">
            <span
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold border transition-all ${
                active
                  ? "bg-[#1A1B1F] text-[#D4A840] border-[#B8862B] shadow-md"
                  : "bg-white text-slate-400 border-[#E8D9B5]"
              }`}
              aria-current={active ? "step" : undefined}
            >
              <StepIcon size={12} />
              {label}
            </span>
            {idx < CHECKOUT_STEPS.length - 1 && (
              <span className="w-4 sm:w-10 h-0.5 rounded-full bg-[#E8D9B5]" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

// Premium Quality | Trusted Dealer | Stylish Spaces (same trio as the brand banner)
function TrustStrip() {
  return (
    <section
      aria-label="Why Soni Tiles"
      className="grid grid-cols-3 divide-x divide-[#B8862B]/30 bg-white/90 border border-[#E8D9B5] rounded-xl py-3 shadow-sm"
    >
      {TRUST_POINTS.map(({ icon, label, sub }) => (
        <div
          key={label}
          className="group flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-2 text-center sm:text-left cursor-default"
        >
          <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FBF3DF] border border-[#E8D9B5] text-[#B8862B] text-base sm:text-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-[#1A1B1F] group-hover:text-[#D4A840] group-hover:-translate-y-0.5 group-hover:shadow-md">
            {icon}
          </span>
          <span className="leading-tight">
            <span className="block text-[11px] sm:text-sm font-extrabold text-[#1A1B1F]">{label}</span>
            <span className="hidden md:block text-[11px] text-slate-500 mt-0.5">{sub}</span>
          </span>
        </div>
      ))}
    </section>
  );
}

function EmptyCart({ onBrowse }) {
  return (
    <div className="relative bg-white/95 rounded-2xl border border-[#E8D9B5] shadow-md p-8 sm:p-12 text-center max-w-md mx-auto mt-6 sm:mt-10 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />
      <div className="relative w-24 h-24 mx-auto mb-5">
        <span className="absolute inset-0 rounded-full bg-[#D4A840]/20 animate-ping" style={{ animationDuration: "2.4s" }} />
        <div className="relative w-24 h-24 bg-[#FBF3DF] rounded-full flex items-center justify-center border-2 border-dashed border-[#D4A840]">
          <FiShoppingCart size={36} className="text-[#B8862B]" />
        </div>
      </div>
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A1B1F] tracking-tight">
        Your cart is empty!
      </h2>
      <p className="text-slate-500 mt-2 text-sm leading-relaxed">
        Looks like you haven&apos;t added any floor, wall, or designer tiles yet.
        Explore our latest showroom collection.
      </p>
      <button
        type="button"
        onClick={onBrowse}
        className="mt-6 inline-flex items-center gap-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-7 py-3 rounded-md text-sm font-extrabold transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer group"
      >
        <FiLayers size={16} />
        Browse tile collection
        <FiArrowRight
          size={16}
          className="transform group-hover:translate-x-1 transition-transform"
        />
      </button>
    </div>
  );
}

function ShowroomAndSupport({ onFaqs }) {
  const openChat = () => window.open("/chat", "_blank", "noopener,noreferrer");

  const supportCards = [
    { key: "chat", icon: FiMessageSquare, top: "Instant reply", title: "Start live chat", onClick: openChat },
    { key: "call", icon: FiHeadphones, top: "Call expert directly", title: "+91 8473882732", href: `tel:${SHOWROOM_PHONE}` },
    { key: "faq", icon: FiHelpCircle, top: "Got questions?", title: "Browse FAQs", onClick: onFaqs },
  ];

  const cardClass =
    "flex items-center gap-3 p-4 bg-[#FAF8F4] hover:bg-[#1A1B1F] text-[#1A1B1F] hover:text-white rounded-lg text-sm transition-all duration-300 border border-[#E8D9B5] hover:border-[#B8862B] text-left group shadow-sm hover:shadow-lg hover:-translate-y-0.5 cursor-pointer";

  const cardInner = (Icon, top, title) => (
    <>
      <div className="p-2.5 bg-white group-hover:bg-[#D4A840] rounded-lg text-[#B8862B] group-hover:text-[#1A1B1F] transition-colors shadow-sm">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-[11px] text-slate-400 group-hover:text-[#D4A840]">{top}</p>
        <p className="font-extrabold text-sm truncate">{title}</p>
      </div>
      <FiArrowRight size={14} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#D4A840]" />
    </>
  );

  return (
    <div className="w-full mt-8 md:mt-10 pt-6 border-t border-[#E8D9B5] space-y-4">
      {/* Showroom address */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1A1B1F] via-[#26272C] to-[#1A1B1F] text-white rounded-xl p-5 md:p-6 border-b-4 border-[#B8862B] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <svg viewBox="0 0 100 100" fill="currentColor" className="absolute -right-6 -bottom-6 w-36 h-36 text-[#D4A840] opacity-10 pointer-events-none" aria-hidden="true">
          <rect x="10" y="10" width="35" height="35" rx="3" />
          <rect x="55" y="10" width="35" height="35" rx="3" />
          <rect x="10" y="55" width="35" height="35" rx="3" />
          <rect x="55" y="55" width="35" height="35" rx="3" />
        </svg>
        <div className="relative flex items-start gap-4 min-w-0">
          <div className="p-3 bg-[#D4A840]/15 text-[#D4A840] rounded-xl border border-[#D4A840]/30 flex-shrink-0 mt-0.5">
            <FiMapPin size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base md:text-lg font-extrabold text-white tracking-tight">
                Soni Tiles Flagship Showroom
              </h3>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D4A840] text-[#1A1B1F]">
                Main Branch
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-300 mt-1 leading-relaxed">
              VIP Rd, Near Pratiksha Hospital, Borbari, Guwahati
            </p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
              <FiClock size={12} className="text-[#D4A840] shrink-0" />
              <span>Showroom timings: Mon – Sun (9:30 AM – 8:30 PM)</span>
            </p>
          </div>
        </div>

        <a
          href={`tel:${SHOWROOM_PHONE}`}
          className="relative w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-5 py-3 rounded-md text-xs font-extrabold uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-95 flex-shrink-0"
        >
          <FiPhoneCall size={15} />
          <span>Visit / Call showroom</span>
        </a>
      </div>

      {/* Customer support */}
      <div className="bg-white/95 rounded-xl p-5 md:p-6 border border-[#E8D9B5] shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-[#FBF3DF] rounded-xl text-[#B8862B] border border-[#E8D9B5] shrink-0">
              <FiHeadphones size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-[#1A1B1F]">
                Need help with tile calculation or delivery?
              </h3>
              <p className="text-xs text-slate-500">
                Our tile experts can help with sq.ft estimates &amp; bulk orders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-200 shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <FiClock size={12} />
            <span>Support active (9 AM - 9 PM)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {supportCards.map(({ key, icon, top, title, onClick, href }) =>
            href ? (
              <a key={key} href={href} className={cardClass}>
                {cardInner(icon, top, title)}
              </a>
            ) : (
              <button key={key} type="button" onClick={onClick} className={cardClass}>
                {cardInner(icon, top, title)}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function CartPage() {
  const navigate = useNavigate();
  const priceRef = useRef(null);

  // Redux state (guarded so a missing cart never crashes the page)
  const { cartItems } = useSelector((state) => state.user);
  const items = Array.isArray(cartItems) ? cartItems : [];
  const hasItems = items.length > 0;

  // ---------- Calculations (unchanged) ----------
  const subtotal = items.reduce(
    (total, item) => total + getUnitPrice(item) * (Number(item?.quantity) || 0),
    0
  );
  const totalBoxes = items.reduce(
    (total, item) => total + (Number(item?.quantity) || 0),
    0
  );

  const deliveryFee = subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const totalPayable = subtotal + deliveryFee;

  const freeDeliveryGap = Math.max(0, Math.floor(FREE_DELIVERY_ABOVE - subtotal) + 1);
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100)
  );
  // ----------------------------------------------

  const freeDelivery = deliveryFee === 0;

  const goCheckout = () => navigate("/checkout");

  const scrollToPrice = () => {
    if (priceRef.current) {
      priceRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1B1F] antialiased selection:bg-[#D4A840]/30"
      style={MARBLE_BG}
    >
      {/* Top bar: marble white like the logo, with a gold swoosh line underneath */}
      <header className="w-full bg-white/95 backdrop-blur sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Back to tile catalog"
              title="Back to tile catalog"
              className="group p-1 shrink-0 bg-[#1A1B1F] text-[#D4A840] hover:bg-[#B8862B] hover:text-white rounded-md transition-colors cursor-pointer"
              onClick={() => navigate("/")}
            >
              <IoIosArrowRoundBack size={26} className="transition-transform group-hover:-translate-x-0.5" />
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

          <span className="relative flex items-center gap-2 text-xs font-bold text-[#1A1B1F] shrink-0 bg-[#FAF8F4] border border-[#E8D9B5] rounded-full pl-3 pr-3.5 py-1.5">
            <span className="relative">
              <FiShoppingCart size={16} className="text-[#B8862B]" />
              {hasItems && (
                <span className="absolute -top-2 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#1A1B1F] text-[#D4A840] text-[9px] font-extrabold flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </span>
            <span className="ml-1">Cart</span>
          </span>
        </div>
        <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#B8862B] to-[#E8D9B5]" />
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-5">
        {hasItems && (
          <div className="mb-4">
            <CheckoutSteps />
          </div>
        )}

        {!hasItems ? (
          <EmptyCart onBrowse={() => navigate("/")} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 items-start">
            {/* LEFT: cart items */}
            <div className="lg:col-span-2 space-y-4 min-w-0">

              {/* Free delivery banner */}
              <div
                className={`flex items-center gap-3 rounded-xl px-4 py-3 border shadow-sm transition-colors duration-500 ${
                  freeDelivery
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-white/95 border-[#E8D9B5]"
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    freeDelivery ? "bg-emerald-500 text-white" : "bg-[#FBF3DF] text-[#B8862B] border border-[#E8D9B5]"
                  }`}
                >
                  {freeDelivery ? <FiGift size={18} /> : <FiTruck size={18} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-extrabold ${freeDelivery ? "text-emerald-800" : "text-[#1A1B1F]"}`}>
                    {freeDelivery
                      ? "Yay! Free delivery unlocked on this order"
                      : <>Add <span className="text-[#B8862B]">{formatINR(freeDeliveryGap)}</span> more for free delivery</>}
                  </p>
                  <div className="mt-1.5 h-1.5 rounded-full bg-[#EFE7DA] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${freeDelivery ? "bg-emerald-500" : "bg-gradient-to-r from-[#B8862B] to-[#D4A840]"}`}
                      style={{ width: `${freeDeliveryProgress}%`, transition: "width 0.6s ease" }}
                    />
                  </div>
                </div>
                {!freeDelivery && (
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-[#B8862B] hover:text-[#1A1B1F] transition-colors cursor-pointer shrink-0"
                  >
                    Add tiles <FiArrowRight size={12} />
                  </button>
                )}
              </div>

              <section className="bg-white/95 border border-[#E8D9B5] rounded-xl overflow-hidden shadow-sm">
                <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#1A1B1F] to-[#26272C] border-b-2 border-[#B8862B] px-4 md:px-5 py-3">
                  <h1 className="text-sm font-bold text-white flex items-center gap-2">
                    <FiShoppingCart className="text-[#D4A840]" size={16} />
                    My cart ({items.length})
                  </h1>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1A1B1F] bg-[#D4A840] px-2.5 py-0.5 rounded-full">
                    <FiPackage size={11} />
                    {totalBoxes} {totalBoxes === 1 ? "box" : "boxes"}
                  </span>
                </div>

                <p className="px-4 md:px-5 py-2.5 text-xs text-slate-500 bg-[#FAF8F4] border-b border-[#E8D9B5] flex items-center gap-1.5">
                  <FiShield size={12} className="text-[#B8862B] shrink-0" />
                  Review your selected tiles &amp; boxes before site dispatch
                </p>

                <div className="divide-y divide-[#E8D9B5]/70">
                  {items.map((item, index) => (
                    <div
                      key={item?._id || index}
                      className="relative p-3 sm:p-4 md:px-5 transition-colors duration-200 hover:bg-[#FDFBF7] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-[#D4A840] before:opacity-0 hover:before:opacity-100 before:transition-opacity"
                    >
                      <CartItemCard data={item} />
                    </div>
                  ))}
                </div>

                {/* Desktop: place order at the end of the list, like Flipkart */}
                <div className="hidden lg:flex items-center justify-between gap-4 px-5 py-4 border-t border-[#E8D9B5] bg-white">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <FiRotateCcw size={12} className="text-[#B8862B]" />
                    Check every box at unloading before you accept
                  </p>
                  <button
                    type="button"
                    onClick={goCheckout}
                    className="relative overflow-hidden flex items-center gap-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-10 py-3.5 rounded-md text-sm font-extrabold uppercase tracking-wide transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer group"
                  >
                    <span className="absolute inset-y-0 -left-1/2 w-1/3 bg-white/30 skew-x-[-20deg] translate-x-0 group-hover:translate-x-[450%] transition-transform duration-700" />
                    <span className="relative">Place order</span>
                    <FiArrowRight
                      size={18}
                      className="relative transform group-hover:translate-x-1 transition-transform"
                    />
                  </button>
                </div>
              </section>

              <TrustStrip />
            </div>

            {/* RIGHT: price details */}
            <aside
              ref={priceRef}
              className="lg:sticky lg:top-24 scroll-mt-24 bg-white/95 border border-[#B8862B]/50 rounded-xl overflow-hidden shadow-md"
            >
              <div className="h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />
              <div className="px-4 sm:px-5 py-4 border-b border-[#E8D9B5] flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Price details
                </h2>
                <FiCreditCard size={14} className="text-[#B8862B]" />
              </div>

              <div className="p-4 sm:p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-600">
                    Price ({items.length} {items.length === 1 ? "item" : "items"})
                  </span>
                  <AnimatedINR value={subtotal} className="font-semibold" />
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-600">Total boxes</span>
                  <span className="font-semibold">{totalBoxes}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-600">Delivery charges</span>
                  {freeDelivery ? (
                    <span className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 line-through">{formatINR(DELIVERY_FEE)}</span>
                      <span className="text-emerald-600 font-bold">Free</span>
                    </span>
                  ) : (
                    <span className="font-semibold">{formatINR(deliveryFee)}</span>
                  )}
                </div>

                {/* Free delivery progress */}
                <div className="rounded-md bg-[#FAF8F4] border border-[#E8D9B5] p-3">
                  <p className="text-xs text-slate-600">
                    {freeDelivery
                      ? "You get free delivery on this order."
                      : `Add ${formatINR(freeDeliveryGap)} more to get free delivery.`}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-[#EFE7DA] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${freeDelivery ? "bg-emerald-500" : "bg-gradient-to-r from-[#B8862B] to-[#D4A840]"}`}
                      style={{
                        width: `${freeDeliveryProgress}%`,
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                </div>

                <div className="border-t border-dashed border-[#D4A840] pt-3 flex justify-between items-baseline gap-3">
                  <span className="font-bold">Total amount</span>
                  <AnimatedINR value={totalPayable} className="text-xl sm:text-2xl font-extrabold tracking-tight" />
                </div>

                {freeDelivery && (
                  <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 flex items-center gap-1.5">
                    <FiCheck size={13} /> You save {formatINR(DELIVERY_FEE)} on delivery
                  </p>
                )}

                {/* Place order inside price box on desktop */}
                <button
                  type="button"
                  onClick={goCheckout}
                  className="hidden lg:flex w-full items-center justify-center gap-2 bg-[#1A1B1F] hover:bg-black text-[#D4A840] py-3 rounded-md text-sm font-extrabold uppercase tracking-wide transition-all shadow-md active:scale-95 cursor-pointer group"
                >
                  Continue to checkout
                  <FiArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>

                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <FiShield size={13} className="text-[#B8862B] shrink-0" />
                    Safe &amp; secure payments.
                  </p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <FiPackage size={13} className="text-[#B8862B] shrink-0" />
                    Breakage-protected delivery to your site.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}

        <ShowroomAndSupport onFaqs={() => navigate("/faqs")} />
      </main>

      {/* Footer: charcoal band with a gold swoosh, like the corners of the brand banner.
          Extra bottom padding on mobile so the sticky bar never covers it. */}
      <footer
        className={`relative bg-[#1A1B1F] text-center pt-8 overflow-hidden ${
          hasItems ? "pb-28 lg:pb-6" : "pb-6"
        }`}
      >
        <svg
          className="absolute top-0 left-0 w-full h-4"
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 40 Q600 -25 1200 40" fill="none" stroke="#D4A840" strokeWidth="3" />
        </svg>
        <LogoMark className="h-8 w-8 mx-auto mb-2" />
        <p className="text-[#E8D9B5] text-xs italic">Premium Tiles, Premium Living</p>
        <p className="text-[11px] text-[#E8D9B5]/60 mt-1">
          © {new Date().getFullYear()} Soni Tiles
        </p>
      </footer>

      {/* Mobile / tablet: sticky bottom bar (total + Place order), like the Flipkart app */}
      {hasItems && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#B8862B] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={scrollToPrice}
              className="leading-tight text-left cursor-pointer group"
            >
              <AnimatedINR value={totalPayable} className="block text-lg font-extrabold" />
              <span className="text-[11px] font-bold text-[#B8862B] inline-flex items-center gap-0.5">
                View price details
                <FiChevronUp size={12} className="transition-transform group-hover:-translate-y-0.5" />
              </span>
            </button>
            <button
              type="button"
              onClick={goCheckout}
              className="flex-1 max-w-xs flex items-center justify-center gap-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] text-[#1A1B1F] font-extrabold text-sm py-3 rounded-md shadow-md active:scale-[0.98] transition cursor-pointer"
            >
              Place order
              <FiArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;