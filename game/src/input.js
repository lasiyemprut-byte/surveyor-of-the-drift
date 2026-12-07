// Surveyor of the Drift — keyboard + mouse input.
// Keys are read per frame; Space/E fire once per press (edge-triggered).

export function createInput() {
  return {
    thrust: false,
    left: false,
    right: false,
    scanPressed: false,
    harvestPressed: false,
    confirmPressed: false,
    _keys: new Set(),
  };
}

const KEYMAP = {
  ArrowUp: 'thrust',
  KeyW: 'thrust',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'brake',
};

export function bindInput(input, onAction) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    input._keys.add(e.code);
    const mapped = KEYMAP[e.code];
    if (mapped === 'brake') {
      // Down / S brakes: cut velocity hard, at a small fuel cost of nerve.
      onAction('brake');
      return;
    }
    if (mapped) input[mapped] = true;
    if (e.code === 'Space') onAction('scan');
    if (e.code === 'KeyE') onAction('harvest');
    if (e.code === 'Enter') onAction('confirm');
    if (e.code === 'KeyM') onAction('mute');
  });
  window.addEventListener('keyup', (e) => {
    input._keys.delete(e.code);
    const mapped = KEYMAP[e.code];
    if (mapped && mapped !== 'brake') input[mapped] = false;
  });
  window.addEventListener('blur', () => {
    input.thrust = false;
    input.left = false;
    input.right = false;
  });
}
