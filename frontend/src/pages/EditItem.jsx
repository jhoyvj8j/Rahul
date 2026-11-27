import React, { useEffect, useState } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { FiEdit3, FiUploadCloud, FiTag, FiDollarSign, FiFolder, FiActivity } from "react-icons/fi"; // Next level premium icons
import axios from 'axios';
import { serverUrl } from '../App';
import { setMyShopData } from '../redux/ownerSlice';
import { ClipLoader } from 'react-spinners';

function EditItem() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { itemId } = useParams();
    
    // Backend Redux & Component States (Safe & Unchanged)
    const { myShopData } = useSelector(state => state.owner);
    const [currentItem, setCurrentItem] = useState(null);
    const [name, setName] = useState("");
    const [price, setPrice] = useState(0);
    const [frontendImage, setFrontendImage] = useState("");
    const [backendImage, setBackendImage] = useState(null);
    const [category, setCategory] = useState("");
    const [foodType, setFoodType] = useState("");
    const [loading, setLoading] = useState(false);

    // Fruit Specific Categories aligned with your dashboard theme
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
            formData.append("foodType", foodType);
            formData.append("price", price);
            
            if (backendImage) {
                formData.append("image", backendImage);
            }
            
            const result = await axios.post(`${serverUrl}/api/item/edit-item/${itemId}`, formData, { withCredentials: true });
            dispatch(setMyShopData(result.data));
            setLoading(false);
            navigate("/");
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    // Data Fetcher Effect (Safe & Unchanged)
    useEffect(() => {
        const handleGetItemById = async () => {
            try {
                const result = await axios.get(`${serverUrl}/api/item/get-by-id/${itemId}`, { withCredentials: true }); 
                setCurrentItem(result.data);
            } catch (error) {
                console.log(error);
            }
        };
        handleGetItemById();
    }, [itemId]);

    // Input Populator Effect (Safe & Unchanged)
    useEffect(() => {
        setName(currentItem?.name || "");
        setPrice(currentItem?.price || 0);
        setCategory(currentItem?.category || "");
        setFoodType(currentItem?.foodType || "");
        setFrontendImage(currentItem?.image || "");
    }, [currentItem]);

    return (
        <div className='min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8 text-slate-800 antialiased relative'>
            
            {/* Back Arrow Button */}
            <button 
                onClick={() => navigate("/")}
                className="absolute top-6 left-6 p-2.5 bg-white hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group z-10"
                title="Back to Dashboard"
            >
                <IoIosArrowRoundBack 
                    size={28} 
                    className='transform group-hover:-translate-x-1 transition-transform' 
                />
            </button>

            {/* Main Form Box */}
            <div className='max-w-xl w-full bg-white rounded-3xl border border-amber-100 shadow-xl shadow-slate-200/40 p-6 md:p-10 transform transition-all mt-10 mb-6'>
                
                {/* Header Section */}
                <div className='flex flex-col items-center mb-8 pb-4 border-b border-slate-100'>
                    <div className='p-3 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-2xl shadow-md text-slate-950 flex items-center justify-center mb-3'>
                        <FiEdit3 size={24} />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight text-slate-900">
                        Modify <span className="text-amber-500">Tiles Details</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 font-medium">Update prices, types, or listings instantly</p>
                </div>

                {/* Form Elements */}
                <form className='space-y-5' onSubmit={handleSubmit}>
                    
                    {/* Item Name Input */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiTag size={13} className="text-amber-500" /> Item Title
                        </label>
                        <input 
                            type="text" 
                            placeholder='Update Item Name' 
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400'
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            required
                        />
                    </div>

                    {/* Premium Image Uploader Box */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiUploadCloud size={13} className="text-amber-500" /> Item Picture
                        </label>
                        
                        <label className="relative flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl bg-slate-50 hover:bg-amber-50/30 cursor-pointer transition-all duration-300 group overflow-hidden">
                            <input 
                                type="file" 
                                accept='image/*' 
                                className='hidden' 
                                onChange={handleImage} 
                            />
                            
                            {frontendImage ? (
                                <div className="absolute inset-0 w-full h-full p-1 bg-white">
                                    <img 
                                        src={frontendImage} 
                                        alt="Fruit Preview" 
                                        className='w-full h-full object-cover rounded-lg' 
                                    />
                                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-white text-xs font-bold flex items-center gap-1 bg-slate-900/80 px-3 py-1.5 rounded-full">
                                            <FiUploadCloud size={14} /> Update Media
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center pt-4 pb-4 px-4 text-center">
                                    <FiUploadCloud size={26} className="text-slate-400 group-hover:text-amber-500 mb-2 transition-colors" />
                                    <p className="text-xs font-bold text-slate-600">Click to upload Tiles photo</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Supports PNG, JPG or JPEG formats</p>
                                </div>
                            )}
                        </label>
                    </div>

                    {/* Pricing Input Field */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiDollarSign size={13} className="text-amber-500" /> Updated Price Per Box (₹)
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                            <input 
                                type="number" 
                                placeholder='0' 
                                className='w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-bold transition-all text-sm'
                                onChange={(e) => setPrice(e.target.value)}
                                value={price}
                                required
                            />
                        </div>
                    </div>

                    {/* Parallel Grid Layout for Dropdowns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Category Dropdown */}
                        <div className="space-y-1.5">
                            <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                                <FiFolder size={13} className="text-amber-500" /> Category
                            </label>
                            <select 
                                className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm cursor-pointer appearance-none'
                                onChange={(e) => setCategory(e.target.value)}
                                value={category}
                                required
                            >
                                <option value="">Select Category</option>
                                {categories.map((cate, index) => (
                                    <option value={cate} key={index}>{cate}</option>
                                ))}
                            </select>
                        </div>

                        {/* Inventory/Type Dropdown */}
                        <div className="space-y-1.5">
                            <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                                <FiActivity size={13} className="text-amber-500" /> Item Type
                            </label>
                            <select 
                                className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm cursor-pointer appearance-none'
                                onChange={(e) => setFoodType(e.target.value)}
                                value={foodType}
                                required
                            >
                                <option value="Fresh Stock">Fresh Stock</option>
                                <option value="Imported">Imported</option>
                                <option value="Organic">Organic</option>
                            </select>
                        </div>

                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button 
                            type="submit"
                            disabled={loading}
                            className='w-full flex items-center justify-center bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-950 py-3.5 rounded-xl text-sm font-black transition-all shadow-lg shadow-amber-400/10 active:scale-98 cursor-pointer'
                        >
                            {loading ? (
                                <ClipLoader size={18} color='#0f172a' speedMultiplier={0.8} />
                            ) : (
                                "Apply & Save Changes"
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditItem;