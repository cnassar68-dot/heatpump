// 3D objects built from A-Frame primitives, so the app needs no model files.
// Each object is about 1 unit tall, standing on y = 0.
window.AR_OBJECTS = {
  cube: {
    name: 'Spinning cube',
    html: `
      <a-entity animation="property: rotation; to: 0 360 0; loop: true; dur: 6000; easing: linear">
        <a-box position="0 0.5 0" width="0.8" height="0.8" depth="0.8" color="#ff5a4e"
               animation="property: position; from: 0 0.45 0; to: 0 0.65 0; dir: alternate; loop: true; dur: 1200; easing: easeInOutSine"></a-box>
      </a-entity>`
  },
  planet: {
    name: 'Planet',
    html: `
      <a-entity position="0 0.6 0" rotation="20 0 10">
        <a-sphere radius="0.4" color="#f2b84b" animation="property: rotation; to: 0 360 0; loop: true; dur: 8000; easing: linear"></a-sphere>
        <a-torus radius="0.62" radius-tubular="0.035" color="#2ad1b4" rotation="90 0 0"></a-torus>
        <a-entity animation="property: rotation; to: 0 360 0; loop: true; dur: 4000; easing: linear">
          <a-sphere radius="0.08" position="0.9 0 0" color="#e8e6ff"></a-sphere>
        </a-entity>
      </a-entity>`
  },
  tree: {
    name: 'Tree',
    html: `
      <a-entity>
        <a-cylinder position="0 0.2 0" radius="0.08" height="0.4" color="#7a4a2a"></a-cylinder>
        <a-cone position="0 0.55 0" radius-bottom="0.42" radius-top="0" height="0.5" color="#2e9e4f"></a-cone>
        <a-cone position="0 0.85 0" radius-bottom="0.32" radius-top="0" height="0.42" color="#3cb95e"></a-cone>
        <a-cone position="0 1.1 0" radius-bottom="0.2" radius-top="0" height="0.32" color="#52cf72"></a-cone>
      </a-entity>`
  },
  robot: {
    name: 'Robot',
    html: `
      <a-entity animation="property: rotation; from: 0 -25 0; to: 0 25 0; dir: alternate; loop: true; dur: 2200; easing: easeInOutSine">
        <a-box position="0 0.35 0" width="0.5" height="0.45" depth="0.3" color="#8f9bb3"></a-box>
        <a-box position="0 0.75 0" width="0.38" height="0.3" depth="0.3" color="#b8c2d6"></a-box>
        <a-sphere position="-0.08 0.78 0.16" radius="0.04" color="#2ad1b4"></a-sphere>
        <a-sphere position="0.08 0.78 0.16" radius="0.04" color="#2ad1b4"></a-sphere>
        <a-cylinder position="0 0.98 0" radius="0.015" height="0.16" color="#555"></a-cylinder>
        <a-sphere position="0 1.07 0" radius="0.04" color="#ff5a4e"
                  animation="property: material.color; from: #ff5a4e; to: #ffe0dd; dir: alternate; loop: true; dur: 600"></a-sphere>
        <a-box position="-0.32 0.4 0" width="0.1" height="0.35" depth="0.1" color="#6d7890"></a-box>
        <a-box position="0.32 0.4 0" width="0.1" height="0.35" depth="0.1" color="#6d7890"></a-box>
        <a-box position="-0.12 0.06 0" width="0.12" height="0.12" depth="0.2" color="#4a5266"></a-box>
        <a-box position="0.12 0.06 0" width="0.12" height="0.12" depth="0.2" color="#4a5266"></a-box>
      </a-entity>`
  },
  house: {
    name: 'House',
    html: `
      <a-entity>
        <a-box position="0 0.3 0" width="0.8" height="0.6" depth="0.6" color="#f4efe6"></a-box>
        <a-cone position="0 0.82 0" radius-bottom="0.62" radius-top="0" height="0.45" segments-radial="4" rotation="0 45 0" color="#c2412d"></a-cone>
        <a-box position="0 0.17 0.301" width="0.18" height="0.34" depth="0.01" color="#6b3f22"></a-box>
        <a-box position="-0.25 0.38 0.301" width="0.14" height="0.14" depth="0.01" color="#7fc8f8"></a-box>
        <a-box position="0.25 0.38 0.301" width="0.14" height="0.14" depth="0.01" color="#7fc8f8"></a-box>
      </a-entity>`
  }
};

// Read ?obj= from the address, falling back to the cube.
window.pickedObject = function () {
  const key = new URLSearchParams(location.search).get('obj');
  return window.AR_OBJECTS[key] ? key : 'cube';
};

// Size and turn controls shared by both AR modes.
window.wireControls = function (holder) {
  let scale = 1, turn = 0;
  const apply = () => {
    holder.setAttribute('scale', `${scale} ${scale} ${scale}`);
    holder.setAttribute('rotation', `0 ${turn} 0`);
  };
  const on = (id, fn) => document.getElementById(id).addEventListener('click', () => { fn(); apply(); });
  on('bigger', () => { scale = Math.min(scale * 1.25, 6); });
  on('smaller', () => { scale = Math.max(scale / 1.25, 0.15); });
  on('turn', () => { turn = (turn + 45) % 360; });
  return { setBase(s) { scale = s; apply(); } };
};
