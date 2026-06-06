import React from 'react';
import BottomNavigation from '@/components/BottomNavigation';

const MobileLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-amber-50 pb-20">
      {/* Main Content */}
      <div className="min-h-screen">
        {children}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default MobileLayout;
