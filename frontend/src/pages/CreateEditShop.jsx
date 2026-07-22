import React, { useState } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiGrid, FiUploadCloud, FiShoppingBag, FiMapPin, FiMap, FiHome } from "react-icons/fi"; // Next level icons
import axios from 'axios';
import { serverUrl } from '../App';
import { setMyShopData } from '../redux/ownerSlice';
import { ClipLoader } from 'react-spinners';

function CreateEditShop() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    // Backend & Redux data hooks (Safe & Unchanged)
    const { myShopData } = useSelector(state => state.owner);
    const { currentCity, currentState, currentAddress } = useSelector(state => state.user);
    
    const [name, setName] = useState(myShopData?.name || "");
    const [address, setAddress] = useState(myShopData?.address || currentAddress);
    const [city, setCity] = useState(myShopData?.city || currentCity);
    const [state, setState] = useState(myShopData?.state || currentState);
    const [frontendImage, setFrontendImage] = useState(myShopData?.image || null);
    const [backendImage, setBackendImage] = useState(null);
    const [loading, setLoading] = useState(false);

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
            formData.append("city", city); 
            formData.append("state", state); 
            formData.append("address", address); 
            
            if (backendImage) {
                formData.append("image", backendImage);
            }
            
            const result = await axios.post(`${serverUrl}/api/shop/create-edit`, formData, { withCredentials: true });
            dispatch(setMyShopData(result.data));
            setLoading(false);
            navigate("/");
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    return (
        <div className='min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8 text-slate-800 antialiased relative'>
            
            {/* Back Button */}
            <button 
                onClick={() => navigate("/")}
                className="absolute top-6 left-6 p-2.5 bg-white hover:bg-amber-400 text-slate-700 hover:text-slate-950 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group z-10"
                title="Back to Home"
            >
                <IoIosArrowRoundBack 
                    size={28} 
                    className='transform group-hover:-translate-x-1 transition-transform' 
                />
            </button>

            {/* Form Main Container */}
            <div className='max-w-xl w-full bg-white rounded-3xl border border-amber-100 shadow-xl shadow-slate-200/40 p-6 md:p-10 transform transition-all mt-10 mb-6'>
                
                {/* Header Title Section */}
                <div className='flex flex-col items-center mb-8 pb-4 border-b border-slate-100'>
                    <div className='p-3 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-2xl shadow-md text-slate-950 flex items-center justify-center mb-3'>
                        <FiGrid size={28} />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight text-slate-900">
                        {myShopData ? "Update Your" : "Setup Your"} <span className="text-amber-500">Shop</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 font-medium">Configure your fruit storefront details below</p>
                </div>

                {/* Form Elements */}
                <form className='space-y-5' onSubmit={handleSubmit}>
                    
                    {/* Shop Name Field */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiShoppingBag size={13} className="text-amber-500" /> Shop Name
                        </label>
                        <input 
                            type="text" 
                            placeholder='e.g., Fresh Choice Fruits' 
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400'
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            required
                        />
                    </div>

                    {/* Premium Custom Shop Image Uploader */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiUploadCloud size={13} className="text-amber-500" /> Shop Banner Image
                        </label>
                        
                        <label className="relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl bg-slate-50 hover:bg-amber-50/30 cursor-pointer transition-all duration-300 group overflow-hidden">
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
                                        alt="Shop Preview" 
                                        className='w-full h-full object-cover rounded-lg'
                                    />
                                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-white text-xs font-bold flex items-center gap-1 bg-slate-900/80 px-3 py-1.5 rounded-full">
                                            <FiUploadCloud size={14} /> Change Banner
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center pt-4 pb-4 px-4 text-center">
                                    <FiUploadCloud size={26} className="text-slate-400 group-hover:text-amber-500 mb-2 transition-colors" />
                                    <p className="text-xs font-bold text-slate-600">Click to upload shop storefront photo</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Recommended landscape banner ratio</p>
                                </div>
                            )}
                        </label>
                    </div>

                    {/* City & State Grid Layout */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                        {/* City Input */}
                        <div className="space-y-1.5">
                            <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                                <FiMapPin size={13} className="text-amber-500" /> City
                            </label>
                            <input 
                                type="text" 
                                placeholder='City' 
                                className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400' 
                                onChange={(e) => setCity(e.target.value)}
                                value={city}
                                required
                            /> 
                        </div>
                        
                        {/* State Input */}
                        <div className="space-y-1.5">
                            <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                                <FiMap size={13} className="text-amber-500" /> State
                            </label>
                            <input 
                                type="text" 
                                placeholder='State' 
                                className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400' 
                                onChange={(e) => setState(e.target.value)}
                                value={state}
                                required
                            /> 
                        </div>
                    </div>

                    {/* Full Address Input */}
                    <div className="space-y-1.5">
                        <label className='text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
                            <FiHome size={13} className="text-amber-500" /> Complete Address
                        </label>
                        <input 
                            type="text" 
                            placeholder='Enter detailed shop street location' 
                            className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 font-medium transition-all text-sm placeholder:text-slate-400' 
                            onChange={(e) => setAddress(e.target.value)}
                            value={address}
                            required
                        /> 
                    </div>

                    {/* Save Button */}
                    <div className="pt-2">
                        <button 
                            type="submit"
                            className='w-full flex items-center justify-center bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 disabled:from-slate-200 disabled:to-slate-200 text-slate-950 disabled:text-slate-400 py-3.5 rounded-xl text-sm font-black transition-all shadow-lg shadow-amber-400/10 disabled:shadow-none active:scale-98 cursor-pointer' 
                            disabled={loading}
                        >
                            {loading ? (
                                <ClipLoader size={18} color='#0f172a' speedMultiplier={0.8} />
                            ) : (
                                "Save Storefront Changes"
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default CreateEditShop;