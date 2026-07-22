import React, { useState } from "react";
import { FaLeaf, FaDrumstickBite, FaStar, FaShoppingCart, FaCheck } from "react-icons/fa";
import { FaRegStar } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/userSlice";

function FoodCard({ data }) {
  const [quantity, setQuantity] = useState(1);

  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.user);

  if (!data) return null;

  const isInCart = cartItems.some((i) => i.id === data._id);

  // Dynamic calculations for a premium e-commerce feel
  const basePriceOriginal = Math.round(data.price * 1.35); // Mock original price for discount display
  const discountPercentage = 25; // Constant standard look discount badge

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) =>
      i < Math.round(rating) ? (
        <FaStar key={i} className="text-amber-400 text-[11px]" />
      ) : (
        <FaRegStar key={i} className="text-slate-300 text-[11px]" />
      )
    );
  };

  return (
    <div className="group relative w-[310px] bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden">
      
      {/* Top Media Anchor Image Box */}
      <div className="relative h-56 w-full bg-slate-50 overflow-hidden">
        <img
          src={data.image || "/placeholder.jpg"}
          alt={data.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />

        {/* Dynamic Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {/* Veg/Non-Veg Tag with sleek layout */}
          <div className="bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-sm text-[10px] font-black flex items-center gap-1 border border-slate-100">
            {data.foodType === "veg" ? (
              <>
                <FaLeaf className="text-emerald-600" />
                <span className="text-emerald-600 uppercase tracking-wider">Veg</span>
              </>
            ) : (
              <>
                <FaDrumstickBite className="text-rose-600" />
                <span className="text-rose-600 uppercase tracking-wider">Non-Veg</span>
              </>
            )}
          </div>

          {/* Bestseller Flipkart Accent */}
          {data.isBestSeller && (
            <div className="bg-amber-400 text-slate-950 text-[9px] px-2.5 py-1 rounded-lg shadow-sm font-black tracking-wider uppercase">
              Bestseller
            </div>
          )}
        </div>

        {/* Dynamic Multiplier Top Right Price Bubble */}
        <div className="absolute top-2.5 right-2.5 bg-slate-900/85 backdrop-blur-sm text-white px-3 py-1 rounded-xl text-xs font-black shadow-md tracking-tight">
          Total: ₹{data.price * quantity}
        </div>

        {/* Premium Flipkart Assured Badge Overlaid Bottom Left */}
        <div className="absolute bottom-2.5 left-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-black italic text-[10px] px-2 py-0.5 rounded shadow-sm border border-white/60 flex items-center gap-0.5 select-none">
          <span className="text-amber-400 font-extrabold font-serif">f</span>Assured
        </div>
      </div>

      {/* Product Information Details Panel */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-1">
          <h2 className="font-black text-slate-900 text-base tracking-tight leading-snug truncate group-hover:text-blue-600 transition-colors" title={data.name}>
            {data.name}
          </h2>

          {/* Rating system with total reviewers count */}
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 text-white text-[11px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
              <span>{data.rating?.average || 4.2}</span>
              <FaStar size={8} />
            </div>
            
            <div className="flex items-center gap-0.5">
              {renderStars(data.rating?.average || 4.2)}
            </div>
            
            <span className="text-[11px] text-slate-400 font-bold">
              ({data.rating?.count || 120})
            </span>
          </div>

          {/* Premium Flipkart Slashed Price Block */}
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-slate-900 text-lg font-black tracking-tight">
              ₹{data.price}
            </span>
            <span className="text-slate-400 text-xs font-semibold line-through">
              ₹{basePriceOriginal}
            </span>
            <span className="text-emerald-500 text-xs font-extrabold tracking-tight">
              {discountPercentage}% Off
            </span>
            <span className="text-[10px] text-slate-400 font-medium ml-0.5">/ Kg</span>
          </div>
        </div>

        {/* Quantity Select and Action Triggers */}
        <div className="flex items-center justify-between gap-3.5 pt-2 border-t border-slate-100">
          
          {/* Customized Selection Drops */}
          <div className="relative flex-1">
            <select
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold pl-2.5 pr-6 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer appearance-none transition-all"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                <option key={num} value={num}>
                  {num} Kg
                </option>
              ))}
            </select>
            {/* Native Dropdown Chevron Indicator */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-slate-400">
              <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>

          {/* Flipkart-inspired Action Add Button */}
          <button
            className={`flex items-center justify-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-md ${
              isInCart
                ? "bg-slate-900 text-white shadow-slate-900/10 cursor-default"
                : "bg-[#ff9f00] hover:bg-[#e68f00] text-slate-950 shadow-orange-300/10 active:scale-95"
            }`}
            onClick={() => {
              if (isInCart) return;
              dispatch(
                addToCart({
                  id: data._id,
                  name: data.name,
                  image: data.image,
                  shop: data.shop,
                  foodType: data.foodType,
                  quantity,
                  pricePerKg: Number(data.price),
                  price: Number(data.price) * quantity,
                })
              );
            }}
          >
            {isInCart ? (
              <>
                <FaCheck size={11} />
                <span>Added</span>
              </>
            ) : (
              <>
                <FaShoppingCart size={11} />
                <span>Add to Cart</span>
              </>
            )}
          </button>

        </div>

      </div>
    </div>
  );
}

export default FoodCard;