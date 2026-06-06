import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Package, ShoppingCart, FileText, DollarSign, Settings } from 'lucide-react';

const BottomNavigation = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Beranda', icon: Home },
    { path: '/produk', label: 'Produk', icon: Package },
    { path: '/jual', label: 'Jual', icon: ShoppingCart, isPrimary: true },
    { path: '/kasbon', label: 'Kasbon', icon: DollarSign },
    { path: '/laporan', label: 'Laporan', icon: FileText },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-[9990] safe-area-inset">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ path, label, icon: Icon, isPrimary }) => {
          const active = isActive(path);
          
          if (isPrimary) {
            return (
              <Link
                key={path}
                to={path}
                className="flex flex-col items-center justify-center -mt-8"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-amber-700 to-amber-900 rounded-full flex items-center justify-center shadow-lg">
                  <Icon size={28} className="text-white" strokeWidth={2.5} />
                </div>
                <span className="text-xs font-medium text-amber-800 mt-1">{label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                active ? 'text-amber-800' : 'text-gray-500'
              }`}
            >
              <Icon size={24} strokeWidth={active ? 2.5 : 2} />
              <span className={`text-xs mt-1 ${active ? 'font-semibold' : 'font-normal'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;
