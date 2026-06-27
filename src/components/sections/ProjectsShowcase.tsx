'use client';

import React, { useEffect, useRef, useState } from 'react';
import { EyebrowBadge } from '../ui/EyebrowBadge';

interface ProjectsShowcaseProps {
  frameCount: number;
  folderPath: string;
}

export function ProjectsShowcase({ frameCount, folderPath }: ProjectsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introTextRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(new Set());
  const [showCta, setShowCta] = useState(false);
  
  const tickingRef = useRef(false);
  const prevVisibleIdsRef = useRef<string>("");

  // Tighter project zones based on deep dive reference
  const projects = [
    { id: "project-1", show: 0.04, hide: 0.17, title: "Neural Link Integration", description: "Direct brain-to-machine interface prototypes." },
    { id: "project-2", show: 0.20, hide: 0.33, title: "Quantum Encryption", description: "Unbreakable data vaults powered by entanglement." },
    { id: "project-3", show: 0.36, hide: 0.49, title: "Exo-Suit OS", description: "Real-time kinematic stabilization systems." },
    { id: "project-4", show: 0.52, hide: 0.64, title: "Orbital Uplink", description: "Low-latency comms array for deep space." },
    { id: "project-5", show: 0.67, hide: 0.78, title: "Arc Reactor Core", description: "Clean, sustainable infinite energy grid." },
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

    if (canvasRatio > imgRatio) {
      drawW = cw; drawH = cw / imgRatio;
    } else {
      drawH = ch; drawW = ch * imgRatio;
    }

    // Always zoom slightly for tunnel effect impact
    drawW *= 1.3;
    drawH *= 1.3;

    drawX = (cw - drawW) / 2;
    drawY = (ch - drawH) / 2;
    
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  };

  // Scroll handler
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
          const progress = Math.min(1, Math.max(0, -rect.top / scrollableHeight));

          // Draw Canvas Frame
          const frameIndex = Math.min(frameCount - 1, Math.floor(progress * frameCount));
          drawFrame(frameIndex);

          // Update Intro Text Opacity (fades faster than hero)
          if (introTextRef.current) {
            const opacity = Math.max(0, 1 - progress / 0.06);
            introTextRef.current.style.opacity = String(opacity);
          }

          // Update Visible Project Cards
          const newVisible = new Set<string>();
          projects.forEach(project => {
            if (progress >= project.show && progress <= project.hide) {
              newVisible.add(project.id);
            }
          });

          const newIds = Array.from(newVisible).sort().join(",");
          if (newIds !== prevVisibleIdsRef.current) {
            prevVisibleIdsRef.current = newIds;
            setVisibleCards(newVisible);
          }

          // CTA Overlay check
          const shouldShowCta = progress >= 0.82;
          setShowCta(shouldShowCta);

          tickingRef.current = false;
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loaded, frameCount]);

  return (
    <section ref={sectionRef} className="scroll-animation relative w-full bg-black h-[400vh] md:h-[450vh] lg:h-[500vh]">
      {!loaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 text-white flex-col gap-4">
          <div className="text-sm font-mono uppercase tracking-widest text-zinc-400">Loading Tunnel</div>
          <div className="w-48 md:w-64 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-white transition-all duration-300" style={{ width: `${loadProgress * 100}%` }} />
          </div>
        </div>
      )}

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 z-0" />
        
        {/* Darker overlay for projects to pop */}
        <div className="absolute inset-0 bg-black/50 md:bg-black/40 z-10 pointer-events-none" />

        {/* Intro Content (Fades out very fast) */}
        <div 
          ref={introTextRef}
          className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none transition-opacity duration-75 px-4"
        >
          <EyebrowBadge>Our Innovations</EyebrowBadge>
          <h2 className="mt-6 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tighter text-white uppercase text-center max-w-[20ch]">
            Journey Into The Core
          </h2>
        </div>

        {/* Project Cards (Dark glass) */}
        <div className="absolute inset-0 z-30 pointer-events-none flex items-end justify-center pb-24 md:pb-0 md:items-center md:justify-start md:pl-12 lg:pl-24 px-4">
          {projects.map((project) => {
            const isVisible = visibleCards.has(project.id);
            return (
              <div 
                key={project.id}
                className={`absolute w-full max-w-[90vw] md:max-w-sm bg-black/50 backdrop-blur-2xl border border-white/10 rounded-[20px] p-5 md:p-7 transition-all duration-500 transform
                  ${isVisible ? "translate-x-0 opacity-100" : "-translate-x-10 opacity-0 pointer-events-none"}
                `}
              >
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center font-bold mb-3 md:mb-4 border border-violet-500/30">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256" className="md:w-5 md:h-5">
                    <path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128ZM128,48a80,80,0,1,0,80,80A80,80,0,0,0,128,48Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"></path>
                  </svg>
                </div>
                <h3 className="text-lg md:text-xl font-semibold tracking-tight text-white mb-1 md:mb-2">{project.title}</h3>
                <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">{project.description}</p>
              </div>
            );
          })}
        </div>

        {/* Final CTA Overlay */}
        <div className={`absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center px-4 transition-opacity duration-700 ${showCta ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6 text-center">Ready to Upgrade?</h2>
          <button className="px-6 py-3 md:px-8 md:py-4 bg-white text-black text-sm md:text-base font-semibold rounded-2xl hover:bg-zinc-200 transition-colors">
            Initialize Sequence
          </button>
        </div>
      </div>
    </section>
  );
}
