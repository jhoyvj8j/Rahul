import React from 'react'
import { FaCircleCheck } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';

function OrderPlaced() {
    const navigate = useNavigate()
    
    // 🎨 Project Theme Setup
    const primaryYellow = "#f59e0b"; // Premium Amber/Yellow
    const bgColor = "#fafafa"; // Soft clean white surface

    return (
        <div 
            className='min-h-screen flex flex-col justify-center items-center px-4 text-center relative overflow-hidden selection:bg-amber-200' 
            style={{ backgroundColor: bgColor }}
        >
            {/* Background design elements for premium look */}
            <div className="absolute top-[-20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-amber-400/5 blur-3xl" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[350px] h-[350px] rounded-full bg-yellow-400/5 blur-3xl" />

            {/* Inner Content Card Box */}
            <div className="bg-white p-8 md:p-12 rounded-3xl border border-slate-100 shadow-sm max-w-md w-full flex flex-col items-center relative transition-all duration-300 hover:shadow-md">
                
                {/* Top dynamic theme accent bar */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-amber-500" />
                
                {/* Success Checkmark Icon wrapper with subtle bounce animation */}
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100 mb-6 animate-bounce">
                    <FaCircleCheck className='text-emerald-500 text-5xl drop-shadow-xs'/>
                </div>

                <h1 className='text-3xl font-black tracking-tight text-slate-900 mb-2'>
                    Order Placed<span className="text-amber-500">!</span>
                </h1>
                
                <p className='text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4 bg-slate-50 px-3 py-1 rounded-full border border-slate-100/60'>
                    Kitchen is notified 🍳
                </p>

                <p className='text-slate-600 text-sm font-semibold leading-relaxed mb-8'>
                    Thank you for your purchase. Your delicious meal is being freshly prepared. You can monitor your tracking live in your dashboard.
                </p>

                {/* Main Action Button using upgraded theme */}
                <button 
                    className='w-full text-slate-950 font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-98 cursor-pointer border border-transparent hover:brightness-95' 
                    style={{ backgroundColor: primaryYellow }}
                    onClick={() => navigate("/my-orders")}
                >
                    Track & View My Orders
                </button>
            </div>
        </div>
    )
}

export default OrderPlaced