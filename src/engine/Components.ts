import { Component } from './Core';
import { Vector2, Rect } from './Math';

export class Transform extends Component {
  position: Vector2 = new Vector2();
  scale: Vector2 = new Vector2(1, 1);
  rotation: number = 0; // in radians
}

export class SpriteRenderer extends Component {
  spriteName: string = '';
  color: string = 'white'; // Fallback color
  width: number = 50;
  height: number = 50;
  pivot: Vector2 = new Vector2(0.5, 0.5);
}

export class Rigidbody extends Component {
  velocity: Vector2 = new Vector2();
  gravityScale: number = 1;
  isKinematic: boolean = false;
  mass: number = 1;
}

export class BoxCollider extends Component {
  width: number = 50;
  height: number = 50;
  offset: Vector2 = new Vector2();
  isTrigger: boolean = false;

  getBounds(): Rect {
    const transform = this.entity.getComponent(Transform);
    if (!transform) return new Rect(0, 0, this.width, this.height);
    return new Rect(
      transform.position.x + this.offset.x - this.width / 2,
      transform.position.y + this.offset.y - this.height / 2,
      this.width * transform.scale.x,
      this.height * transform.scale.y
    );
  }
}

export class UIElement extends Component {
  x: number = 0;
  y: number = 0;
  width: number = 100;
  height: number = 50;
  onClick?: () => void;
}

export class TextRenderer extends UIElement {
  text: string = '';
  font: string = '20px Arial';
  color: string = 'black';
  textAlign: CanvasTextAlign = 'left';
}

export class Button extends UIElement {
  text: string = 'Button';
  color: string = '#cccccc';
  textColor: string = 'black';
}
