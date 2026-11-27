import React, { useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { FiPlusCircle, FiUploadCloud, FiTag, FiDollarSign, FiFolder } from "react-icons/fi"; // Next level icons
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { setMyShopData } from "../redux/ownerSlice";
import { ClipLoader } from "react-spinners";

function AddItem() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);
  const [category, setCategory] = useState("");

  const categories = [
   "Floor Tiles",
    "Wall Tiles",
    "Vitrified Tiles",
    "Bathroom Tiles",
    "Kitchen Tiles",
    "Parking Tiles",
    "Granite & Marble",
    "3D & Elevation Tiles",
    "Wooden Finish Tiles",
    "Mosaic Tiles",
    "Roof & Outdoor Tiles",
    "Others",
  ];

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBackendImage(file);
      setFrontendImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category", category);
      formData.append("price", Number(price));

      if (backendImage) {
        formData.append("image", backendImage);
      }

      const result = await axios.post(
        `${serverUrl}/api/item/add-item`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      dispatch(setMyShopData(result.data));
      navigate("/");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8 text-slate-800 antialiased">
      
      {/* Back Button Floating */}
      <button 
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 p-2.5 bg-white hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group"
        title="Back to Dashboard"
      >
        <IoIosArrowRoundBack
          size={28}
          className="transform group-hover:-translate-x-1 transition-transform"
        />
      </button>

      {/* Main Form Container */}
      <div className="max-w-xl w-full bg-white rounded-3xl border border-amber-100 shadow-xl shadow-slate-200/40 p-6 md:p-10 transform transition-all">
        
        {/* Header Title */}
        <div className="flex flex-col items-center mb-8 pb-4 border-b border-slate-100">
          <div className="p-3 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-2xl shadow-md text-slate-950 flex items-center justify-center mb-3">
            <FiPlusCircle size={28} />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">
            Add Fresh <span className="text-amber-500">Tiles</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">List a new product item in your digital store</p>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Fruit Name Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FiTag size={13} className="text-amber-500" /> Tiles Name
            </label>
            <input
              type="text"
              placeholder="e.g., Organic Shimla Apple"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400"
              required
            />
          </div>

          {/* Premium Custom Image Uploader */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FiUploadCloud size={13} className="text-amber-500" /> Product Image
            </label>
            
            <label className="relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl bg-slate-50 hover:bg-amber-50/30 cursor-pointer transition-all duration-300 group overflow-hidden">
              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="hidden"
              />
              
              {frontendImage ? (
                <div className="absolute inset-0 w-full h-full p-1 bg-white">
                  <img
                    src={frontendImage}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs font-bold flex items-center gap-1 bg-slate-900/80 px-3 py-1.5 rounded-full">
                      <FiUploadCloud size={14} /> Change Image
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-4 pb-4 px-4 text-center">
                  <FiUploadCloud size={26} className="text-slate-400 group-hover:text-amber-500 mb-2 transition-colors" />
                  <p className="text-xs font-bold text-slate-600">Click to upload fruit photo</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Supports PNG, JPG or JPEG</p>
                </div>
              )}
            </label>
          </div>

          {/* Grid for Price and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Price Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiDollarSign size={13} className="text-amber-500" /> Price Per bag (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-bold transition-all text-sm placeholder:text-slate-400"
                  required
                />
              </div>
            </div>

            {/* Category Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiFolder size={13} className="text-amber-500" /> Select Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm appearance-none cursor-pointer"
                required
              >
                <option value="" className="text-slate-400">Choose Option</option>
                {categories.map((item) => (
                  <option key={item} value={item} className="text-slate-800 font-medium">
                    {item}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              disabled={loading}
              className="w-full flex items-center justify-center bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 disabled:from-slate-200 disabled:to-slate-200 text-slate-950 disabled:text-slate-400 py-3.5 rounded-xl text-sm font-black transition-all shadow-lg shadow-amber-400/10 disabled:shadow-none active:scale-98"
            >
              {loading ? (
                <ClipLoader size={18} color="#0f172a" speedMultiplier={0.8} />
              ) : (
                "Save & Publish Fruit"
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddItem;