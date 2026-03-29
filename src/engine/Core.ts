export class Time {
  static deltaTime: number = 0;
  static time: number = 0;
}

export abstract class Component {
  entity!: Entity;
  enabled: boolean = true;
  awake() {}
  start() {}
  update() {}
  onDestroy() {}
  onCollisionEnter(other: Component) {}
}

export class Entity {
  id: string = Math.random().toString(36).substr(2, 9);
  name: string;
  active: boolean = true;
  components: Component[] = [];
  scene!: Scene;
  parent: Entity | null = null;
  children: Entity[] = [];

  constructor(name: string = 'Entity') {
    this.name = name;
  }

  addComponent<T extends Component>(ComponentClass: new () => T): T {
    const component = new ComponentClass();
    component.entity = this;
    this.components.push(component);
    component.awake();
    return component;
  }

  getComponent<T extends Component>(ComponentClass: new (...args: any[]) => T): T | null {
    return this.components.find(c => c instanceof ComponentClass) as T || null;
  }

  addChild(child: Entity) {
    child.parent = this;
    this.children.push(child);
  }

  destroy() {
    this.active = false;
    this.components.forEach(c => c.onDestroy());
    this.children.forEach(c => c.destroy());
    if (this.scene) {
      this.scene.removeEntity(this);
    }
  }
}

export class Scene {
  entities: Entity[] = [];
  
  addEntity(entity: Entity) {
    entity.scene = this;
    this.entities.push(entity);
    entity.components.forEach(c => c.start());
  }

  removeEntity(entity: Entity) {
    this.entities = this.entities.filter(e => e !== entity);
  }

  update() {
    // Create a copy of the array to avoid issues if entities are destroyed during update
    const currentEntities = [...this.entities];
    currentEntities.forEach(e => {
      if (e.active) {
        e.components.forEach(c => {
          if (c.enabled) c.update();
        });
      }
    });
  }
}

export class SceneManager {
  static currentScene: Scene | null = null;
  
  static loadScene(scene: Scene) {
    this.currentScene = scene;
  }
}
