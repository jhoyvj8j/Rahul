import React, { useEffect, useRef, useState } from 'react';
import Nav from './Nav';
import logoImg from '../assets/soni-logo.png';
import { categories } from '../category';
import CategoryCard from './CategoryCard';
import {
  FaChevronLeft,
  FaChevronRight,
  FaFire,
  FaStore,
  FaLayerGroup,
  FaBath,
  FaKitchenSet,
  FaCar,
  FaGem,
  FaCube,
  FaBorderAll,
  FaLocationDot,
  FaHouse,
  FaArrowUp,
  FaTruckFast
} from "react-icons/fa6";
import { FaThLarge, FaGripHorizontal, FaMountain, FaHandshake } from "react-icons/fa";
import { useSelector } from 'react-redux';
import FoodCard from './FoodCard';
import { useNavigate } from 'react-router-dom';

/*
  Soni Tiles palette
  Gold        #B8862B
  Soft gold   #D4A840
  Charcoal    #1A1B1F
  Marble      #FAF8F4
  Cream       #EFE7DA
  Light gold  #E8D9B5
*/

const CATEGORY_ICONS = {
  all: FaBorderAll,
  floor: FaGripHorizontal,
  bathroom: FaBath,
  kitchen: FaKitchenSet,
  parking: FaCar,
  vitrified: FaCube,
  ceramic: FaThLarge,
  porcelamic: FaGem,
  porcelain: FaGem,
  marble: FaGem,
  granite: FaMountain,
  tiles: FaLayerGroup,
};

function getCategoryIcon(label) {
  if (!label) return FaLayerGroup;
  const key = String(label).trim().toLowerCase();
  if (CATEGORY_ICONS[key]) return CATEGORY_ICONS[key];
  const matchedKey = Object.keys(CATEGORY_ICONS).find((k) => key.includes(k));
  return matchedKey ? CATEGORY_ICONS[matchedKey] : FaLayerGroup;
}

// Trust badges from the Soni Tiles logo (flip cards)
const TRUST_CARDS = [
  {
    icon: FaGem,
    title: "Premium Quality",
    back: "Durable floor, wall and designer tiles for every room of your home."
  },
  {
    icon: FaHandshake,
    title: "Trusted Dealer",
    back: "Verified local showrooms, so you always buy from a dealer you can reach."
  },
  {
    icon: FaHouse,
    title: "Stylish Spaces",
    back: "Designs picked for living rooms, kitchens, bathrooms and outdoor areas."
  }
];

// Footer: short promise points (text only, no backend data needed)
const FOOTER_POINTS = [
  { icon: FaGem, text: "Premium floor, wall and designer tiles" },
  { icon: FaHandshake, text: "Verified local showroom partners" },
  { icon: FaTruckFast, text: "Safe delivery straight to your site" }
];

// Footer address: apni dukaan ka poora address quotes ke andar likhein.
// Jab tak ye khali hai, footer mein address nahi dikhega.
const SHOP_ADDRESS = "";

