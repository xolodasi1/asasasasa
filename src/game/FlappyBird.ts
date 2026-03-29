import { Scene, SceneManager, Entity, Time } from '../engine/Core';
import { Engine } from '../engine/Engine';
import { Transform, SpriteRenderer, Rigidbody, BoxCollider, TextRenderer, Button } from '../engine/Components';
import { Input } from '../engine/Input';
import { Component } from '../engine/Core';

// Custom component for Bird logic
class BirdController extends Component {
  rb!: Rigidbody;
  transform!: Transform;
  jumpForce: number = -450;
  isDead: boolean = false;

  start() {
    this.rb = this.entity.getComponent(Rigidbody)!;
    this.transform = this.entity.getComponent(Transform)!;
  }

  update() {
    if (this.isDead) return;

    if (Input.getPointerDown() || Input.getKeyDown('Space')) {
      this.rb.velocity.y = this.jumpForce;
    }

    // Rotate based on velocity
    this.transform.rotation = Math.min(Math.max(this.rb.velocity.y * 0.002, -0.5), 1.5);

    // Fall out of screen
    if (this.transform.position.y > 800 || this.transform.position.y < -50) {
      this.die();
    }
  }

  onCollisionEnter(other: Component) {
    if (other instanceof BoxCollider) {
      if (other.isTrigger) {
        // Passed a pipe
        FlappyBirdGame.score++;
        other.entity.destroy(); // Remove trigger to not score twice
      } else {
        // Hit a pipe
        this.die();
      }
    }
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this.rb.velocity.x = 0;
    this.rb.velocity.y = 0;
    this.rb.isKinematic = true;
    FlappyBirdGame.gameOver();
  }
}

// Custom component for Pipe movement
class PipeMovement extends Component {
  speed: number = 200;

  update() {
    if (FlappyBirdGame.isGameOver) return;
    
    const transform = this.entity.getComponent(Transform)!;
    transform.position.x -= this.speed * Time.deltaTime;

    if (transform.position.x < -100) {
      this.entity.destroy();
    }
  }
}

// Custom component for Pipe Spawning
class PipeSpawner extends Component {
  spawnTimer: number = 0;
  spawnInterval: number = 1.5;

  update() {
    if (FlappyBirdGame.isGameOver) return;

    this.spawnTimer += Time.deltaTime;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnPipes();
    }
  }

  spawnPipes() {
    const gap = 160;
    const centerY = Math.random() * 300 + 200; // 200 to 500

    // Top Pipe
    const topPipe = new Entity('TopPipe');
    const tTop = topPipe.addComponent(Transform);
    tTop.position.x = 500;
    tTop.position.y = centerY - gap / 2 - 300; // 300 is half height
    const sTop = topPipe.addComponent(SpriteRenderer);
    sTop.color = '#2ecc71';
    sTop.width = 60;
    sTop.height = 600;
    const cTop = topPipe.addComponent(BoxCollider);
    cTop.width = 60;
    cTop.height = 600;
    topPipe.addComponent(PipeMovement);
    this.entity.scene.addEntity(topPipe);

    // Bottom Pipe
    const bottomPipe = new Entity('BottomPipe');
    const tBot = bottomPipe.addComponent(Transform);
    tBot.position.x = 500;
    tBot.position.y = centerY + gap / 2 + 300;
    const sBot = bottomPipe.addComponent(SpriteRenderer);
    sBot.color = '#2ecc71';
    sBot.width = 60;
    sBot.height = 600;
    const cBot = bottomPipe.addComponent(BoxCollider);
    cBot.width = 60;
    cBot.height = 600;
    bottomPipe.addComponent(PipeMovement);
    this.entity.scene.addEntity(bottomPipe);

    // Score Trigger
    const trigger = new Entity('ScoreTrigger');
    const tTrig = trigger.addComponent(Transform);
    tTrig.position.x = 500 + 30; // middle of pipe
    tTrig.position.y = centerY;
    const cTrig = trigger.addComponent(BoxCollider);
    cTrig.width = 20;
    cTrig.height = gap;
    cTrig.isTrigger = true;
    trigger.addComponent(PipeMovement);
    this.entity.scene.addEntity(trigger);
  }
}

