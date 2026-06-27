'use client';

import React, { useEffect, useRef, useState } from 'react';
import { EyebrowBadge } from '../ui/EyebrowBadge';

interface HeroProps {
  frameCount: number;
  folderPath: string;
}

export function Hero({ frameCount, folderPath }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(new Set());
  
  const tickingRef = useRef(false);
  const prevVisibleIdsRef = useRef<string>("");

  const annotations = [
    { id: "card-1", show: 0.10, hide: 0.30, title: "Precision", text: "Every pixel placed with intention." },
    { id: "card-2", show: 0.35, hide: 0.55, title: "Performance", text: "60 FPS rendering without compromise." },
    { id: "card-3", show: 0.60, hide: 0.80, title: "Design", text: "Glassmorphism meets next-gen motion." },
  ];

  // Preload Frames
  useEffect(() => {
    let loadedCount = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      const paddedIndex = String(i).padStart(4, "0");
      img.src = `${folderPath}/frame_${paddedIndex}.jpg`;
      img.onload = () => {
        loadedCount++;
        setLoadProgress(loadedCount / frameCount);
        if (loadedCount === frameCount) {
          setLoaded(true);
        }
      };
      imgs.push(img);
    }
    framesRef.current = imgs;
  }, [frameCount, folderPath]);

  // Initial draw and resize handler
  useEffect(() => {
    if (!loaded) return;
    
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      
      // Draw first frame immediately
      drawFrame(0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [loaded]);

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = framesRef.current[index];
    
    if (!canvas || !ctx || !img) return;

    const cw = canvas.width;
    const ch = canvas.height;
    
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;

    let drawW, drawH, drawX, drawY;

    if (window.innerWidth > 768) {
      if (canvasRatio > imgRatio) {
        drawW = cw; drawH = cw / imgRatio;
      } else {
        drawH = ch; drawW = ch * imgRatio;
      }
    } else {
      if (canvasRatio > imgRatio) {
        drawW = cw; drawH = cw / imgRatio;
      } else {
        drawH = ch; drawW = ch * imgRatio;
      }
      drawW *= 1.3;
      drawH *= 1.3;
    }

    drawX = (cw - drawW) / 2;
    drawY = (ch - drawH) / 2;
    
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  };

  // Highly optimized scroll handler
  useEffect(() => {
    if (!loaded) return;

    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        
        requestAnimationFrame(() => {
          const section = sectionRef.current;
          if (!section) {
            tickingRef.current = false;
            return;
          }

          const rect = section.getBoundingClientRect();
          const scrollableHeight = section.offsetHeight - window.innerHeight;
          // Calculate progress 0 to 1
          const progress = Math.min(1, Math.max(0, -rect.top / scrollableHeight));

          // 1. Draw Canvas Frame
          const frameIndex = Math.min(frameCount - 1, Math.floor(progress * frameCount));
          drawFrame(frameIndex);

          // 2. Update Hero Text Opacity (fades out in first 8%)
          if (heroTextRef.current) {
            const opacity = Math.max(0, 1 - progress / 0.08);
            heroTextRef.current.style.opacity = String(opacity);
          }

          // 3. Update Visible Cards
          const newVisible = new Set<string>();
          annotations.forEach(card => {
            if (progress >= card.show && progress <= card.hide) {
              newVisible.add(card.id);
            }
          });

          const newIds = Array.from(newVisible).sort().join(",");
          if (newIds !== prevVisibleIdsRef.current) {
            prevVisibleIdsRef.current = newIds;
            setVisibleCards(newVisible);
          }

          tickingRef.current = false;
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Trigger once initially
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loaded, frameCount]);

  return (
    <section ref={sectionRef} className="scroll-animation relative w-full bg-black h-[300vh] md:h-[350vh] lg:h-[400vh]">
      {!loaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 text-white flex-col gap-4">
          <div className="text-sm font-mono uppercase tracking-widest text-zinc-400">Loading Experience</div>
          <div className="w-48 md:w-64 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-white transition-all duration-300" style={{ width: `${loadProgress * 100}%` }} />
          </div>
        </div>
      )}

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 z-0" />
        
        {/* Overlay Darkening slightly for text readability */}
        <div className="absolute inset-0 bg-black/30 md:bg-black/20 z-10 pointer-events-none" />

        {/* Hero Content (Fades out early) */}
        <div 
          ref={heroTextRef}
          className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none transition-opacity duration-75 px-4"
        >
          <EyebrowBadge>Scroll Driven</EyebrowBadge>
          <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold leading-[1.05] tracking-tighter text-white uppercase text-center max-w-[22ch]">
            The Future Is Here
          </h1>
          <p className="mt-4 md:mt-6 text-base sm:text-lg md:text-xl text-zinc-300 max-w-[48ch] text-center font-light leading-relaxed">
            Experience next-generation 3D immersion driven by scroll. Scroll down to explore.
          </p>
        </div>

        {/* Annotation Cards */}
        <div className="absolute inset-0 z-30 pointer-events-none flex items-end justify-center pb-24 md:pb-0 md:items-center md:justify-end md:pr-12 lg:pr-24 px-4">
          {annotations.map((card) => {
            const isVisible = visibleCards.has(card.id);
            return (
              <div 
                key={card.id}
                className={`absolute w-full max-w-[90vw] md:max-w-sm card-surface p-5 md:p-7 transition-all duration-500 transform
                  ${isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0 pointer-events-none"}
                `}
              >
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold mb-3 md:mb-4 border border-indigo-500/20">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256" className="md:w-5 md:h-5">
                    <path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"></path>
                  </svg>
                </div>
                <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground mb-1 md:mb-2">{card.title}</h3>
                <p className="text-xs md:text-sm text-muted leading-relaxed">{card.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
