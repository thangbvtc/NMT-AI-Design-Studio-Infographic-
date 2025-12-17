import React from 'react';
import { BRAND_COLORS } from '../constants';

const Header: React.FC = () => {
  return (
    <header 
      className="w-full shadow-md z-50 sticky top-0"
      style={{ backgroundColor: BRAND_COLORS.WHITE }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex flex-col justify-center">
           <h1 
             className="text-lg md:text-xl font-bold tracking-tight uppercase leading-none mb-1"
             style={{ color: BRAND_COLORS.BLUE }}
           >
             NMT AI Design Studio
           </h1>
           <span className="text-xs md:text-sm font-medium text-gray-500 uppercase tracking-wider">
             BaoViet Infographic
           </span>
        </div>
        <div className="text-xs sm:text-sm font-medium text-gray-500">
          Internal Use Only
        </div>
      </div>
      <div className="h-1 w-full" style={{ background: `linear-gradient(to right, ${BRAND_COLORS.BLUE}, ${BRAND_COLORS.GOLD})` }}></div>
    </header>
  );
};

export default Header;