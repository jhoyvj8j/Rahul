import React from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { 
  FiShoppingCart, 
  FiArrowRight, 
  FiShoppingBag, 
  FiHeadphones, 
  FiMessageSquare, 
  FiHelpCircle,
  FiClock 
} from "react-icons/fi"; // Premium Next Level Icons
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CartItemCard from "../components/CartItemCard";

function CartPage() {
  const navigate = useNavigate();

  // Backend state data (Safe & Unchanged)
  const { cartItems } = useSelector((state) => state.user);

  // Total Amount Calculation (Safe & Unchanged)
  const totalAmount = cartItems.reduce(
    (total, item) => total + Number(item.pricePerKg) * Number(item.quantity),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-between p-4 md:p-10 text-slate-800 antialiased">
      <div className="w-full max-w-4xl flex-1">

        {/* Header Section */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-amber-100">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/")}
              className="p-2 bg-white hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-full shadow-sm hover:shadow transition-all duration-300 group"
              title="Back to Shop"
            >
              <IoIosArrowRoundBack
                size={28}
                className="transform group-hover:-translate-x-1 transition-transform"
              />
            </button>

            <div className="flex items-center gap-2">
              <span className="p-2.5 bg-amber-400 rounded-xl shadow-inner text-slate-950">
                <FiShoppingCart size={24} />
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">
                Fruit <span className="text-amber-500">Cart</span>
              </h1>
            </div>
          </div>

          {/* Cart Count Badge */}
          {cartItems.length > 0 && (
            <span className="bg-amber-100 text-amber-800 font-bold px-4 py-1.5 rounded-full text-sm shadow-sm border border-amber-200">
              {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}
            </span>
          )}
        </div>

        {/* Main Content Area */}
        {cartItems.length === 0 ? (
          /* Empty State Card */
          <div className="bg-white rounded-3xl border border-amber-100 shadow-xl shadow-slate-100/50 p-12 text-center max-w-md mx-auto mt-12 transform transition-all">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-amber-300">
              <FiShoppingBag size={36} className="text-amber-500 animate-pulse" />
            </div>
            
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
              Your Cart is Empty 🍎
            </h2>

            <p className="text-slate-400 mt-2 text-sm leading-relaxed">
              Looks like you haven't added any fresh fruits yet. Let's grab some healthy items!
            </p>

            <button
              onClick={() => navigate("/")}
              className="mt-6 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 px-6 py-3 rounded-xl font-bold transition-all shadow-md shadow-amber-400/20 hover:shadow-lg active:scale-95"
            >
              Start Shopping
              <FiArrowRight size={18} />
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items List */}
            <div className="space-y-4 bg-white/60 p-4 rounded-2xl backdrop-blur-sm border border-slate-100">
              {cartItems.map((item, index) => (
                <div key={index} className="transition-all duration-200 hover:translate-x-1">
                  <CartItemCard data={item} />
                </div>
              ))}
            </div>

            {/* Total Box */}
            <div className="mt-6 bg-white rounded-2xl border border-amber-100 shadow-xl shadow-slate-100/80 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-center sm:text-left">
                <h2 className="text-lg font-bold text-slate-800">
                  Total Amount
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Includes all selected kilograms of fresh fruits
                </p>
              </div>

              <div className="flex items-baseline gap-1 bg-amber-50 px-5 py-2 rounded-xl border border-amber-200/60">
                <span className="text-xl font-bold text-amber-600">₹</span>
                <span className="text-3xl font-black text-slate-900 tracking-tight">
                  {totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => navigate("/checkout")}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-950 px-10 py-4 rounded-xl text-lg font-bold transition-all shadow-lg shadow-amber-400/20 hover:shadow-xl active:scale-98 group"
              >
                Proceed to Checkout
                <FiArrowRight size={20} className="transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* ==================== NEXT LEVEL CUSTOMER SUPPORT SECTION ==================== */}
      <div className="w-full max-w-4xl mt-16 pt-8 border-t border-slate-200/60">
        <div className="bg-white rounded-2xl p-6 border border-amber-100 shadow-md shadow-slate-100/60">
          
          {/* Support Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 rounded-xl text-amber-500 border border-amber-200/50">
                <FiHeadphones size={22} className="animate-bounce" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Need Help with Your Order?</h3>
                <p className="text-xs text-slate-400">Our customer happiness team is active and ready to assist you!</p>
              </div>
            </div>
            
            {/* Active Status Badge */}
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <FiClock size={12} />
              <span>Support Active (9 AM - 9 PM)</span>
            </div>
          </div>

          {/* Support Channels Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Live Chat Option */}
            <button 
              onClick={() => window.open('/chat', '_blank')} // Aap apni chat routing yahan daal sakte hain
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-xl font-medium text-sm transition-all duration-300 border border-slate-100 text-left group shadow-sm"
            >
              <div className="p-2 bg-white rounded-lg text-amber-500 group-hover:text-slate-950 transition-colors shadow-sm">
                <FiMessageSquare size={18} />
              </div>
              <div>
                <p className="font-bold text-xs block text-slate-400 group-hover:text-slate-900">Instant Reply</p>
                <p className="font-extrabold text-sm">Start Live Chat</p>
              </div>
            </button>

            {/* Phone Support Option */}
            <a 
              href="tel:+911234567890" 
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-xl font-medium text-sm transition-all duration-300 border border-slate-100 text-left group shadow-sm"
            >
              <div className="p-2 bg-white rounded-lg text-amber-500 group-hover:text-slate-950 transition-colors shadow-sm">
                <FiHeadphones size={18} />
              </div>
              <div>
                <p className="font-bold text-xs block text-slate-400 group-hover:text-slate-900">Call Us Directly</p>
                <p className="font-extrabold text-sm">+91 12345 67890</p>
              </div>
            </a>

            {/* Help & FAQs Option */}
            <button 
              onClick={() => navigate("/faqs")} 
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-xl font-medium text-sm transition-all duration-300 border border-slate-100 text-left group shadow-sm"
            >
              <div className="p-2 bg-white rounded-lg text-amber-500 group-hover:text-slate-950 transition-colors shadow-sm">
                <FiHelpCircle size={18} />
              </div>
              <div>
                <p className="font-bold text-xs block text-slate-400 group-hover:text-slate-900">Got Questions?</p>
                <p className="font-extrabold text-sm">Browse FAQs</p>
              </div>
            </button>

          </div>
        </div>
      </div>
      
    </div>
  );
}

export default CartPage;