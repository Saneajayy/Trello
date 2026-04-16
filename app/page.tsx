import { KanbanBoard } from "@/components/KanbanBoard";

export default function Home() {
  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col font-sans bg-rose-950">
      {/* Red Velvet Base Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#be123c,_#4c0519_80%)] pointer-events-none z-0"></div>
      
      {/* Velvet Texture overlays */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.25] mix-blend-overlay pointer-events-none z-0"></div>
      {/* Subtle vertical light bands simulating velvet folds */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 100px, rgba(255,255,255,0.05) 100px, rgba(255,255,255,0.05) 150px)' }}></div>
      <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.8)] pointer-events-none z-0"></div>

      <div className="relative z-10 flex-grow animate-fade-in-up pt-8 sm:pt-12 px-4 sm:px-8 max-w-[1600px] mx-auto w-full">
        <KanbanBoard />
      </div>
    </main>
  );
}
