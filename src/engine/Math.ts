export class Vector2 {
  constructor(public x: number = 0, public y: number = 0) {}
  add(v: Vector2) { return new Vector2(this.x + v.x, this.y + v.y); }
  sub(v: Vector2) { return new Vector2(this.x - v.x, this.y - v.y); }
  mult(n: number) { return new Vector2(this.x * n, this.y * n); }
  mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
  normalize() { const m = this.mag(); return m === 0 ? new Vector2() : new Vector2(this.x / m, this.y / m); }
  clone() { return new Vector2(this.x, this.y); }
}

export class Rect {
  constructor(public x: number, public y: number, public width: number, public height: number) {}
  intersects(other: Rect): boolean {
    return this.x < other.x + other.width &&
           this.x + this.width > other.x &&
           this.y < other.y + other.height &&
           this.y + this.height > other.y;
  }
  contains(point: Vector2): boolean {
    return point.x >= this.x && point.x <= this.x + this.width &&
           point.y >= this.y && point.y <= this.y + this.height;
  }
}
