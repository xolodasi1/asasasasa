import { Vector2 } from './Math';

export class Input {
  static keys: { [key: string]: boolean } = {};
  static keysDown: { [key: string]: boolean } = {};
  static keysUp: { [key: string]: boolean } = {};

  static mousePosition: Vector2 = new Vector2();
  static mouseButtonDown: boolean = false;
  static mouseButtonPressed: boolean = false;
  static mouseButtonUp: boolean = false;

  static touches: Vector2[] = [];
  static touchDown: boolean = false;
  static touchPressed: boolean = false;

  static init(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) this.keysDown[e.code] = true;
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this.keysUp[e.code] = true;
    });

    canvas.addEventListener('mousedown', (e) => {
      this.mouseButtonDown = true;
      this.mouseButtonPressed = true;
      this.updateMousePos(canvas, e);
    });
    canvas.addEventListener('mousemove', (e) => {
      this.updateMousePos(canvas, e);
    });
    canvas.addEventListener('mouseup', (e) => {
      this.mouseButtonDown = false;
      this.mouseButtonUp = true;
    });

    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.touchDown = true;
      this.touchPressed = true;
      this.updateTouches(canvas, e);
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this.updateTouches(canvas, e);
    }, { passive: false });
    canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      if (e.touches.length === 0) this.touchDown = false;
      this.updateTouches(canvas, e);
    }, { passive: false });
  }

  private static updateMousePos(canvas: HTMLCanvasElement, evt: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    // Scale position based on actual canvas display size vs internal resolution
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    this.mousePosition.x = (evt.clientX - rect.left) * scaleX;
    this.mousePosition.y = (evt.clientY - rect.top) * scaleY;
  }

  private static updateTouches(canvas: HTMLCanvasElement, evt: TouchEvent) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    this.touches = Array.from(evt.touches).map(t => new Vector2(
      (t.clientX - rect.left) * scaleX, 
      (t.clientY - rect.top) * scaleY
    ));
    
    if (this.touches.length > 0) {
      this.mousePosition.x = this.touches[0].x;
      this.mousePosition.y = this.touches[0].y;
    }
  }

  static getKeyDown(code: string): boolean {
    return !!this.keysDown[code];
  }

  static getKey(code: string): boolean {
    return !!this.keys[code];
  }

  static getPointerDown(): boolean {
    return this.mouseButtonPressed || this.touchPressed;
  }

  static getPointer(): boolean {
    return this.mouseButtonDown || this.touchDown;
  }

  static update() {
    this.keysDown = {};
    this.keysUp = {};
    this.mouseButtonPressed = false;
    this.mouseButtonUp = false;
    this.touchPressed = false;
  }
}
