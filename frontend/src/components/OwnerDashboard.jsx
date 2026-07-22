import React from 'react'
import Nav from './NaV.JSX'
import { useSelector } from 'react-redux'
import { FaUtensils, FaPlus, FaMapMarkerAlt, FaStore, FaEdit, FaBoxOpen, FaCircle } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import OwnerItemCard from './ownerItemCard';

function OwnerDashboard() {
  const { myShopData } = useSelector(state => state.owner)
  const navigate = useNavigate()

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] flex flex-col items-center pb-12">
      <Nav />
      
      {/* 1. SCENARIO A: NO RESTAURANT ADDED YET (Modern Onboarding Canvas) */}
      {!myShopData && (
        <div className="flex-1 flex justify-center items-center p-4 sm:p-8 w-full max-w-lg mt-12">
          <div className="w-full bg-white shadow-xl shadow-slate-100 border border-slate-200/60 rounded-3xl p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-500 to-[#ff4d2d]" />
            
            <div className="mx-auto w-24 h-24 bg-orange-50 rounded-2xl flex items-center justify-center mb-6 border border-orange-100/80 transition-transform hover:scale-105 duration-300">
              <FaUtensils className="text-[#ff4d2d] w-12 h-12" />
            </div>
            
            <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Add Your Restaurant</h2>
            <p className="text-slate-500 mb-8 text-sm leading-relaxed max-w-sm mx-auto">
              Join our fast-growing food delivery network. Establish your virtual outlet and start taking thousands of orders.
            </p>
            
            <button 
              className="w-full bg-gradient-to-r from-orange-500 to-[#ff4d2d] hover:from-[#ff4d2d] hover:to-orange-600 text-white py-4 rounded-2xl font-bold text-sm tracking-wider uppercase shadow-lg shadow-orange-500/20 active:scale-[0.98] transition-all duration-300" 
              onClick={() => navigate("/create-edit-shop")}
            >
              Get Started Now
            </button>
          </div>
        </div>
      )}

      {/* 2. SCENARIO B: SHOP EXISTS (Dashboard View) */}
      {myShopData && (
        <div className="w-full max-w-4xl flex flex-col items-center gap-6 px-4 sm:px-6 py-6 mt-4">
          
          {/* Top Panel Brand Bar */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl text-[#ff4d2d] border border-orange-100/40">
                <FaStore size={24} />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Merchant Console</span>
                  <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                    <FaCircle className="w-1.5 h-1.5 animate-pulse" /> Live
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Welcome, <span className="text-blue-600">{myShopData.name}</span>
                </h1>
              </div>
            </div>
            
            {/* Action Trigger for Adding menu items */}
            {myShopData.items.length > 0 && (
              <button 
                onClick={() => navigate("/add-item")}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#ff4d2d] hover:bg-orange-600 text-white px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95 duration-200"
              >
                <FaPlus size={12} />
                <span>Add Item</span>
              </button>
            )}
          </div>

          {/* Restaurant Profile Card */}
          <div className="bg-white shadow-sm rounded-3xl overflow-hidden border border-slate-200/70 w-full relative group transition-all duration-300">
            
            {/* Edit Floating Trigger */}
            <div 
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-slate-800 p-3.5 rounded-2xl shadow-lg hover:bg-white hover:text-blue-600 transition-all cursor-pointer border border-slate-200/80 active:scale-95 z-10 flex items-center justify-center" 
              onClick={() => navigate("/create-edit-shop")}
              title="Edit Profile"
            >
              <FaEdit size={16} />
            </div>

            {/* Banner Canvas */}
            <div className="relative h-60 sm:h-80 w-full bg-slate-100 overflow-hidden">
              <img 
                src={myShopData.image || "/placeholder.jpg"} 
                alt={myShopData.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
              
              {/* Glassmorphism Overlaid Text Details inside Image */}
              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="bg-slate-900/60 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 max-w-xl">
                  <span className="bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md mb-2.5 inline-block">
                    Verified Seller Partner
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-sm">
                    {myShopData.name}
                  </h1>
                </div>
              </div>
            </div>

            {/* Quick Actionable Stats & Profile Grid */}
            <div className="p-6 bg-white border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Stat Card 1: Outlet Details */}
              <div className="space-y-1 md:border-r md:border-slate-100 md:pr-4">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-400 uppercase tracking-wider">
                  <FaMapMarkerAlt className="text-rose-500" size={13} />
                  <span>Outlet Location</span>
                </div>
                <p className="text-slate-800 font-extrabold text-base">{myShopData.city}, {myShopData.state}</p>
                <p className="text-slate-500 text-xs font-semibold line-clamp-1">{myShopData.address}</p>
              </div>

              {/* Stat Card 2: Catalog Details */}
              <div className="space-y-1 md:border-r md:border-slate-100 md:px-4 flex flex-col justify-center">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-400 uppercase tracking-wider">
                  <FaBoxOpen className="text-blue-500" size={13} />
                  <span>Active Catalog</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-slate-950">{myShopData.items.length}</span>
                  <span className="text-xs font-bold text-slate-500">Food Items Listed</span>
                </div>
              </div>

              {/* Stat Card 3: Status Details */}
              <div className="space-y-1 md:pl-4 flex flex-col justify-center">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-400 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                  <span>Store Status</span>
                </div>
                <p className="text-slate-800 font-extrabold text-base">Accepting Orders</p>
                <p className="text-slate-400 text-xs font-semibold">Ready for instant delivery</p>
              </div>

            </div>
          </div>

          {/* 3. SCENARIO C: NO ITEMS YET (Premium Onboarding Empty State) */}
          {myShopData.items.length === 0 && (
            <div className="w-full bg-white shadow-sm border border-slate-200/70 rounded-3xl p-8 text-center hover:shadow-md transition-all duration-300">
              <div className="mx-auto w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 text-blue-600 border border-blue-100/50">
                <FaUtensils size={24} />
              </div>
              <h3 className="text-lg font-black text-slate-950 mb-2">Create Your Menu Catalog</h3>
              <p className="text-slate-500 mb-6 text-sm max-w-sm mx-auto leading-relaxed">
                Add your signature dishes, delicious meals, and items to make your food active for ordering.
              </p>
              <button 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-md shadow-blue-500/10 active:scale-95 flex items-center gap-1.5 mx-auto" 
                onClick={() => navigate("/add-item")}
              >
                <FaPlus size={11} />
                <span>Create Food Menu</span>
              </button>
            </div>
          )}

          {/* 4. SCENARIO D: ITEMS RENDER SECTION */}
          {myShopData.items.length > 0 && (
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  Live Food Catalog
                </h3>
                <span className="bg-slate-100 text-slate-600 text-[11px] font-extrabold px-2.5 py-1 rounded-full">
                  {myShopData.items.length} Items Listed
                </span>
              </div>
              
              <div className="grid grid-cols-1 gap-4 w-full">
                {myShopData.items.map((item, index) => (
                  <OwnerItemCard data={item} key={index} />
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  )
}

export default OwnerDashboard