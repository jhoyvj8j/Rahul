import axios from "axios";
import React from "react";
import { FaPen, FaTrashAlt, FaStar, FaLayerGroup } from "react-icons/fa";
import { FiMaximize2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setMyShopData } from "../redux/ownerSlice";

function OwnerItemCard({ data }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  if (!data) return null;

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this tile design?"
    );

    if (!confirmDelete) return;

    try {
      const result = await axios.get(
        `${serverUrl}/api/item/delete/${data._id}`,
        {
          withCredentials: true,
        }
      );

      dispatch(setMyShopData(result.data));
    } catch (error) {
      console.log(error);
      alert("Delete Failed");
    }
  };

  // Safe display labels for tile finish/type
  const tileFinishLabel = data.finish || (data.foodType === "veg" ? "Glossy Finish" : data.foodType === "non-veg" ? "Matte Rustic" : data.foodType) || "Vitrified";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-amber-400/70 transition-all duration-300 overflow-hidden group flex flex-col justify-between">

      {/* Image Box */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <img
          src={data.image || "/placeholder.jpg"}
          alt={data.name || "Tile Design"}
          className="w-full h-full object-cover group-hover:scale-105 duration-500"
        />

        {/* Gradient Overlay for badges contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/20 pointer-events-none" />

        {/* Price Tag (Flipkart Style Top Right) */}
        <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm text-amber-400 border border-slate-700/60 px-3.5 py-1.5 rounded-xl font-black text-sm shadow-md tracking-tight">
          ₹{data.price} <span className="text-[10px] text-slate-300 font-bold">/ Box</span>
        </div>

        {/* Top Seller / Best Seller Tag */}
        {data.isBestSeller && (
          <div className="absolute top-3 left-3 bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm">
            Top Seller
          </div>
        )}
      </div>

      {/* Content Panel */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">

        <div className="space-y-1.5">
          <div className="flex justify-between items-start gap-2">
            <h2 className="text-base font-black text-slate-900 tracking-tight leading-snug line-clamp-1 group-hover:text-amber-700 transition-colors" title={data.name}>
              {data.name}
            </h2>

            <div className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-0.5 rounded text-xs font-black shadow-sm flex-shrink-0">
              <FaStar size={9} />
              <span>{data.rating?.average ? data.rating.average.toFixed(1) : "4.5"}</span>
            </div>
          </div>

          {/* Category & Finish Badges */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-md text-[11px] font-extrabold flex items-center gap-1">
              <FaLayerGroup size={10} className="text-amber-600" />
              {data.category || "Floor Tiles"}
            </span>

            <span className="bg-amber-50 text-amber-800 border border-amber-200/80 px-2.5 py-1 rounded-md text-[11px] font-extrabold capitalize">
              {tileFinishLabel}
            </span>

            {data.size && (
              <span className="bg-slate-900 text-amber-300 px-2 py-1 rounded-md text-[11px] font-black flex items-center gap-1">
                <FiMaximize2 size={10} />
                {data.size}
              </span>
            )}
          </div>
        </div>

        {/* Stock Status Badge */}
        <div className="flex items-center gap-1.5 pt-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider">
            In Stock & Ready to Dispatch
          </span>
        </div>

        {/* Action Buttons (Flipkart & Soni Tiles Style) */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">

          <button
            type="button"
            onClick={() => navigate(`/edit-item/${data._id}`)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer active:scale-95"
          >
            <FaPen size={11} />
            <span>Edit Design</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer active:scale-95 group/del"
            title="Delete Item"
          >
            <FaTrashAlt size={12} className="group-hover/del:scale-110 transition-transform" />
          </button>

        </div>

      </div>
    </div>
  );
}

export default OwnerItemCard;