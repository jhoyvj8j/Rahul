import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { serverUrl } from '../App'
import { useNavigate, useParams } from 'react-router-dom'
import { FaStore } from "react-icons/fa6";
import { FaLocationDot } from "react-icons/fa6";
import { FaUtensils } from "react-icons/fa";
import FoodCard from '../components/FoodCard';
import { FaArrowLeft } from "react-icons/fa";

function Shop() {
    const { shopId } = useParams()
    const [items, setItems] = useState([])
    const [shop, setShop] = useState([])
    const navigate = useNavigate()

    const handleShop = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/item/get-by-shop/${shopId}`, { withCredentials: true })
            setShop(result.data.shop)
            setItems(result.data.items)
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        handleShop()
    }, [shopId])

    return (
        <div className='min-h-screen bg-[#fafafa] text-slate-800 selection:bg-amber-200 pb-12'>
            
            {/* Elegant Back Button */}
            <button 
                className='absolute top-4 left-4 z-20 flex items-center gap-2 bg-white/95 text-slate-900 hover:bg-amber-400 font-bold px-4 py-2 rounded-full shadow-md border border-slate-200/50 transition-all active:scale-95 cursor-pointer text-xs uppercase tracking-wider' 
                onClick={() => navigate("/")}
            >
                <FaArrowLeft size={12} />
                <span>Back</span>
            </button>

            {/* Premium Banner Section */}
            {shop && (
                <div className='relative w-full h-72 md:h-96 overflow-hidden'>
                    <img src={shop.image} alt={shop.name} className='w-full h-full object-cover scale-105 filter brightness-[0.45] contrast-[1.05]' />
                    
                    {/* Centered details with modern yellow accents */}
                    <div className='absolute inset-0 flex flex-col justify-center items-center text-center px-4 gap-2'>
                        <div className='w-14 h-14 rounded-full bg-amber-400/20 backdrop-blur-md flex items-center justify-center border border-amber-400/30 mb-1 animate-in fade-in zoom-in-95 duration-500'>
                            <FaStore className='text-amber-400 text-2xl' />
                        </div>
                        
                        <h1 className='text-3xl md:text-6xl font-black text-white tracking-tight drop-shadow-sm'>
                            {shop.name}
                        </h1>
                        
                        <div className='flex items-center gap-2 bg-black/30 backdrop-blur-xs px-4 py-1.5 rounded-full border border-white/10 mt-2'>
                            <FaLocationDot size={14} className='text-amber-400' />
                            <p className='text-xs md:text-sm font-semibold text-slate-200 tracking-wide'>{shop.address}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Menu Container */}
            <div className='max-w-7xl mx-auto px-4 md:px-8 py-12'>
                
                {/* Visual Section Divider Header */}
                <div className='flex flex-col items-center justify-center gap-2 mb-12'>
                    <div className='flex items-center justify-center gap-3'>
                        <FaUtensils className='text-amber-500' size={24} /> 
                        <h2 className='text-2xl md:text-4xl font-black tracking-tight text-slate-900'>Our Menu</h2>
                    </div>
                    <span className="w-12 h-1 bg-amber-400 rounded-full mt-1"></span>
                </div>

                {/* Items Food Grid Layout */}
                {items.length > 0 ? (
                    <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center'>
                        {items.map((item, index) => (
                            <div key={item._id || index} className="w-full transform transition-all duration-300 hover:-translate-y-1">
                                <FoodCard data={item} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="w-full py-16 text-center border border-dashed border-slate-200 rounded-3xl bg-white shadow-xs max-w-md mx-auto">
                        <p className='text-slate-400 text-sm font-black uppercase tracking-wider'>No Items Available</p>
                        <p className='text-xs text-slate-400 mt-1'>This kitchen hasn't updated its shelf yet.</p>
                    </div>
                )}
            </div>

        </div>
    )
}

export default Shop