import React from 'react'

function CategoryCard({ name, image, onClick }) {
  return (
    <div 
      className="group flex flex-col items-center shrink-0 cursor-pointer select-none" 
      onClick={onClick}
    >
      {/* Outer Visual Container with soft-focused glow on hover */}
      <div className="w-[90px] h-[90px] md:w-[130px] md:h-[130px] rounded-full border border-slate-100 bg-slate-50 hover:bg-white overflow-hidden shadow-sm group-hover:shadow-md group-hover:border-amber-400/60 transition-all duration-300 relative flex items-center justify-center">
        
        {/* Category Image Component with high-quality zoom-in effect */}
        <img 
          src={image || "/placeholder.jpg"} 
          alt={name} 
          className="w-4/5 h-4/5 object-contain transform group-hover:scale-110 transition-transform duration-300 ease-out"
        />

        {/* Backdrop visual reflection shield */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>

      {/* Structured Minimal Label Text below the image (Modern Flipkart Blueprint) */}
      <span className="mt-2.5 text-center text-xs md:text-sm font-extrabold text-slate-700 group-hover:text-blue-600 transition-colors duration-200 tracking-tight max-w-[100px] md:max-w-[140px] line-clamp-1">
        {name}
      </span>
    </div>
  )
}

export default CategoryCard