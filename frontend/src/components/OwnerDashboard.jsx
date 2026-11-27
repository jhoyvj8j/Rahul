import React, { useState } from 'react'
import Nav from './Nav'
import { useSelector } from 'react-redux'
import { FaLayerGroup, FaPlus, FaMapMarkerAlt, FaStore, FaEdit, FaBoxOpen, FaCircle } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import OwnerItemCard from './OwnerItemCard';

/*
  Soni Tiles palette
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

function OwnerDashboard() {
  const { myShopData } = useSelector(state => state.owner)
  const navigate = useNavigate()

  // UI only: flip state for the three stat cards
  const [flipped, setFlipped] = useState({})
  const setFlip = (key, value) => setFlipped(prev => ({ ...prev, [key]: value }))
  const toggleFlip = (key) => setFlipped(prev => ({ ...prev, [key]: !prev[key] }))

  const itemCount = myShopData?.items?.length || 0

  // Shared flip card wrapper styles
  const flipOuter = { perspective: '900px' }
  const flipInner = (isFlipped) => ({
    transformStyle: 'preserve-3d',
    transition: 'transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1)',
    transform: isFlipped ? 'rotateX(180deg)' : 'rotateX(0deg)'
  })
  const faceFront = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }
  const faceBack = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }

  return (
    <div className="w-full min-h-screen bg-[#FAF8F4] flex flex-col items-center pb-14 text-[#1A1B1F]">
      <Nav />

      {/* 1. NO SHOWROOM REGISTERED YET */}
      {!myShopData && (
        <div className="flex-1 flex justify-center items-center p-4 sm:p-8 w-full max-w-lg mt-12">
          <div className="w-full bg-white shadow-xl border border-[#E8D9B5] rounded-lg p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />

            <div className="mx-auto w-24 h-24 bg-[#1A1B1F] rounded-lg flex items-center justify-center mb-6 border border-[#B8862B] shadow-lg transition-transform hover:scale-105 duration-300">
              <FaLayerGroup className="text-[#D4A840] w-11 h-11" />
            </div>

            <span className="text-xs font-bold text-[#8A6420] bg-[#FBF3DF] border border-[#E8D9B5] px-3 py-1 rounded-full">
              Soni Tiles Partner Network
            </span>
            <h2 className="text-2xl font-extrabold text-[#1A1B1F] mt-3 mb-2.5 tracking-tight">
              Set up your tiles showroom
            </h2>
            <p className="text-slate-500 mb-8 text-sm leading-relaxed max-w-sm mx-auto">
              Create your digital Soni Tiles and Sanitaryware studio, show your floor and wall collections, and manage bulk or retail orders in one place.
            </p>

            <button
              type="button"
              className="w-full bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] py-3.5 rounded-md font-extrabold text-sm shadow-md active:scale-[0.98] transition-all duration-300 cursor-pointer"
              onClick={() => navigate("/create-edit-shop")}
            >
              Register showroom now
            </button>
          </div>
        </div>
      )}

      {/* 2. SHOWROOM EXISTS */}
      {myShopData && (
        <div className="w-full max-w-5xl flex flex-col items-center gap-6 px-4 sm:px-6 py-6 mt-2">

          {/* Top brand bar */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#1A1B1F] p-5 rounded-lg border border-[#B8862B]/50 shadow-md">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-[#B8862B] rounded-lg text-[#1A1B1F] shadow-md">
                <FaStore size={24} />
              </div>
              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#E8D9B5]/80">
                    Soni Tiles Studio Console
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                    <FaCircle className="w-1.5 h-1.5 animate-pulse text-emerald-400" /> Live catalog
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                  Welcome, <span className="text-[#D4A840]">{myShopData.name}</span>
                </h1>
              </div>
            </div>

            {/* Add tile design */}
            {myShopData?.items?.length > 0 && (
              <button
                type="button"
                onClick={() => navigate("/add-item")}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-5 py-3 rounded-md text-sm font-extrabold transition-all shadow-md hover:shadow-lg active:scale-95 duration-200 cursor-pointer"
              >
                <FaPlus size={12} />
                <span>Add tile design</span>
              </button>
            )}
          </div>

          {/* Showroom profile card */}
          <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-[#E8D9B5] w-full relative group transition-all duration-300 hover:shadow-lg hover:border-[#B8862B]">

            {/* Edit button */}
            <button
              type="button"
              className="absolute top-4 right-4 bg-[#1A1B1F]/90 text-[#D4A840] p-3 rounded-md shadow-lg hover:bg-[#D4A840] hover:text-[#1A1B1F] transition-all cursor-pointer border border-[#B8862B]/50 active:scale-95 z-10 flex items-center justify-center"
              onClick={() => navigate("/create-edit-shop")}
              title="Edit showroom profile"
              aria-label="Edit showroom profile"
            >
              <FaEdit size={16} />
            </button>

            {/* Banner */}
            <div className="relative h-60 sm:h-80 w-full bg-[#1A1B1F] overflow-hidden">
              <img
                src={myShopData.image || "/placeholder.jpg"}
                alt={myShopData.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1B1F]/90 via-[#1A1B1F]/30 to-transparent" />

              {/* Name overlay */}
              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="bg-[#1A1B1F]/80 backdrop-blur-md px-5 py-4 rounded-lg border border-[#D4A840]/40 max-w-xl shadow-xl">
                  <span className="bg-[#D4A840] text-[#1A1B1F] text-[11px] font-bold px-2.5 py-0.5 rounded-md mb-2 inline-block">
                    Authorized Soni Tiles Studio
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {myShopData.name}
                  </h1>
                </div>
              </div>
            </div>

            {/* Flip stat cards */}
            <div className="p-5 bg-[#FAF8F4] border-t border-[#E8D9B5] grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* Stat 1: location */}
              <div
                className="h-28 cursor-pointer"
                style={flipOuter}
                onMouseEnter={() => setFlip('loc', true)}
                onMouseLeave={() => setFlip('loc', false)}
                onClick={() => toggleFlip('loc')}
              >
                <div className="relative w-full h-full" style={flipInner(!!flipped.loc)}>
                  <div className="absolute inset-0 bg-white border border-[#E8D9B5] rounded-lg p-4 flex flex-col justify-center gap-1 shadow-sm" style={faceFront}>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <FaMapMarkerAlt className="text-[#B8862B]" size={13} />
                      <span>Showroom location</span>
                    </div>
                    <p className="text-[#1A1B1F] font-extrabold text-base">{myShopData.city}, {myShopData.state}</p>
                    <p className="text-[#B8862B] text-[11px] font-semibold">Tap to see full address</p>
                  </div>
                  <div className="absolute inset-0 bg-[#1A1B1F] border border-[#B8862B] rounded-lg p-4 flex flex-col justify-center gap-1 shadow-md" style={faceBack}>
                    <p className="text-xs font-semibold text-[#D4A840]">Full address</p>
                    <p className="text-[#E8D9B5] text-xs leading-relaxed line-clamp-3">{myShopData.address || "Address not added yet"}</p>
                  </div>
                </div>
              </div>

              {/* Stat 2: collection */}
              <div
                className="h-28 cursor-pointer"
                style={flipOuter}
                onMouseEnter={() => setFlip('col', true)}
                onMouseLeave={() => setFlip('col', false)}
                onClick={() => toggleFlip('col')}
              >
                <div className="relative w-full h-full" style={flipInner(!!flipped.col)}>
                  <div className="absolute inset-0 bg-white border border-[#E8D9B5] rounded-lg p-4 flex flex-col justify-center gap-1 shadow-sm" style={faceFront}>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <FaBoxOpen className="text-[#B8862B]" size={13} />
                      <span>Active collection</span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold text-[#1A1B1F]">{itemCount}</span>
                      <span className="text-xs font-semibold text-slate-500">tile designs listed</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-[#1A1B1F] border border-[#B8862B] rounded-lg p-4 flex flex-col items-start justify-center gap-2 shadow-md" style={faceBack}>
                    <p className="text-xs text-[#E8D9B5]">More designs bring more orders.</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate("/add-item");
                      }}
                      className="flex items-center gap-1.5 bg-[#D4A840] hover:bg-[#B8862B] text-[#1A1B1F] px-3 py-1.5 rounded-md text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      <FaPlus size={10} /> Add design
                    </button>
                  </div>
                </div>
              </div>

              {/* Stat 3: status */}
              <div
                className="h-28 cursor-pointer"
                style={flipOuter}
                onMouseEnter={() => setFlip('sta', true)}
                onMouseLeave={() => setFlip('sta', false)}
                onClick={() => toggleFlip('sta')}
              >
                <div className="relative w-full h-full" style={flipInner(!!flipped.sta)}>
                  <div className="absolute inset-0 bg-white border border-[#E8D9B5] rounded-lg p-4 flex flex-col justify-center gap-1 shadow-sm" style={faceFront}>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block animate-pulse"></span>
                      <span>Showroom status</span>
                    </div>
                    <p className="text-[#1A1B1F] font-extrabold text-base">Accepting orders</p>
                    <p className="text-slate-500 text-xs font-medium">Ready for site dispatch</p>
                  </div>
                  <div className="absolute inset-0 bg-[#1A1B1F] border border-[#B8862B] rounded-lg p-4 flex flex-col justify-center gap-1 shadow-md" style={faceBack}>
                    <p className="text-xs font-semibold text-[#D4A840]">What this means</p>
                    <p className="text-[#E8D9B5] text-xs leading-relaxed">Customers in your city can see your designs and place orders now.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* 3. NO ITEMS YET */}
          {myShopData?.items?.length === 0 && (
            <div className="w-full bg-white shadow-sm border border-[#E8D9B5] rounded-lg p-10 text-center hover:shadow-md transition-all duration-300">
              <div className="mx-auto w-16 h-16 bg-[#1A1B1F] rounded-lg flex items-center justify-center mb-4 text-[#D4A840] border border-[#B8862B] shadow-md">
                <FaLayerGroup size={24} />
              </div>
              <h3 className="text-lg font-extrabold text-[#1A1B1F] mb-2">Build your tile collection</h3>
              <p className="text-slate-500 mb-6 text-sm max-w-md mx-auto leading-relaxed">
                Upload your floor tiles, wall designs, vitrified slabs and marble collections to start receiving customer orders.
              </p>
              <button
                type="button"
                className="bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-6 py-3 rounded-md text-sm font-extrabold transition-all shadow-md active:scale-95 flex items-center gap-2 mx-auto cursor-pointer"
                onClick={() => navigate("/add-item")}
              >
                <FaPlus size={11} />
                <span>Add first tile design</span>
              </button>
            </div>
          )}

          {/* 4. TILE DESIGNS */}
          {myShopData?.items?.length > 0 && (
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-6 rounded-full bg-[#B8862B] block"></span>
                  <h3 className="text-lg font-extrabold text-[#1A1B1F] tracking-tight">
                    Live showroom collection
                  </h3>
                </div>
                <span className="bg-[#1A1B1F] text-[#D4A840] text-xs font-bold px-3 py-1 rounded-md">
                  {myShopData.items.length} designs active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
                {myShopData.items.map((item, index) => (
                  <OwnerItemCard data={item} key={item._id || index} />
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