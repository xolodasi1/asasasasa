import { Scene } from './Core';
import { Transform, SpriteRenderer, Rigidbody, BoxCollider, UIElement, TextRenderer, Button } from './Components';
import { Time } from './Core';
import { ResourceManager } from './Resources';
import { Input } from './Input';
import { Rect } from './Math';

export class RenderSystem {
  constructor(private ctx: CanvasRenderingContext2D, private width: number, private height: number) {}

  update(scene: Scene) {
    const entitiesToRender = scene.entities.filter(e => e.active && e.getComponent(SpriteRenderer) && e.getComponent(Transform));
    
    entitiesToRender.forEach(e => {
      const transform = e.getComponent(Transform)!;
      const sprite = e.getComponent(SpriteRenderer)!;

      this.ctx.save();
      this.ctx.translate(transform.position.x, transform.position.y);
      this.ctx.rotate(transform.rotation);
      this.ctx.scale(transform.scale.x, transform.scale.y);

      const img = ResourceManager.getImage(sprite.spriteName);
      const drawX = -sprite.width * sprite.pivot.x;
      const drawY = -sprite.height * sprite.pivot.y;

      if (img) {
        this.ctx.drawImage(img, drawX, drawY, sprite.width, sprite.height);
      } else {
        this.ctx.fillStyle = sprite.color;
        this.ctx.fillRect(drawX, drawY, sprite.width, sprite.height);
      }

      this.ctx.restore();
    });
  }
}

export class PhysicsSystem {
  gravity: number = 1200; // pixels per second squared

  update(scene: Scene) {
    const bodies = scene.entities.filter(e => e.active && e.getComponent(Rigidbody) && e.getComponent(Transform));
    const colliders = scene.entities.filter(e => e.active && e.getComponent(BoxCollider) && e.getComponent(Transform));

    // Apply physics
    bodies.forEach(e => {
      const rb = e.getComponent(Rigidbody)!;
      const transform = e.getComponent(Transform)!;

      if (!rb.isKinematic) {
        rb.velocity.y += this.gravity * rb.gravityScale * Time.deltaTime;
      }

      transform.position.x += rb.velocity.x * Time.deltaTime;
      transform.position.y += rb.velocity.y * Time.deltaTime;
    });

    // Check collisions
    for (let i = 0; i < colliders.length; i++) {
      for (let j = i + 1; j < colliders.length; j++) {
        const colA = colliders[i].getComponent(BoxCollider)!;
        const colB = colliders[j].getComponent(BoxCollider)!;

        const boundsA = colA.getBounds();
        const boundsB = colB.getBounds();

        if (boundsA.intersects(boundsB)) {
          // Trigger collision events
          colliders[i].components.forEach(c => c.onCollisionEnter(colB));
          colliders[j].components.forEach(c => c.onCollisionEnter(colA));

          // Basic resolution if not trigger
          if (!colA.isTrigger && !colB.isTrigger) {
            const rbA = colliders[i].getComponent(Rigidbody);
            const rbB = colliders[j].getComponent(Rigidbody);
            if (rbA && !rbA.isKinematic) rbA.velocity.y = 0;
            if (rbB && !rbB.isKinematic) rbB.velocity.y = 0;
          }
        }
      }
    }
  }
}

export class UISystem {
  constructor(private ctx: CanvasRenderingContext2D) {}

  update(scene: Scene) {
    const uiElements = scene.entities.filter(e => e.active && e.getComponent(UIElement));

    uiElements.forEach(e => {
      const btn = e.getComponent(Button);
      const txt = e.getComponent(TextRenderer);

      if (btn) {
        this.ctx.fillStyle = btn.color;
        // Draw rounded rect for button
        this.ctx.beginPath();
        this.ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 10);
        this.ctx.fill();
        
        this.ctx.fillStyle = btn.textColor;
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(btn.text, btn.x + btn.width / 2, btn.y + btn.height / 2);

        // Handle click
        if (Input.getPointerDown()) {
          const rect = new Rect(btn.x, btn.y, btn.width, btn.height);
          if (rect.contains(Input.mousePosition)) {
            if (btn.onClick) btn.onClick();
          }
        }
      }

      if (txt) {
        this.ctx.fillStyle = txt.color;
        this.ctx.font = txt.font;
        this.ctx.textAlign = txt.textAlign;
        this.ctx.textBaseline = 'top';
        
        // Add text shadow for better visibility
        this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
        this.ctx.shadowBlur = 4;
        this.ctx.shadowOffsetX = 2;
        this.ctx.shadowOffsetY = 2;
        
        this.ctx.fillText(txt.text, txt.x, txt.y);
        
        // Reset shadow
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
      }
    });
  }
}
