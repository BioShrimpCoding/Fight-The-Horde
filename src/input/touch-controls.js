(function (root) {
  class TouchControls {
    constructor({ window, joystick, aimJoystick, actions, isEnabled, onAction, onAimRelease }) {
      this.window = window;
      this.joystick = joystick;
      this.aimJoystick = aimJoystick;
      this.actions = actions;
      this.isEnabled = isEnabled;
      this.onAction = onAction;
      this.onAimRelease = onAimRelease;
      this.state = {
        joystickPointer: null,
        aimPointer: null,
        dx: 0,
        dy: 0,
        aimX: 0,
        aimY: 0
      };
      this.joystickThumb = joystick?.querySelector('span');
      this.aimJoystickThumb = aimJoystick?.querySelector('span');
      this.bindEvents();
    }

    clear() {
      Object.assign(this.state, {
        joystickPointer: null,
        aimPointer: null,
        dx: 0,
        dy: 0,
        aimX: 0,
        aimY: 0
      });
      if (this.joystickThumb) this.joystickThumb.style.transform = 'translate(0, 0)';
      if (this.aimJoystickThumb) this.aimJoystickThumb.style.transform = 'translate(0, 0)';
    }

    updateJoystick(event) {
      if (this.state.joystickPointer !== event.pointerId) return;
      const { dx, dy, radius, magnitude } = this.getStickVector(this.joystick, event);
      const deadZone = radius * .18;
      this.state.dx = magnitude > deadZone ? dx / radius : 0;
      this.state.dy = magnitude > deadZone ? dy / radius : 0;
      if (this.joystickThumb) this.joystickThumb.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    updateAim(event) {
      if (this.state.aimPointer !== event.pointerId) return;
      const { dx, dy, radius, magnitude } = this.getStickVector(this.aimJoystick, event);
      const deadZone = radius * .18;
      this.state.aimX = magnitude > deadZone ? dx / radius : 0;
      this.state.aimY = magnitude > deadZone ? dy / radius : 0;
      if (this.aimJoystickThumb) this.aimJoystickThumb.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    getStickVector(element, event) {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      let dx = event.clientX - centerX;
      let dy = event.clientY - centerY;
      const radius = Math.max(24, rect.width * .38);
      const distance = Math.hypot(dx, dy);
      if (distance > radius) {
        dx = dx / distance * radius;
        dy = dy / distance * radius;
      }
      return { dx, dy, radius, magnitude: Math.hypot(dx, dy) };
    }

    bindEvents() {
      this.joystick?.addEventListener('pointerdown', event => {
        if (!this.isEnabled()) return;
        event.preventDefault?.();
        this.state.joystickPointer = event.pointerId ?? 1;
        this.joystick.setPointerCapture?.(this.state.joystickPointer);
        this.updateJoystick(event);
      });
      this.aimJoystick?.addEventListener('pointerdown', event => {
        if (!this.isEnabled()) return;
        event.preventDefault?.();
        this.state.aimPointer = event.pointerId ?? 1;
        this.aimJoystick.setPointerCapture?.(this.state.aimPointer);
        this.updateAim(event);
      });
      this.actions?.addEventListener('pointerdown', event => {
        if (!this.isEnabled()) return;
        const actionButton = event.target.closest('[data-touch-action]');
        if (!actionButton) return;
        event.preventDefault();
        event.stopPropagation();
        this.onAction(actionButton.dataset.touchAction);
      });
      this.window.addEventListener('pointermove', event => {
        this.updateJoystick(event);
        this.updateAim(event);
      });
      this.window.addEventListener('pointerup', event => {
        const pointerId = event.pointerId ?? 1;
        if (this.state.aimPointer === pointerId) {
          this.state.aimPointer = null;
          this.state.aimX = 0;
          this.state.aimY = 0;
          if (this.aimJoystickThumb) this.aimJoystickThumb.style.transform = 'translate(0, 0)';
          this.onAimRelease();
        }
        if (this.state.joystickPointer === pointerId) {
          this.state.joystickPointer = null;
          this.state.dx = 0;
          this.state.dy = 0;
          if (this.joystickThumb) this.joystickThumb.style.transform = 'translate(0, 0)';
        }
      });
      this.window.addEventListener('pointercancel', () => this.clear());
    }
  }

  root.FTHTouchControls = TouchControls;
})(window);
