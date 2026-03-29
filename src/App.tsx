import React, { useEffect, useRef } from 'react';
import { Engine } from './engine/Engine';
import { FlappyBirdGame } from './game/FlappyBird';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Engine
    const engine = new Engine(canvasRef.current);
    engineRef.current = engine;

    // Initialize Game
    FlappyBirdGame.init(engine);

    // Start Game Loop
    engine.start();

    return () => {
      engine.stop();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-900 text-white font-sans p-4">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
          Mobile 2D Game Engine
        </h1>
        <p className="text-neutral-400">Tap or press Space to jump</p>
      </div>
      
      <div className="relative rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] border-4 border-neutral-800">
        {/* Mobile aspect ratio canvas */}
        <canvas 
          ref={canvasRef} 
          width={400} 
          height={700}
          className="bg-black block touch-none"
          style={{ width: '100%', maxWidth: '400px', height: 'auto', aspectRatio: '4/7' }}
        />
      </div>
      
      <div className="mt-8 max-w-2xl w-full text-neutral-300 text-sm p-6 bg-neutral-800/50 rounded-xl border border-neutral-700/50">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="text-xl">⚙️</span> Engine Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-yellow-500 mb-1">Core Architecture</h3>
            <ul className="list-disc pl-5 space-y-1 text-neutral-400">
              <li>Entity-Component System (ECS)</li>
              <li>Scene Management</li>
              <li>Time & DeltaTime handling</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-blue-400 mb-1">Rendering & Physics</h3>
            <ul className="list-disc pl-5 space-y-1 text-neutral-400">
              <li>HTML5 Canvas Rendering</li>
              <li>Transform Hierarchy</li>
              <li>AABB Collisions & Triggers</li>
              <li>Rigidbody (Gravity, Velocity)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-green-400 mb-1">Input & UI</h3>
            <ul className="list-disc pl-5 space-y-1 text-neutral-400">
              <li>Unified Touch & Mouse events</li>
              <li>Keyboard support</li>
              <li>Interactive UI Buttons</li>
              <li>Text Rendering</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