function UserDashboard() {
  const { currentCity, shopInMyCity, itemsInMyCity, searchItems } = useSelector(state => state.user);
  const cateScrollRef = useRef(null);
  const shopScrollRef = useRef(null);
  const collectionRef = useRef(null);
  const showroomsRef = useRef(null);
  const navigate = useNavigate();

  const cityName = currentCity || "Madhyamgram";

  const [showLeftCateButton, setShowLeftCateButton] = useState(false);
  const [showRightCateButton, setShowRightCateButton] = useState(false);
  const [showLeftShopButton, setShowLeftShopButton] = useState(false);
  const [showRightShopButton, setShowRightShopButton] = useState(false);
  const [updatedItemsList, setUpdatedItemsList] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  // UI only state: hero slider and trust flip cards
  const [slideIndex, setSlideIndex] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [flippedTrust, setFlippedTrust] = useState({});

  const handleFilterByCategory = (category) => {
    setActiveCategory(category);
    if (category === "All") {
      setUpdatedItemsList(itemsInMyCity || []);
    } else {
      const target = String(category).trim().toLowerCase();
      const filteredList = (itemsInMyCity || []).filter(
        (i) => String(i?.category || "").trim().toLowerCase() === target
      );
      setUpdatedItemsList(filteredList);
    }
  };

  useEffect(() => {
    if (activeCategory === "All") {
      setUpdatedItemsList(itemsInMyCity || []);
    } else {
      const target = String(activeCategory).trim().toLowerCase();
      const filteredList = (itemsInMyCity || []).filter(
        (i) => String(i?.category || "").trim().toLowerCase() === target
      );
      setUpdatedItemsList(filteredList);
    }
  }, [itemsInMyCity, activeCategory]);

  const updateButton = (ref, setLeftButton, setRightButton) => {
    const element = ref.current;
    if (element) {
      setLeftButton(element.scrollLeft > 0);
      setRightButton(element.scrollLeft + element.clientWidth < element.scrollWidth - 8);
    }
  };

  const scrollHandler = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left: direction === "left" ? -280 : 280,
        behavior: "smooth"
      });
    }
  };

  useEffect(() => {
    const cateEl = cateScrollRef.current;
    const shopEl = shopScrollRef.current;

    const timer = setTimeout(() => {
      if (cateEl) updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
      if (shopEl) updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);
    }, 300);

    const handleCateScroll = () => updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
    const handleShopScroll = () => updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);

    if (cateEl) cateEl.addEventListener('scroll', handleCateScroll);
    if (shopEl) shopEl.addEventListener('scroll', handleShopScroll);

    return () => {
      clearTimeout(timer);
      if (cateEl) cateEl.removeEventListener('scroll', handleCateScroll);
      if (shopEl) shopEl.removeEventListener('scroll', handleShopScroll);
    };
  }, [categories, shopInMyCity]);

  // Hero slides (text only, no backend data needed)
  const slides = [
    {
      badge: "Soni Tiles • Premium Tiles, Premium Living",
      title: `Premium Tiles & Marble in ${cityName}`,
      text: "Explore durable floor, wall, vitrified and designer tiles from trusted local showrooms."
    },
    {
      badge: "Direct Site Delivery",
      title: "Delivered safely to your project site",
      text: "Order from a showroom near you and track every step from packing to delivery."
    },
    {
      badge: "Trusted Local Showrooms",
      title: `Verified tile dealers in ${cityName}`,
      text: "Compare designs, check sizes and buy from showrooms you can actually visit."
    }
  ];

  // Auto-slide with cleanup
  useEffect(() => {
    if (sliderPaused) return undefined;
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(interval);
  }, [sliderPaused]);

  const goToSlide = (dir) => {
    setSlideIndex((prev) => (prev + dir + slides.length) % slides.length);
  };

  const scrollToCollection = () => {
    if (collectionRef.current) {
      collectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToShowrooms = () => {
    if (showroomsRef.current) {
      showroomsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleTrust = (idx) => setFlippedTrust((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const setTrust = (idx, value) => setFlippedTrust((prev) => ({ ...prev, [idx]: value }));

  const AllIcon = getCategoryIcon("all");

  // Footer: first few categories as quick links (safe for string or object categories)
  const footerCategories = Array.isArray(categories)
    ? categories
        .slice(0, 6)
        .map((cat) => (typeof cat === 'string' ? cat : cat?.category || cat?.name))
        .filter(Boolean)
    : [];

  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-[#FAF8F4] text-[#1A1B1F] overflow-x-hidden selection:bg-[#D4A840]/30">
      <Nav />

      {/* 1. CATEGORY STRIP (Flipkart style, right under the navbar) */}
      {categories && categories.length > 0 && (
        <div className="w-full bg-white border-b border-[#E8D9B5] shadow-sm">
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-3 relative">
            {showLeftCateButton && (
              <button
                type="button"
                aria-label="Scroll categories left"
                className="absolute left-1 top-1/2 -translate-y-1/2 bg-white text-[#1A1B1F] hover:text-[#B8862B] p-2 rounded-full shadow-md border border-[#E8D9B5] transition-all z-20 hover:scale-110 active:scale-95"
                onClick={() => scrollHandler(cateScrollRef, "left")}
              >
                <FaChevronLeft size={12} />
              </button>
            )}

            <div
              ref={cateScrollRef}
              className="w-full flex items-stretch overflow-x-auto gap-2 md:gap-4 scrollbar-none scroll-smooth"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {/* All designs */}
              <button
                type="button"
                onClick={() => handleFilterByCategory("All")}
                className="group flex-shrink-0 min-w-[84px] flex flex-col items-center gap-1.5 px-2 py-2 cursor-pointer"
              >
                <span
                  className={`relative flex items-center justify-center w-14 h-14 rounded-full border-2 transition-all duration-200 ${
                    activeCategory === "All"
                      ? "bg-[#1A1B1F] text-[#D4A840] border-[#B8862B] shadow-lg"
                      : "bg-[#EFE7DA] text-[#B8862B] border-transparent group-hover:border-[#D4A840] group-hover:-translate-y-0.5"
                  }`}
                >
                  <AllIcon size={22} />
                </span>
                <span
                  className={`text-xs text-center leading-tight pb-1 border-b-2 transition-colors ${
                    activeCategory === "All"
                      ? "font-extrabold text-[#1A1B1F] border-[#B8862B]"
                      : "font-semibold text-slate-600 border-transparent group-hover:text-[#B8862B]"
                  }`}
                >
                  All Designs
                </span>
              </button>

              {/* Dynamic categories */}
              {categories.map((cat, idx) => {
                const catName = typeof cat === 'string' ? cat : cat.category || cat.name;
                const IconComponent = getCategoryIcon(catName);
                const isActive = activeCategory === catName;

                return (
                  <button
                    type="button"
                    key={cat._id || idx}
                    onClick={() => handleFilterByCategory(catName)}
                    className="group flex-shrink-0 min-w-[84px] flex flex-col items-center gap-1.5 px-2 py-2 cursor-pointer"
                  >
                    <span
                      className={`relative flex items-center justify-center w-14 h-14 rounded-full border-2 transition-all duration-200 ${
                        isActive
                          ? "bg-[#1A1B1F] text-[#D4A840] border-[#B8862B] shadow-lg"
                          : "bg-[#EFE7DA] text-[#B8862B] border-transparent group-hover:border-[#D4A840] group-hover:-translate-y-0.5"
                      }`}
                    >
                      <IconComponent size={22} />
                    </span>
                    <span
                      className={`text-xs text-center leading-tight pb-1 border-b-2 transition-colors ${
                        isActive
                          ? "font-extrabold text-[#1A1B1F] border-[#B8862B]"
                          : "font-semibold text-slate-600 border-transparent group-hover:text-[#B8862B]"
                      }`}
                    >
                      {catName}
                    </span>
                  </button>
                );
              })}
            </div>

            {showRightCateButton && (
              <button
                type="button"
                aria-label="Scroll categories right"
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-white text-[#1A1B1F] hover:text-[#B8862B] p-2 rounded-full shadow-md border border-[#E8D9B5] transition-all z-20 hover:scale-110 active:scale-95"
                onClick={() => scrollHandler(cateScrollRef, "right")}
              >
                <FaChevronRight size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. HERO BANNER SLIDER */}
      <div className="w-full max-w-6xl px-4 md:px-6 mt-5">
        <div
          className="relative w-full rounded-xl overflow-hidden shadow-lg border border-[#B8862B]/40"
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
        >
          <div
            className="flex"
            style={{
              transform: `translateX(-${slideIndex * 100}%)`,
              transition: 'transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1)'
            }}
          >
            {slides.map((slide, idx) => (
              <div
                key={idx}
                className="w-full flex-shrink-0 relative bg-gradient-to-r from-[#1A1B1F] via-[#26272C] to-[#B8862B] p-8 md:p-12 min-h-[200px] md:min-h-[250px] flex flex-col justify-center"
              >
                {/* Tile grid decoration */}
                <div className="absolute top-0 right-0 w-1/3 h-full opacity-15 pointer-events-none">
                  <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-[#D4A840]">
                    <rect x="10" y="10" width="35" height="35" rx="3" />
                    <rect x="55" y="10" width="35" height="35" rx="3" />
                    <rect x="10" y="55" width="35" height="35" rx="3" />
                    <rect x="55" y="55" width="35" height="35" rx="3" />
                  </svg>
                </div>

                <div className="relative z-10 flex flex-col gap-3 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D4A840]/20 rounded-full text-[#E8D9B5] text-xs font-bold w-fit border border-[#D4A840]/40">
                    <FaFire className="text-[#D4A840]" size={12} />
                    <span>{slide.badge}</span>
                  </div>
                  <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
                    {slide.title}
                  </h1>
                  <p className="text-[#E8D9B5] text-sm max-w-md leading-relaxed">
                    {slide.text}
                  </p>
                  <button
                    type="button"
                    onClick={scrollToCollection}
                    className="mt-1 w-fit bg-gradient-to-r from-[#B8862B] to-[#D4A840] hover:from-[#D4A840] hover:to-[#B8862B] text-[#1A1B1F] px-6 py-2.5 rounded-md text-sm font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    Browse tiles
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Slider arrows */}
          <button
            type="button"
            aria-label="Previous banner"
            onClick={() => goToSlide(-1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1A1B1F] p-2.5 rounded-full shadow-md z-20 transition-all active:scale-95 cursor-pointer"
          >
            <FaChevronLeft size={13} />
          </button>
          <button
            type="button"
            aria-label="Next banner"
            onClick={() => goToSlide(1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1A1B1F] p-2.5 rounded-full shadow-md z-20 transition-all active:scale-95 cursor-pointer"
          >
            <FaChevronRight size={13} />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
            {slides.map((_, idx) => (
              <button
                type="button"
                key={idx}
                aria-label={`Go to banner ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  slideIndex === idx ? "w-6 bg-[#D4A840]" : "w-2 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. TRUST FLIP CARDS */}
      <div className="w-full max-w-6xl px-4 md:px-6 mt-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          {TRUST_CARDS.map((card, idx) => {
            const TrustIcon = card.icon;
            const isFlipped = !!flippedTrust[idx];
            return (
              <div
                key={card.title}
                className="h-24 cursor-pointer"
                style={{ perspective: '900px' }}
                onMouseEnter={() => setTrust(idx, true)}
                onMouseLeave={() => setTrust(idx, false)}
                onClick={() => toggleTrust(idx)}
              >
                <div
                  className="relative w-full h-full"
                  style={{
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1)',
                    transform: isFlipped ? 'rotateX(180deg)' : 'rotateX(0deg)'
                  }}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 flex items-center gap-3 bg-white border border-[#E8D9B5] rounded-lg px-4 shadow-sm"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <span className="w-12 h-12 rounded-full bg-[#1A1B1F] text-[#D4A840] flex items-center justify-center flex-shrink-0">
                      <TrustIcon size={20} />
                    </span>
                    <p className="text-base font-extrabold text-[#1A1B1F]">{card.title}</p>
                  </div>

                  {/* Back */}
                  <div
                    className="absolute inset-0 flex items-center bg-[#1A1B1F] border border-[#B8862B] rounded-lg px-4 shadow-md"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateX(180deg)'
                    }}
                  >
                    <p className="text-xs text-[#E8D9B5] leading-relaxed">{card.back}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. DYNAMIC SEARCH RESULTS */}
      {searchItems && searchItems.length > 0 && (
        <div className="w-full max-w-6xl px-4 md:px-6 mt-6">
          <div className="w-full flex flex-col gap-5 items-start p-5 md:p-6 bg-white border border-[#E8D9B5] shadow-sm rounded-lg">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-6 rounded-full bg-[#B8862B] block"></span>
              <h2 className="text-[#1A1B1F] text-xl md:text-2xl font-extrabold tracking-tight flex flex-wrap items-center gap-2">
                Search Results
                <span className="text-xs px-2.5 py-0.5 bg-[#FBF3DF] text-[#8A6420] rounded-md border border-[#E8D9B5] font-bold">
                  {searchItems.length} designs found
                </span>
              </h2>
            </div>
            <div className="w-full h-auto flex flex-wrap gap-6 justify-center md:justify-start">
              {searchItems.map((item) => (
                <FoodCard data={item} key={item._id} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="w-full max-w-6xl flex flex-col gap-6 px-4 md:px-6 mt-6 pb-12">

        {/* 5. TOP SHOWROOMS */}
        <div
          ref={showroomsRef}
          className="w-full relative overflow-hidden flex flex-col gap-5 items-start bg-white p-5 md:p-6 rounded-lg border border-[#E8D9B5] shadow-sm scroll-mt-4"
        >
          {/* Gold accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#1A1B1F]" />

          <div className="flex flex-wrap items-center justify-between gap-3 w-full pt-1">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-[#1A1B1F] text-[#D4A840] flex items-center justify-center shadow-md">
                <FaStore size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-[#B8862B] flex items-center gap-1">
                  <FaLocationDot size={10} /> Verified local partners
                </span>
                <h2 className="text-[#1A1B1F] text-lg md:text-xl font-extrabold tracking-tight flex flex-wrap items-center gap-1.5 leading-snug">
                  <span>Top Tile Showrooms in</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#B8862B] to-[#D4A840] text-[#1A1B1F] font-extrabold">
                    {cityName}
                  </span>
                </h2>
              </div>
            </div>

            <span className="text-xs font-bold text-[#1A1B1F] bg-[#EFE7DA] px-3 py-1.5 rounded-md border border-[#E8D9B5]">
              {shopInMyCity?.length || 0} {shopInMyCity?.length === 1 ? "Showroom" : "Showrooms"}
            </span>
          </div>

          <div className="w-full relative group">
            {showLeftShopButton && (
              <button
                type="button"
                aria-label="Scroll showrooms left"
                className="absolute -left-3 top-1/2 -translate-y-1/2 bg-[#1A1B1F] text-[#D4A840] hover:bg-[#D4A840] hover:text-[#1A1B1F] p-3 rounded-full shadow-xl border border-[#B8862B]/50 transition-all duration-200 z-20 hover:scale-110 active:scale-95"
                onClick={() => scrollHandler(shopScrollRef, "left")}
              >
                <FaChevronLeft size={13} />
              </button>
            )}

            <div
              className="w-full flex overflow-x-auto gap-5 py-2 px-1 scrollbar-none scroll-smooth"
              ref={shopScrollRef}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {shopInMyCity && shopInMyCity.length > 0 ? (
                shopInMyCity.map((shop, index) => (
                  <div
                    key={shop._id || index}
                    className="group/card relative flex-shrink-0 rounded-lg p-1.5 bg-white border border-[#E8D9B5] hover:border-[#B8862B] hover:shadow-xl hover:shadow-[#B8862B]/15 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                  >
                    <CategoryCard
                      name={shop.name}
                      image={shop.image || "/placeholder.jpg"}
                      onClick={() => navigate(`/shop/${shop._id}`)}
                    />
                  </div>
                ))
              ) : (
                <div className="py-10 px-6 flex flex-col items-center justify-center w-full bg-[#FAF8F4] rounded-lg border border-dashed border-[#D4A840] text-center">
                  <div className="w-12 h-12 rounded-full bg-[#EFE7DA] text-[#B8862B] flex items-center justify-center mb-2.5">
                    <FaStore size={22} />
                  </div>
                  <p className="text-sm font-extrabold text-[#1A1B1F]">
                    No showrooms listed in {cityName} yet
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Soni Tiles partner showrooms in {cityName} are being onboarded soon.
                  </p>
                </div>
              )}
            </div>

            {showRightShopButton && (
              <button
                type="button"
                aria-label="Scroll showrooms right"
                className="absolute -right-3 top-1/2 -translate-y-1/2 bg-[#1A1B1F] text-[#D4A840] hover:bg-[#D4A840] hover:text-[#1A1B1F] p-3 rounded-full shadow-xl border border-[#B8862B]/50 transition-all duration-200 z-20 hover:scale-110 active:scale-95"
                onClick={() => scrollHandler(shopScrollRef, "right")}
              >
                <FaChevronRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* 6. FEATURED TILE COLLECTION */}
        <div ref={collectionRef} className="w-full flex flex-col gap-5 items-start scroll-mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 w-full px-1">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-6 rounded-full bg-[#B8862B] block"></span>
              <h2 className="text-[#1A1B1F] text-lg md:text-xl font-extrabold tracking-tight flex items-center gap-2">
                {activeCategory === "All" ? "Featured Tile Collection" : `${activeCategory} Collection`}
                <FaThLarge className="text-[#B8862B]" size={15} />
              </h2>
            </div>
            {updatedItemsList?.length > 0 && (
              <span className="text-xs font-semibold text-slate-500 bg-white border border-[#E8D9B5] px-2.5 py-1 rounded-md">
                Showing {updatedItemsList.length} {updatedItemsList.length === 1 ? 'design' : 'designs'}
              </span>
            )}
          </div>

          <div className="w-full h-auto flex flex-wrap gap-6 justify-center md:justify-start">
            {updatedItemsList && updatedItemsList.length > 0 ? (
              updatedItemsList.map((item, index) => (
                <div
                  key={item._id || index}
                  className="transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg hover:shadow-[#B8862B]/20 rounded-lg"
                >
                  <FoodCard data={item} />
                </div>
              ))
            ) : (
              <div className="w-full bg-white border border-[#E8D9B5] text-center py-16 rounded-lg text-slate-400 text-sm font-semibold flex flex-col items-center justify-center gap-3 shadow-sm">
                <FaThLarge className="text-[#D4A840]" size={32} />
                <div className="space-y-1">
                  <p className="font-extrabold text-[#1A1B1F]">No tiles available</p>
                  <p className="text-xs text-slate-500">Try selecting a different tile category above.</p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 7. FOOTER (same charcoal + gold look as the hero banner) */}
      <footer className="w-full relative overflow-hidden bg-gradient-to-br from-[#1A1B1F] via-[#26272C] to-[#1A1B1F] text-[#E8D9B5]">
        {/* Gold accent line on top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1A1B1F] via-[#D4A840] to-[#B8862B]" />

        {/* Tile grid decoration */}
        <div className="absolute bottom-0 right-0 w-1/3 max-w-xs h-full opacity-10 pointer-events-none">
          <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-[#D4A840]">
            <rect x="10" y="10" width="35" height="35" rx="3" />
            <rect x="55" y="10" width="35" height="35" rx="3" />
            <rect x="10" y="55" width="35" height="35" rx="3" />
            <rect x="55" y="55" width="35" height="35" rx="3" />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 md:px-6 pt-10 pb-6">

          {/* Call to action strip */}
          <div className="w-full rounded-xl bg-gradient-to-r from-[#B8862B] to-[#D4A840] p-5 md:p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
            <div>
              <p className="text-[#1A1B1F] text-lg md:text-xl font-extrabold tracking-tight">
                Planning a new floor, kitchen or bathroom?
              </p>
              <p className="text-[#1A1B1F]/80 text-sm font-semibold mt-0.5">
                Find the right tiles from trusted showrooms in {cityName}.
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToCollection}
              className="bg-[#1A1B1F] hover:bg-black text-[#D4A840] px-6 py-2.5 rounded-md text-sm font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Browse tiles
            </button>
          </div>

          {/* Footer columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">

            {/* Brand */}
            <div className="flex flex-col gap-3 min-w-0">
              {/* Light background, taaki logo ka kaala text saaf dikhe */}
              <div className="w-full max-w-[260px] rounded-xl bg-[#FAF8F4] border-2 border-[#B8862B] p-3 shadow-md">
                <img
                  src={logoImg}
                  alt="Soni Tiles - Premium Tiles, Premium Living"
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-sm text-[#E8D9B5]/80 leading-relaxed">
                Floor, wall and designer tiles from trusted local showrooms.
              </p>
              {SHOP_ADDRESS && (
                <address className="not-italic flex items-start gap-2 text-sm text-[#E8D9B5] leading-relaxed">
                  <FaLocationDot size={14} className="mt-1 shrink-0 text-[#D4A840]" />
                  <span className="min-w-0 break-words whitespace-pre-line">{SHOP_ADDRESS}</span>
                </address>
              )}
              <p className="text-xs font-semibold text-[#D4A840] flex items-center gap-1.5">
                <FaLocationDot size={11} /> Serving {cityName}
              </p>
            </div>

            {/* Quick links */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#D4A840] block"></span>
                Quick Links
              </h3>
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={scrollToCollection}
                    className="inline-flex items-center gap-1.5 text-[#E8D9B5]/80 hover:text-[#D4A840] transition-colors cursor-pointer"
                  >
                    <FaChevronRight size={9} /> Tile Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={scrollToShowrooms}
                    className="inline-flex items-center gap-1.5 text-[#E8D9B5]/80 hover:text-[#D4A840] transition-colors cursor-pointer"
                  >
                    <FaChevronRight size={9} /> Top Showrooms
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={scrollToTop}
                    className="inline-flex items-center gap-1.5 text-[#E8D9B5]/80 hover:text-[#D4A840] transition-colors cursor-pointer"
                  >
                    <FaChevronRight size={9} /> Back to Top
                  </button>
                </li>
              </ul>
            </div>

            {/* Popular categories */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#D4A840] block"></span>
                Popular Categories
              </h3>
              {footerCategories.length > 0 ? (
                <ul className="flex flex-col gap-2 text-sm">
                  {footerCategories.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => {
                          handleFilterByCategory(name);
                          scrollToCollection();
                        }}
                        className="inline-flex items-center gap-1.5 text-[#E8D9B5]/80 hover:text-[#D4A840] transition-colors cursor-pointer"
                      >
                        <FaChevronRight size={9} /> {name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#E8D9B5]/70">New categories coming soon.</p>
              )}
            </div>

            {/* Why Soni Tiles */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#D4A840] block"></span>
                Why Soni Tiles
              </h3>
              <ul className="flex flex-col gap-3">
                {FOOTER_POINTS.map((point) => {
                  const PointIcon = point.icon;
                  return (
                    <li key={point.text} className="flex items-start gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#D4A840]/15 border border-[#D4A840]/40 text-[#D4A840] flex items-center justify-center flex-shrink-0">
                        <PointIcon size={13} />
                      </span>
                      <span className="text-sm text-[#E8D9B5]/80 leading-snug pt-1">{point.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-5 border-t border-[#B8862B]/30 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#E8D9B5]/70">
              © {currentYear} Soni Tiles. All rights reserved.
            </p>
            <button
              type="button"
              aria-label="Back to top"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1B1F] hover:bg-[#D4A840] text-[#D4A840] hover:text-[#1A1B1F] border border-[#B8862B]/60 text-xs font-extrabold transition-all active:scale-95 cursor-pointer"
            >
              <FaArrowUp size={11} /> Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default UserDashboard;