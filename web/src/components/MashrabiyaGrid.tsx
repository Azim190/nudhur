import React from 'react';

export const MashrabiyaGrid: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.03] z-0 pointer-events-none select-none">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <pattern id="mashrabiya" width="60" height="60" patternUnits="userSpaceOnUse">
            {/* Traditional geometric Islamic star/latticework lines */}
            <path
              d="M 30,0 L 45,15 L 60,30 L 45,45 L 30,60 L 15,45 L 0,30 L 15,15 Z"
              fill="none"
              stroke="#0B3D4E"
              strokeWidth="1"
            />
            <path
              d="M 30,10 L 40,20 L 50,30 L 40,40 L 30,50 L 20,40 L 10,30 L 20,20 Z"
              fill="none"
              stroke="#C8963E"
              strokeWidth="0.5"
            />
            <circle cx="30" cy="30" r="4" fill="none" stroke="#0B3D4E" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mashrabiya)" />
      </svg>
    </div>
  );
};
export default MashrabiyaGrid;
