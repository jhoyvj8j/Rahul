import axios from "axios";
import React from "react";
import { FaPen, FaTrashAlt, FaStar } from "react-icons/fa";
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
      "Are you sure you want to delete this item?"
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

  return (
    <div className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group">

      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={data.image || "/placeholder.jpg"}
          alt={data.name}
          className="w-full h-full object-cover group-hover:scale-110 duration-500"
        />

        {/* Price */}
        <div className="absolute top-3 right-3 bg-orange-600 text-white px-4 py-2 rounded-full font-bold shadow-lg">
          ₹{data.price}
        </div>

        {/* Best Seller */}
        {data.isBestSeller && (
          <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            BEST SELLER
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold text-gray-800">
            {data.name}
          </h2>

          <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded-lg text-sm">
            <FaStar />
            {data.rating?.average
              ? data.rating.average.toFixed(1)
              : "4.5"}
          </div>

        </div>

        {/* Category */}
        <div className="flex gap-2 mt-3">

          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs">
            {data.category}
          </span>

          <span
            className={`px-3 py-1 rounded-full text-xs ${
              data.foodType === "veg"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {data.foodType}
          </span>

        </div>

        {/* Status */}
        <div className="mt-3">
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
            Available
          </span>
        </div>

        {/* Buttons */}
        <div className="flex justify-between mt-6">

          <button
            onClick={() => navigate(`/edit-item/${data._id}`)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            <FaPen />
            Edit
          </button>

          <button
            onClick={handleDelete}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
          >
            <FaTrashAlt />
            Delete
          </button>

        </div>

      </div>
    </div>
  );
}

export default OwnerItemCard;