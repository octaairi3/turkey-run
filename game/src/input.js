// Keyboard and mouse input. Keys are tracked by code so layouts do not
// matter; a press is consumed once, held keys stay true while down.
export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.onKeyDown = (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
    };
    this.onKeyUp = (event) => this.held.delete(event.code);
    this.onPointerDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height),
      });
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('pointerdown', this.onPointerDown);
  }

  get jumpPressed() {
    return this.pressed.has('Space') || this.pressed.has('ArrowUp') || this.pressed.has('KeyW');
  }

  get duckHeld() {
    return this.held.has('ArrowDown') || this.held.has('KeyS');
  }

  get slowHeld() {
    return this.held.has('ArrowLeft') || this.held.has('KeyA');
  }

  get fastHeld() {
    return this.held.has('ArrowRight') || this.held.has('KeyD');
  }

  get restartPressed() {
    return this.pressed.has('KeyR') || this.pressed.has('Enter');
  }

  get mutePressed() {
    return this.pressed.has('KeyM');
  }

  get anyPressed() {
    return this.pressed.size > 0;
  }

  // Call once per frame after the game has read the input.
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}
