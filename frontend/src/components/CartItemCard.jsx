import React from "react";
import { FaMinus, FaPlus, FaWhatsapp } from "react-icons/fa";
import { FiTrash2 } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { removeCartItem, updateQuantity } from "../redux/userSlice";

const MAX_QTY = 7;

function CartItemCard({ data }) {
  const dispatch = useDispatch();

  const handleIncrease = (id, currentQty) => {
    if (currentQty < MAX_QTY) {
      dispatch(updateQuantity({ id, quantity: currentQty + 1 }));
    }
  };

  const handleDecrease = (id, currentQty) => {
    if (currentQty > 1) {
      dispatch(updateQuantity({ id, quantity: currentQty - 1 }));
    }
  };

  // Hamesha unit price x quantity se total nikalo (store ke data.price pe depend mat karo)
  const unitPrice = Number(data.pricePerKg) || 0;
  const quantity = Number(data.quantity) || 0;
  const lineTotal = unitPrice * quantity;

  const basePriceOriginal = Math.round(unitPrice * 1.35); // Mock original price for discount display
  const savings = Math.round((basePriceOriginal - unitPrice) * quantity);

  const shareOnWhatsapp = () => {
    const text = `Hey! Check out this fresh item from the store: *${data.name}* (${data.category}) priced at just ₹${unitPrice}/Kg!`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 gap-4 relative overflow-hidden group">
      <span className="absolute top-0 left-0 bg-amber-400 text-slate-950 font-black text-[9px] px-2.5 py-0.5 rounded-br-lg uppercase tracking-wider shadow-sm">
        Fresh Stock
      </span>

      {/* Left side */}
      <div className="flex items-start gap-4 w-full sm:w-auto mt-2 sm:mt-0">
        <div className="relative flex-shrink-0">
          <img
            src={data.image}
            alt={data.name}
            className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl border border-slate-100 shadow-sm"
          />
          <div className="absolute -bottom-1.5 -right-1.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-black italic text-[9px] px-1.5 py-0.5 rounded shadow-sm border border-white flex items-center gap-0.5 select-none">
            <span className="text-amber-400 font-extrabold font-serif">f</span>Assured
          </div>
        </div>

        <div className="flex-1 space-y-1">
          <h2 className="font-black text-base sm:text-lg text-slate-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
            {data.name}
          </h2>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-400">
            <span className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md text-slate-600 capitalize">
              {data.category}
            </span>
            <span className="bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md text-emerald-600 capitalize">
              {data.foodType || "Organic"}
            </span>
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-slate-900 text-lg font-black tracking-tight">₹{unitPrice}</span>
            <span className="text-slate-400 text-xs font-semibold line-through">₹{basePriceOriginal}</span>
            <span className="text-emerald-500 text-xs font-extrabold tracking-tight">35% Off</span>
            <span className="text-[11px] text-slate-400 font-medium ml-0.5">/ Box</span>
          </div>

          <div className="text-xs font-semibold space-y-0.5 pt-1">
            <p className="text-slate-600">
              Quantity Selected: <span className="text-slate-900 font-bold">{quantity} Box</span>
            </p>
            <p className="text-slate-900 text-sm font-black tracking-tight">
              Subtotal: <span className="text-rose-500">₹{lineTotal}</span>
            </p>
            {savings > 0 && (
              <p className="text-emerald-600 text-[11px] font-bold">
                You save ₹{savings} on this item! 🎉
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t border-slate-100 sm:border-t-0">
        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1 shadow-inner">
          <button
            onClick={() => handleDecrease(data.id, quantity)}
            disabled={quantity <= 1}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title="Decrease Weight"
          >
            <FaMinus size={10} />
          </button>

          <span className="font-black text-sm px-3 text-slate-900 min-w-[24px] text-center">
            {quantity}
          </span>

          <button
            onClick={() => handleIncrease(data.id, quantity)}
            disabled={quantity >= MAX_QTY}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title="Increase Weight"
          >
            <FaPlus size={10} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={shareOnWhatsapp}
            className="p-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-200 rounded-xl transition-all duration-200 group/btn"
            title="Share with friends"
          >
            <FaWhatsapp size={16} className="transform group-hover/btn:scale-110 transition-transform" />
          </button>

          <button
            onClick={() => dispatch(removeCartItem(data.id))}
            className="p-2.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-xl transition-all duration-200 group/btn"
            title="Remove from cart"
          >
            <FiTrash2 size={16} className="transform group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartItemCard;