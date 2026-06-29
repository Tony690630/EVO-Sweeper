import { useEffect, useRef } from 'react';
import { Application } from 'pixi.js';
import { startGame } from './game';
import { BG_COLOR } from './constants';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let active = true;
    let app: Application | null = null;

    async function initPixi() {
      if (!containerRef.current) return;

      app = new Application();
      await app.init({
        width: 800,
        height: 600,
        background: BG_COLOR,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (!active) {
        app.destroy(true, { children: true });
        return;
      }

      containerRef.current.appendChild(app.canvas);
      startGame(app);
    }

    initPixi();

    return () => {
      active = false;
      if (app) {
        try {
          if (containerRef.current && app.canvas && containerRef.current.contains(app.canvas)) {
            containerRef.current.removeChild(app.canvas);
          }
          app.destroy(true, { children: true });
        } catch (e) {
          console.error("Cleanup error in Pixi Application:", e);
        }
      }
      initializedRef.current = false;
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0d0d1a] p-4 text-white font-sans">
      <div className="text-center mb-4">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-wider">
          進化雷區 Evo-Sweeper
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          A Modern Minesweeper with RPG Elements: HP, Coins, and Evolution Points
        </p>
      </div>

      <div 
        id="app" 
        ref={containerRef} 
        className="relative border border-cyan-500/30 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(34,197,94,0.15)] bg-[#0d0d1a] p-1"
      />

      <div className="mt-4 text-xs text-cyan-400/60 font-mono text-center max-w-lg space-y-1">
        <div>💡 左鍵點擊格子挖地雷，右鍵點擊（或長按）插旗標記</div>
        <div>💡 踩雷會扣減 HP；HP 歸零則遊戲結束</div>
        <div>💡 連鎖消除與通關可獲得金幣與進化點數！</div>
        <div className="pt-2 text-cyan-400/40">⚡ 快捷鍵：按「W」直接通關，按「K」模擬爆機</div>
      </div>
    </div>
  );
}

