import React from 'react';

const images = [
  '/hero-bg.png',
  '/image.png',
  '/image1.png',
  '/image2.png',
  '/image3.png',
  '/image4.png'
];

const CollageBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-950">
      <div className="absolute inset-[-20%] w-[140%] h-[140%] -rotate-3 scale-105 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 opacity-40 mix-blend-luminosity">
        {/* Repeat images to ensure the grid is filled */}
        {[...images, ...images, ...images, ...images].map((src, i) => (
          <div 
            key={i} 
            className={`relative overflow-hidden rounded-xl border border-slate-800 shadow-2xl ${
              i % 5 === 0 ? 'row-span-2 col-span-2 h-full' : 
              i % 7 === 0 ? 'col-span-2 h-64' : 'h-48 md:h-64'
            }`}
          >
            <img src={src} className="w-full h-full object-cover filter brightness-75 contrast-125" alt="Background collage" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default CollageBackground;
