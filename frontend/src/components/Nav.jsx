import React, { useEffect, useState } from 'react'
import { FaLocationDot, FaPlus } from "react-icons/fa6";
import { IoIosSearch } from "react-icons/io";
import { FiShoppingCart } from "react-icons/fi";
import { useDispatch, useSelector } from 'react-redux';
import { RxCross2 } from "react-icons/rx";
import axios from 'axios';
import { serverUrl } from '../App';
import { setSearchItems, setUserData } from '../redux/userSlice';
import { TbReceipt2 } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/soni-logo.png';

function Nav() {
    const { userData, currentCity, cartItems } = useSelector(state => state.user)
    const { myShopData } = useSelector(state => state.owner)
    const [showInfo, setShowInfo] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [query, setQuery] = useState("")
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const handleLogOut = async () => {
        try {
            await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true })
            dispatch(setUserData(null))
        } catch (error) {
            console.log(error)
        }
    }

    const handleSearchItems = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/item/search-items?query=${query}&city=${currentCity}`, { withCredentials: true })
            dispatch(setSearchItems(result.data))
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (query) {
            handleSearchItems()
        } else {
            dispatch(setSearchItems(null))
        }
    }, [query])

    return (
        <>
            {/* Height Compensator so page content doesn't slip under sticky navbar */}
            <div className="h-[76px] w-full block" />

            <div className="w-full h-[76px] flex items-center justify-between gap-4 px-4 md:px-8 fixed top-0 left-0 z-[9999] bg-white/95 backdrop-blur-md border-b border-slate-200/60 shadow-sm transition-all duration-300">

                {/* Brand Logo */}
                <div
                    className="flex items-center cursor-pointer select-none shrink-0"
                    onClick={() => navigate("/")}
                >
                    <img
                        src={logoImg}
                        alt="Soni Tiles - Premium Tiles, Premium Living"
                        className="h-9 sm:h-16 w-auto object-contain"
                    />
                </div>

                {/* SEARCH CONTAINER (DESKTOP MODE) */}
                {userData?.role === "user" && (
                    <div className="hidden md:flex flex-1 max-w-xl h-11 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl items-center gap-3 px-3 transition-all duration-200 focus-within:ring-2 focus-within:ring-[#ff4d2d]/10 focus-within:border-[#ff4d2d] focus-within:bg-white">
                        <div className="flex items-center w-[30%] gap-1.5 border-r border-slate-200/80 pr-2">
                            <FaLocationDot size={15} className="text-[#ff4d2d] shrink-0" />
                            <span className="text-xs font-extrabold text-slate-700 truncate">{currentCity || "Select City"}</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                            <IoIosSearch size={18} className="text-slate-400" />
                            <input 
                                type="text" 
                                placeholder="Search tiles, designs..." 
                                className="text-xs text-slate-800 font-medium outline-none bg-transparent w-full placeholder-slate-400"
                                onChange={(e) => setQuery(e.target.value)} 
                                value={query}
                            />
                        </div>
                    </div>
                )}

                {/* Actions Panel Bracket */}
                <div className="flex items-center gap-3.5 shrink-0">
                    
                    {/* Mobile Search Icon Toggle */}
                    {userData?.role === "user" && (
                        <button 
                            className="p-2 md:hidden hover:bg-slate-100 active:scale-95 rounded-xl transition-all"
                            onClick={() => setShowSearch(!showSearch)}
                        >
                            {showSearch ? (
                                <RxCross2 size={20} className="text-[#ff4d2d]" />
                            ) : (
                                <IoIosSearch size={20} className="text-[#ff4d2d]" />
                            )}
                        </button>
                    )}

                    {/* OWNER ROLE CONTROLS */}
                    {userData?.role === "owner" && (
                        <div className="flex items-center gap-2.5">
                            {myShopData && (
                                <button 
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ff4d2d]/10 hover:bg-[#ff4d2d]/15 text-[#ff4d2d] transition-all font-black text-xs uppercase tracking-wider"
                                    onClick={() => navigate("/add-item")}
                                >
                                    <FaPlus size={13} />
                                    <span className="hidden sm:inline">Add Tiles Item</span>
                                </button>
                            )}
                            
                            <button 
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-all font-bold text-xs uppercase tracking-wider"
                                onClick={() => navigate("/my-orders")}
                            >
                                <TbReceipt2 size={15} className="text-[#ff4d2d]" />
                                <span className="hidden sm:inline">My Orders</span>
                            </button>
                        </div>
                    )}

                    {/* USER ROLE CONTROLS */}
                    {userData?.role === "user" && (
                        <div className="flex items-center gap-4">
                            {/* Shopping Cart Trigger */}
                            <button 
                                className="relative p-2.5 hover:bg-slate-100 rounded-xl transition-all active:scale-95"
                                onClick={() => navigate("/cart")}
                            >
                                <FiShoppingCart size={20} className="text-slate-700 hover:text-[#ff4d2d] transition-colors" />
                                {cartItems?.length > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ff4d2d] text-[10px] font-black text-white ring-2 ring-white">
                                        {cartItems.length}
                                    </span>
                                )}
                            </button>

                            {/* My Orders Desktop Button */}
                            <button 
                                className="hidden md:block px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-[#ff4d2d] transition-all"
                                onClick={() => navigate("/my-orders")}
                            >
                                My Orders
                            </button>
                        </div>
                    )}

                    {/* Interactive User Profile Circle */}
                    {userData && (
                        <div className="relative">
                            <button 
                                className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-orange-500 to-[#ff4d2d] text-white text-sm font-black shadow-md shadow-orange-500/10 hover:scale-105 active:scale-95 transition-all select-none" 
                                onClick={() => setShowInfo(prev => !prev)}
                            >
                                {userData?.fullName?.slice(0, 1).toUpperCase()}
                            </button>

                            {/* Floating Dropdown Card */}
                            {showInfo && (
                                <div className="absolute right-0 top-12 w-52 bg-white shadow-xl rounded-2xl p-4 border border-slate-100 flex flex-col gap-3 z-[99999] animate-in fade-in slide-in-from-top-2 duration-150">
                                    <div className="pb-2 border-b border-slate-100">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Signed In As</p>
                                        <p className="text-sm font-black text-slate-800 truncate">{userData.fullName}</p>
                                    </div>
                                    
                                    {userData.role === "user" && (
                                        <button 
                                            className="md:hidden text-left text-xs font-bold text-slate-600 hover:text-[#ff4d2d] transition-colors"
                                            onClick={() => {
                                                navigate("/my-orders");
                                                setShowInfo(false);
                                            }}
                                        >
                                            My Orders
                                        </button>
                                    )}
                                    
                                    <button 
                                        className="text-left text-xs font-black text-rose-500 hover:text-rose-600 transition-colors pt-1"
                                        onClick={() => {
                                            handleLogOut();
                                            setShowInfo(false);
                                        }}
                                    >
                                        Log Out
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>

            {/* SEARCH CONTAINER (MOBILE FLOATING DRAWER) */}
            {showSearch && userData?.role === "user" && (
                <div className="w-full px-4 py-3 bg-white border-b border-slate-200/80 items-center gap-3 flex fixed top-[76px] left-0 z-[9998] md:hidden animate-in slide-in-from-top duration-200">
                    <div className="flex items-center w-[35%] gap-1.5 border-r border-slate-200 pr-2">
                        <FaLocationDot size={14} className="text-[#ff4d2d] shrink-0" />
                        <span className="text-[11px] font-extrabold text-slate-700 truncate">{currentCity || "City"}</span>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                        <IoIosSearch size={18} className="text-[#ff4d2d]" />
                        <input 
                            type="text" 
                            placeholder="Search tiles, designs..." 
                            className="text-xs text-slate-800 font-medium outline-none bg-transparent w-full"
                            onChange={(e) => setQuery(e.target.value)} 
                            value={query}
                        />
                    </div>
                </div>
            )}
        </>
    )
}

export default Nav