// Custom component to update score text
class ScoreUpdater extends Component {
  update() {
    if (FlappyBirdGame.scoreText) {
      FlappyBirdGame.scoreText.text = FlappyBirdGame.score.toString();
    }
  }
}

export class FlappyBirdGame {
  static score: number = 0;
  static isGameOver: boolean = false;
  static scoreText: TextRenderer;
  static gameOverUI: Entity;
  static engine: Engine;

  static init(engine: Engine) {
    this.engine = engine;
    this.score = 0;
    this.isGameOver = false;

    const scene = new Scene();

    // Background
    const bg = new Entity('Background');
    const tBg = bg.addComponent(Transform);
    tBg.position.x = 200;
    tBg.position.y = 350;
    const sBg = bg.addComponent(SpriteRenderer);
    sBg.color = '#70c5ce';
    sBg.width = 400;
    sBg.height = 700;
    scene.addEntity(bg);

    // Ground
    const ground = new Entity('Ground');
    const tGround = ground.addComponent(Transform);
    tGround.position.x = 200;
    tGround.position.y = 650;
    const sGround = ground.addComponent(SpriteRenderer);
    sGround.color = '#ded895';
    sGround.width = 400;
    sGround.height = 100;
    const cGround = ground.addComponent(BoxCollider);
    cGround.width = 400;
    cGround.height = 100;
    scene.addEntity(ground);

    // Bird
    const bird = new Entity('Bird');
    const tBird = bird.addComponent(Transform);
    tBird.position.x = 100;
    tBird.position.y = 300;
    const sBird = bird.addComponent(SpriteRenderer);
    sBird.color = '#f1c40f';
    sBird.width = 30;
    sBird.height = 30;
    const rbBird = bird.addComponent(Rigidbody);
    const cBird = bird.addComponent(BoxCollider);
    cBird.width = 26; // slightly smaller hitbox
    cBird.height = 26;
    bird.addComponent(BirdController);
    scene.addEntity(bird);

    // Spawner
    const spawner = new Entity('Spawner');
    spawner.addComponent(PipeSpawner);
    scene.addEntity(spawner);

    // UI Score
    const uiEntity = new Entity('UI');
    this.scoreText = uiEntity.addComponent(TextRenderer);
    this.scoreText.x = 200;
    this.scoreText.y = 50;
    this.scoreText.font = 'bold 60px Arial';
    this.scoreText.color = 'white';
    this.scoreText.textAlign = 'center';
    uiEntity.addComponent(ScoreUpdater);
    scene.addEntity(uiEntity);

    // Game Over UI
    this.gameOverUI = new Entity('GameOverUI');
    this.gameOverUI.active = false;
    
    const goText = this.gameOverUI.addComponent(TextRenderer);
    goText.text = 'GAME OVER';
    goText.x = 200;
    goText.y = 250;
    goText.font = 'bold 50px Arial';
    goText.color = '#e74c3c';
    goText.textAlign = 'center';

    const restartBtn = this.gameOverUI.addComponent(Button);
    restartBtn.text = 'RESTART';
    restartBtn.x = 100;
    restartBtn.y = 350;
    restartBtn.width = 200;
    restartBtn.height = 60;
    restartBtn.color = '#ecf0f1';
    restartBtn.textColor = '#2c3e50';
    restartBtn.onClick = () => {
      this.init(this.engine);
    };
    scene.addEntity(this.gameOverUI);

    SceneManager.loadScene(scene);
  }

  static gameOver() {
    this.isGameOver = true;
    if (this.gameOverUI) {
      this.gameOverUI.active = true;
    }
  }
}
