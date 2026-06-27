import { Hero } from "@/components/sections/Hero";
import { ProjectsShowcase } from "@/components/sections/ProjectsShowcase";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--foreground)] selection:text-[var(--background)]">
      {/* 
        3D Canvas Hero Section 
        We pass 169 as the frameCount since we extracted 169 frames.
        folderPath points to the cinematic frames we extracted.
      */}
      <Hero frameCount={169} folderPath="/frames/cinematic" />

      {/* 
        Secondary Scroll Section (Tunnel) 
        Uses the futuristic video frames (also 169 frames)
      */}
      <ProjectsShowcase frameCount={169} folderPath="/frames/futuristic" />

      {/* Additional content below hero to allow further scrolling */}
      <section className="min-h-screen flex flex-col items-center justify-center p-8 bg-[var(--background)] relative z-20">
        <div className="max-w-[1400px] mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tighter">
            Beyond the Hero
          </h2>
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-[55ch] mx-auto font-light leading-relaxed">
            The canvas frame-sequence animation finishes, seamlessly transitioning into the rest of your premium experience. From here, you can introduce your features, testimonials, and a powerful call to action.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-16 text-left">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-surface p-7 flex flex-col items-start transition-transform duration-300 hover:-translate-y-1">
                <div className="h-12 w-12 rounded-full bg-[var(--foreground)] text-[var(--background)] flex items-center justify-center font-bold text-xl mb-6">
                  {i}
                </div>
                <h3 className="text-lg font-semibold mb-2 tracking-tight">Feature {i}</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Premium aesthetics with deep blacks, high contrast typography, and subtle micro-interactions following strict neumorphic principles.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 border-t border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-[var(--background)] text-center text-[var(--muted)] text-sm">
        <p>© {new Date().getFullYear()} Iron Man Tech. Designed for maximum impact.</p>
      </footer>
    </main>
  );
}
