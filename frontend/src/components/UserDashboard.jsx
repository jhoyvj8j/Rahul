import React, { useEffect, useRef, useState } from 'react'
import Nav from './NaV.JSX'
import { categories } from '../category'
import CategoryCard from './CategoryCard'
import { FaChevronLeft, FaChevronRight, FaFire, FaStore, FaUtensils } from "react-icons/fa6";
import { useSelector } from 'react-redux';
import FoodCard from './FoodCard';
import { useNavigate } from 'react-router-dom';

function UserDashboard() {
  const { currentCity, shopInMyCity, itemsInMyCity, searchItems } = useSelector(state => state.user)
  const cateScrollRef = useRef()
  const shopScrollRef = useRef()
  const navigate = useNavigate()
  
  const [showLeftCateButton, setShowLeftCateButton] = useState(false)
  const [showRightCateButton, setShowRightCateButton] = useState(false)
  const [showLeftShopButton, setShowLeftShopButton] = useState(false)
  const [showRightShopButton, setShowRightShopButton] = useState(false)
  const [updatedItemsList, setUpdatedItemsList] = useState([])
  const [activeCategory, setActiveCategory] = useState("All")

  const handleFilterByCategory = (category) => {
    setActiveCategory(category)
    if (category === "All") {
      setUpdatedItemsList(itemsInMyCity)
    } else {
      const filteredList = itemsInMyCity?.filter(i => i.category === category)
      setUpdatedItemsList(filteredList)
    }
  }

  useEffect(() => {
    setUpdatedItemsList(itemsInMyCity)
  }, [itemsInMyCity])

  const updateButton = (ref, setLeftButton, setRightButton) => {
    const element = ref.current
    if (element) {
      setLeftButton(element.scrollLeft > 0)
      setRightButton(element.scrollLeft + element.clientWidth < element.scrollWidth - 8)
    }
  }

  const scrollHandler = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left: direction === "left" ? -280 : 280,
        behavior: "smooth"
      })
    }
  }

  useEffect(() => {
    const cateEl = cateScrollRef.current
    const shopEl = shopScrollRef.current

    if (cateEl && shopEl) {
      setTimeout(() => {
        updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton)
        updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton)
      }, 300)

      const handleCateScroll = () => updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton)
      const handleShopScroll = () => updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton)

      cateEl.addEventListener('scroll', handleCateScroll)
      shopEl.addEventListener('scroll', handleShopScroll)

      return () => {
        cateEl.removeEventListener('scroll', handleCateScroll)
        shopEl.removeEventListener('scroll', handleShopScroll)
      }
    }
  }, [categories, shopInMyCity])

  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-[#fcfcfd] text-slate-800 pb-20 overflow-x-hidden selection:bg-amber-400/30">
      <Nav />

      {/* HERO BANNER SECTION */}
      <div className="w-full max-w-6xl px-4 md:px-6 mt-6">
        <div className="w-full relative rounded-3xl overflow-hidden bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 p-8 md:p-12 shadow-xl shadow-amber-500/10 flex flex-col justify-center min-h-[180px] md:min-h-[220px]">
          <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 pointer-events-none">
            <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-white">
              <path d="M0,50 Q25,0 50,50 T100,50 L100,100 L0,100 Z" />
            </svg>
          </div>
          
          <div className="relative z-10 flex flex-col gap-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-[11px] font-black uppercase tracking-wider w-fit border border-white/10">
              <FaFire className="text-white animate-bounce" size={12} />
              <span>Free Delivery on First Orders</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white drop-shadow-sm">
              Discover the Best Flavors in {currentCity || "Your City"}
            </h1>
            <p className="text-white/80 text-xs md:text-sm font-medium max-w-md">
              Fresh meals from local master kitchens delivered hot to your doorstep in minutes.
            </p>
          </div>
        </div>
      </div>

      {/* 1. DYNAMIC SEARCH RESULTS */}
      {searchItems && searchItems.length > 0 && (
        <div className="w-full max-w-6xl flex flex-col gap-6 items-start p-6 bg-white border border-slate-200/50 shadow-md shadow-slate-100/50 rounded-3xl mt-6 mx-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-6 rounded-full bg-amber-400 block animate-pulse"></span>
            <h1 className="text-slate-900 text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
              Search Results <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 rounded-lg border border-amber-200/50">{searchItems.length} found</span>
            </h1>
          </div>
          <div className="w-full h-auto flex flex-wrap gap-6 justify-center md:justify-start">
            {searchItems.map((item) => (
              <FoodCard data={item} key={item._id} />
            ))}
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="w-full max-w-6xl flex flex-col gap-8 px-4 md:px-6 mt-8">
        
        {/* 2. CATEGORIES ROW */}
      

        {/* 3. BEST SHOPS IN CITY */}
        <div className="w-full flex flex-col gap-5 items-start bg-white p-6 rounded-3xl border border-slate-200/40 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-amber-400 block"></span>
            <h2 className="text-slate-950 text-lg md:text-xl font-black tracking-tight flex items-center gap-2">
              Best Shops in <span className="text-amber-500 font-extrabold">{currentCity || "Your City"}</span>
              <FaStore className="text-amber-400" size={16} />
            </h2>
          </div>
          
          <div className="w-full relative group">
            {showLeftShopButton && (
              <button 
                className="absolute -left-3 top-1/2 -translate-y-1/2 bg-white text-slate-800 hover:text-amber-500 p-3 rounded-full shadow-lg border border-slate-100 transition-all z-20 hover:scale-110 active:scale-95" 
                onClick={() => scrollHandler(shopScrollRef, "left")}
              >
                <FaChevronLeft size={13} className="stroke-[3.5]" />
              </button>
            )}

            <div 
              className="w-full flex overflow-x-auto gap-6 pb-3 scrollbar-none scroll-smooth" 
              ref={shopScrollRef}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {shopInMyCity && shopInMyCity.length > 0 ? (
                shopInMyCity.map((shop, index) => (
                  <div key={index} className="transition-transform duration-300 hover:scale-[1.03]">
                    <CategoryCard 
                      name={shop.name} 
                      image={shop.image || "/placeholder.jpg"} 
                      onClick={() => navigate(`/shop/${shop._id}`)}
                    />
                  </div>
                ))
              ) : (
                <div className="py-8 px-4 flex flex-col items-center justify-center w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                  <FaStore size={28} className="text-slate-300 mb-2" />
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">No registered stores found</p>
                  <p className="text-[11px] text-slate-400 mt-1">We are launching soon in your location!</p>
                </div>
              )}
            </div>

            {showRightShopButton && (
              <button 
                className="absolute -right-3 top-1/2 -translate-y-1/2 bg-white text-slate-800 hover:text-amber-500 p-3 rounded-full shadow-lg border border-slate-100 transition-all z-20 hover:scale-110 active:scale-95" 
                onClick={() => scrollHandler(shopScrollRef, "right")}
              >
                <FaChevronRight size={13} className="stroke-[3.5]" />
              </button>
            )}
          </div>
        </div>

        {/* 4. SUGGESTED FOOD ITEMS SECTION */}
        <div className="w-full flex flex-col gap-6 items-start">
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-5 rounded-full bg-amber-400 block"></span>
            <h2 className="text-slate-950 text-lg md:text-xl font-black tracking-tight flex items-center gap-2">
              Suggested Food Items
              <FaUtensils className="text-slate-400" size={15} />
            </h2>
          </div>

          <div className="w-full h-auto flex flex-wrap gap-6 justify-center md:justify-start">
            {updatedItemsList && updatedItemsList.length > 0 ? (
              updatedItemsList.map((item, index) => (
                <div key={index} className="transition-all duration-300 transform hover:translate-y-[-4px] hover:shadow-lg rounded-2xl">
                  <FoodCard data={item} />
                </div>
              ))
            ) : (
              <div className="w-full bg-white border border-slate-200/50 text-center py-16 rounded-3xl text-slate-400 text-sm font-semibold flex flex-col items-center justify-center gap-3 shadow-sm">
                <FaUtensils className="text-slate-300" size={32} />
                <div className="space-y-1">
                  <p className="font-black text-slate-700">No Items Available</p>
                  <p className="text-xs text-slate-400">Try changing your selected category filter above.</p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default UserDashboard