export class ResourceManager {
  static images: { [key: string]: HTMLImageElement } = {};
  static audio: { [key: string]: HTMLAudioElement } = {};

  static async loadImage(name: string, url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images[name] = img;
        resolve(img);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  static getImage(name: string): HTMLImageElement | null {
    return this.images[name] || null;
  }

  static async loadAudio(name: string, url: string): Promise<HTMLAudioElement> {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.oncanplaythrough = () => {
        this.audio[name] = audio;
        resolve(audio);
      };
      audio.onerror = reject;
      audio.src = url;
    });
  }
}

export class AudioManager {
  static playSound(name: string, volume: number = 1.0) {
    const audio = ResourceManager.audio[name];
    if (audio) {
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = volume;
      clone.play().catch(e => console.warn('Audio play failed:', e));
    }
  }

  static playMusic(name: string, volume: number = 0.5, loop: boolean = true) {
    const audio = ResourceManager.audio[name];
    if (audio) {
      audio.volume = volume;
      audio.loop = loop;
      audio.play().catch(e => console.warn('Music play failed:', e));
    }
  }
  
  static stopMusic(name: string) {
    const audio = ResourceManager.audio[name];
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }
}
