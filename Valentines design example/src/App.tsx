import { Heart, ThumbsUp, Share2 } from 'lucide-react';
import exampleImage from 'figma:asset/c7a3b44d95ad435774a164c15375760a14e83604.png';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F06D6D] relative overflow-hidden">
      {/* Decorative Elements */}
      {/* Top left arrow */}
      <div className="absolute left-0 top-[100px] w-12 h-12">
        <svg viewBox="0 0 50 50" className="w-full h-full text-white opacity-80">
          <path d="M5 25 L45 25 M5 25 L15 15 M5 25 L15 35" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* Top right sunburst */}
      <div className="absolute right-0 top-[90px] w-16 h-16">
        <svg viewBox="0 0 100 100" className="w-full h-full text-white opacity-80">
          {[...Array(16)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="50"
              x2={50 + 40 * Math.cos((i * Math.PI) / 8)}
              y2={50 + 40 * Math.sin((i * Math.PI) / 8)}
              stroke="currentColor"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* Top center dots grid */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 grid grid-cols-8 gap-2">
        {[...Array(32)].map((_, i) => (
          <div key={i} className="w-2 h-2 bg-white rounded-full opacity-80" />
        ))}
      </div>

      {/* Left side crosses */}
      <div className="absolute left-16 top-[250px]">
        <svg width="30" height="30" viewBox="0 0 30 30" className="text-white opacity-70">
          <line x1="15" y1="5" x2="15" y2="25" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <line x1="5" y1="15" x2="25" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>

      <div className="absolute left-16 top-[330px]">
        <svg width="35" height="35" viewBox="0 0 30 30" className="text-white opacity-70">
          <line x1="15" y1="5" x2="15" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <line x1="5" y1="15" x2="25" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </div>

      {/* Right side stars */}
      <div className="absolute right-16 top-[240px]">
        <svg width="25" height="25" viewBox="0 0 24 24" className="text-white opacity-80">
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="absolute right-20 top-[310px]">
        <svg width="30" height="30" viewBox="0 0 24 24" className="text-white opacity-80">
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="absolute right-16 top-[370px]">
        <svg width="35" height="35" viewBox="0 0 24 24" className="text-white opacity-80">
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>
        </svg>
      </div>

      {/* Bottom right arrow */}
      <div className="absolute right-4 bottom-[80px] w-14 h-14">
        <svg viewBox="0 0 50 50" className="w-full h-full text-white opacity-80">
          <path d="M5 25 L45 25 M45 25 L35 15 M45 25 L35 35" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* Bottom left and right star accents */}
      <div className="absolute left-[180px] bottom-[120px]">
        <svg width="25" height="25" viewBox="0 0 24 24" className="text-white opacity-60">
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="absolute right-[250px] bottom-[110px]">
        <svg width="30" height="30" viewBox="0 0 24 24" className="text-white opacity-60">
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 px-8 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-white fill-white" />
            <span className="text-white text-2xl">Lovebird</span>
          </div>
          
          <div className="absolute left-1/2 -translate-x-1/2">
            <div className="w-12 h-12 rounded-full border-4 border-white"></div>
          </div>

          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-white" />
            <span className="text-white text-xl">#Valentine'sday</span>
          </div>
        </header>

        {/* Main Title Section */}
        <div className="text-center mb-8">
          <h1 className="text-white text-6xl tracking-wider mb-4">
            HAPPY VALENTINE'S DAY
          </h1>
          <p className="text-white text-2xl">
            Wednesday, 14<sup>th</sup> February
          </p>
        </div>

        {/* Image Section */}
        <div className="max-w-3xl mx-auto mb-6">
          <div className="relative overflow-hidden">
            <img 
              src={exampleImage} 
              alt="Valentine's couple"
              className="w-full h-auto mix-blend-multiply"
              style={{
                filter: 'sepia(100%) saturate(300%) hue-rotate(310deg) brightness(0.9)'
              }}
            />
          </div>
        </div>

        {/* Lorem Ipsum Text */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-white text-lg">
            Lorem ipsum dolor sit amet consectetuer adipiscing elit<br />
            sed diam nonummy nibh euismod tincidunt ut laore.
          </p>
        </div>

        {/* Bottom Action Buttons */}
        <div className="flex items-center justify-between max-w-5xl mx-auto px-8">
          <button className="flex flex-col items-center gap-2 text-white hover:opacity-80 transition-opacity">
            <ThumbsUp className="w-12 h-12" strokeWidth={1.5} />
            <span className="text-2xl">Like</span>
          </button>

          <button className="flex flex-col items-center gap-2 text-white hover:opacity-80 transition-opacity">
            <Share2 className="w-12 h-12" strokeWidth={1.5} />
            <span className="text-2xl">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}
