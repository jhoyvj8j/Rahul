import React, { useState } from "react";
import { FaStar, FaShoppingCart, FaCheck, FaLayerGroup } from "react-icons/fa";
import { FaRegStar } from "react-icons/fa6";
import { FiShield, FiMaximize2 } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/userSlice";

function FoodCard({ data }) {
  const [quantity, setQuantity] = useState(1);

  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.user);

  if (!data) return null;

  const isInCart = cartItems.some((i) => i.id === data._id);

  // Dynamic calculations for Flipkart-style e-commerce feel
  const basePriceOriginal = Math.round(data.price * 1.35);
  const discountPercentage = 25;

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) =>
      i < Math.round(rating) ? (
        <FaStar key={i} className="text-amber-400 text-[11px]" />
      ) : (
        <FaRegStar key={i} className="text-slate-300 text-[11px]" />
      )
    );
  };

  // Safe display label for finish/type without breaking old schema
  const tileFinishLabel = data.finish || (data.foodType === "veg" ? "Glossy Finish" : data.foodType === "non-veg" ? "Matte Rustic" : data.foodType) || "Premium Vitrified";

  return (
    <div className="group relative w-[310px] bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-amber-300/70 transition-all duration-300 flex flex-col overflow-hidden">
      
      {/* Top Media Anchor Image Box */}
      <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
        <img
          src={data.image || "/placeholder.jpg"}
          alt={data.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />

        {/* Subtle Dark Gradient Overlay for crisp badge contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20 pointer-events-none" />

        {/* Dynamic Badges Overlay (Top Left) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {/* Tile Finish / Spec Tag */}
          <div className="bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-sm text-[10px] font-black flex items-center gap-1.5 border border-slate-100 text-slate-800 uppercase tracking-wider">
            <FaLayerGroup className="text-amber-600" size={10} />
            <span>{tileFinishLabel}</span>
          </div>

          {/* Bestseller Flipkart-Style Accent */}
          {data.isBestSeller && (
            <div className="bg-amber-400 text-slate-950 text-[9px] px-2.5 py-1 rounded-lg shadow-sm font-black tracking-wider uppercase w-fit">
              Top Seller
            </div>
          )}
        </div>

        {/* Dynamic Multiplier Top Right Price Bubble */}
        <div className="absolute top-2.5 right-2.5 bg-slate-900/90 backdrop-blur-sm text-amber-400 border border-slate-700/70 px-3 py-1 rounded-xl text-xs font-black shadow-md tracking-tight">
          Lot: ₹{(data.price * quantity).toLocaleString('en-IN')}
        </div>

        {/* Soni Tiles Assured Badge Overlaid Bottom Left */}
        <div className="absolute bottom-2.5 left-2.5 bg-slate-900/95 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-md shadow-md border border-amber-400/40 flex items-center gap-1 select-none">
          <FiShield className="text-amber-400" size={11} />
          <span className="tracking-wide">Soni <span className="text-amber-400">Assured</span></span>
        </div>

        {/* Tile Dimension / Category Pill Overlaid Bottom Right */}
        {(data.size || data.category) && (
          <div className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-sm text-slate-900 font-extrabold text-[10px] px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
            <FiMaximize2 size={9} className="text-amber-600" />
            <span>{data.size || data.category}</span>
          </div>
        )}
      </div>

      {/* Product Information Details Panel */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h2
              className="font-black text-slate-900 text-base tracking-tight leading-snug truncate group-hover:text-amber-700 transition-colors"
              title={data.name}
            >
              {data.name}
            </h2>
          </div>

          {/* Flipkart-Style Rating System with Total Reviewers Count */}
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 text-white text-[11px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
              <span>{data.rating?.average || 4.5}</span>
              <FaStar size={8} />
            </div>
            
            <div className="flex items-center gap-0.5">
              {renderStars(data.rating?.average || 4.5)}
            </div>
            
            <span className="text-[11px] text-slate-400 font-bold">
              ({data.rating?.count || 148} reviews)
            </span>
          </div>

          {/* Flipkart Slashed Price Block */}
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-slate-900 text-xl font-black tracking-tight">
              ₹{data.price}
            </span>
            <span className="text-slate-400 text-xs font-semibold line-through">
              ₹{basePriceOriginal}
            </span>
            <span className="text-emerald-600 text-xs font-extrabold tracking-tight">
              {discountPercentage}% Off
            </span>
            <span className="text-[11px] text-slate-500 font-bold ml-0.5">/ Box</span>
          </div>
        </div>

        {/* Box Quantity Select and Action Triggers */}
        <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
          
          {/* Customized Box Selection Dropdown */}
          <div className="relative flex-1">
            <select
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 hover:border-amber-400 text-slate-900 text-xs font-extrabold pl-2.5 pr-6 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer appearance-none transition-all"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Box" : "Boxes"}
                </option>
              ))}
            </select>
            {/* Native Dropdown Chevron Indicator */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
              <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>

          {/* Flipkart-inspired Action Add Button with Soni Tiles Gold/Charcoal Theme */}
          <button
            type="button"
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-md cursor-pointer ${
              isInCart
                ? "bg-slate-900 text-amber-400 border border-slate-800 shadow-slate-900/15 cursor-default"
                : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 active:scale-95"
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
                  finish: data.finish,
                  size: data.size,
                  category: data.category,
                  quantity,
                  pricePerBox: Number(data.price),
                  pricePerKg: Number(data.price), // Kept for backward compatibility
                  price: Number(data.price) * quantity,
                })
              );
            }}
          >
            {isInCart ? (
              <>
                <FaCheck size={11} />
                <span>In Cart</span>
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