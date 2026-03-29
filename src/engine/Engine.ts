import { Input } from './Input';
import { RenderSystem, PhysicsSystem, UISystem } from './Systems';
import { SceneManager, Time } from './Core';

export class Engine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  lastTime: number = 0;
  isRunning: boolean = false;
  animationFrameId: number = 0;

  renderSystem: RenderSystem;
  physicsSystem: PhysicsSystem;
  uiSystem: UISystem;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    
    Input.init(canvas);
    
    this.renderSystem = new RenderSystem(this.ctx, canvas.width, canvas.height);
    this.physicsSystem = new PhysicsSystem();
    this.uiSystem = new UISystem(this.ctx);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationFrameId);
  }

  loop(currentTime: number) {
    if (!this.isRunning) return;

    // Cap deltaTime to prevent huge jumps if tab is inactive
    Time.deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    Time.time += Time.deltaTime;
    this.lastTime = currentTime;

    // Clear screen
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (SceneManager.currentScene) {
      // Update components (game logic)
      SceneManager.currentScene.update();
      
      // Systems
      this.physicsSystem.update(SceneManager.currentScene);
      this.renderSystem.update(SceneManager.currentScene);
      this.uiSystem.update(SceneManager.currentScene);
    }

    Input.update(); // Reset frame-specific input states

    this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
  }
}
