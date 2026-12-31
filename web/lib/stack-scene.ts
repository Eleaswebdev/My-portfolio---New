import * as THREE from 'three';

const SIZE = 3.9;
const HALF = SIZE / 2;
const THICK = 0.26;
const TOP = THICK / 2;
const COUNT = 5;
const GAP = { open: 1.62, closed: 0.62 };

const PALETTE = {
  coral: 0xff5c39,
  gold: 0xffb627,
  mint: 0xd3ebe3,
  teal: 0x1f8a84,
  petrol: 0x0f454a,
  white: 0xffffff,
};

export interface StackScene {
  select(index: number): void;
  setDark(dark: boolean): void;
  /** 0 = layers apart, 1 = assembled into one product. */
  setAssembled(amount: number): void;
  setRunning(running: boolean): void;
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  labels: HTMLElement[];
  dark: boolean;
  still: boolean;
  onPick(index: number): void;
}

function slabGeometry(width: number, depth: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x + width, y + depth - radius);
  shape.absarc(x + width - radius, y + depth - radius, radius, 0, Math.PI / 2);
  shape.lineTo(x + radius, y + depth);
  shape.absarc(x + radius, y + depth - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
  const bevel = Math.min(0.04, height / 4);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -height / 2 + bevel, 0);
  return geometry;
}

/** Throws when WebGL is not available; the caller falls back to the plain list. */
export function createStackScene({ canvas, labels, dark, still, onPick }: Options): StackScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.set(14, 11.5, 14);
  camera.lookAt(0, 0, 0);

  const sky = new THREE.HemisphereLight(0xffffff, 0x7fb5ae);
  const sun = new THREE.DirectionalLight(0xfff3e0);
  sun.position.set(-1.2, 15, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 });
  scene.add(sky, sun);

  const stack = new THREE.Group();
  scene.add(stack);

  const material = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04, ...extra });
  const m = {
    coral: material(PALETTE.coral),
    gold: material(PALETTE.gold),
    mint: material(PALETTE.mint),
    teal: material(PALETTE.teal),
    petrol: material(PALETTE.petrol),
    white: material(PALETTE.white),
  };
  const slabMaterials = [m.coral, m.gold, m.mint, m.teal, m.petrol];

  const layers = slabMaterials.map((slab, index) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(slabGeometry(SIZE, SIZE, THICK, 0.34), slab);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.layer = index;
    group.add(mesh);
    stack.add(group);
    return group;
  });

  const put = (
    layer: number,
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    height: number,
    z: number,
  ) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, TOP + height, z);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.layer = layer;
    layers[layer].add(mesh);
    return mesh;
  };

  // Business: rising results.
  const bars = [0.35, 0.6, 0.95, 1.45].map((h, i) => {
    const bar = put(0, slabGeometry(0.52, 0.52, 1, 0.08), i === 3 ? m.gold : m.white, -1.2 + i * 0.8, 0, 0.35);
    bar.userData.height = h;
    return bar;
  });

  // Interface: a browser window.
  put(1, slabGeometry(3.1, 3.1, 0.1, 0.16), m.white, 0, 0.05, 0);
  put(1, slabGeometry(3.1, 0.42, 0.06, 0.08), m.petrol, 0, 0.13, -1.33);
  put(1, slabGeometry(1.2, 1.7, 0.08, 0.1), m.mint, -0.78, 0.14, 0.02);
  put(1, slabGeometry(1.2, 0.72, 0.08, 0.1), m.teal, 0.78, 0.14, -0.47);
  put(1, slabGeometry(1.2, 0.72, 0.08, 0.1), m.mint, 0.78, 0.14, 0.5);
  put(1, slabGeometry(1.05, 0.34, 0.12, 0.15), m.coral, -0.84, 0.16, 1.18);

  // API: services and the connections between them.
  const nodes: [number, number, THREE.Material][] = [
    [-1.15, 1.15, m.teal],
    [1.15, 1.15, m.coral],
    [1.15, -1.15, m.teal],
    [-1.15, -1.15, m.gold],
  ];
  put(2, slabGeometry(0.95, 0.95, 0.5, 0.14), m.petrol, 0, 0.25, 0);
  for (const [x, z, mat] of nodes) {
    put(2, slabGeometry(0.62, 0.62, 0.36, 0.1), mat, x, 0.18, z);
    const link = put(2, new THREE.BoxGeometry(1.7, 0.05, 0.09), m.petrol, x / 2, 0.05, z / 2);
    link.rotation.y = -Math.atan2(z, x);
  }

  // Data: databases.
  const disc = new THREE.CylinderGeometry(0.52, 0.52, 0.2, 40);
  for (const [x, z, levels] of [[-1.05, 0.95, 3], [0.35, 0.95, 2], [0.95, -0.6, 4], [-0.6, -0.6, 3]]) {
    for (let i = 0; i < levels; i++) put(3, disc, i % 2 ? m.mint : m.white, x, 0.1 + i * 0.22, z);
  }

  // Deployment: servers with status lights.
  const lights: THREE.MeshBasicMaterial[] = [];
  const bulb = new THREE.SphereGeometry(0.055, 12, 12);
  for (const x of [-1.15, 0, 1.15]) {
    for (let i = 0; i < 3; i++) {
      put(4, slabGeometry(0.92, 1.9, 0.24, 0.07), i % 2 ? m.teal : m.mint, x, 0.13 + i * 0.27, 0.45);
      const light = new THREE.MeshBasicMaterial({ color: PALETTE.gold });
      lights.push(light);
      put(4, bulb, light, x - 0.22 + i * 0.18, 0.13 + i * 0.27, 1.43).castShadow = false;
    }
  }

  // Requests travelling through every layer and back.
  const PATH = 1.62;
  const packetGeometry = new THREE.SphereGeometry(0.1, 20, 20);
  const packets = [0, 0.5].map((offset, i) => {
    const packet = new THREE.Mesh(
      packetGeometry,
      new THREE.MeshBasicMaterial({ color: i ? PALETTE.gold : PALETTE.coral }),
    );
    packet.userData.offset = offset;
    stack.add(packet);
    return packet;
  });
  const ripples = layers.map((group) => {
    const ripple = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.2, 40),
      new THREE.MeshBasicMaterial({ color: PALETTE.white, transparent: true, opacity: 0, depthWrite: false }),
    );
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(PATH, TOP + 0.012, PATH);
    group.add(ripple);
    return ripple;
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const state = {
    selected: 0,
    assembled: 0,
    gap: still ? GAP.open : GAP.closed,
    slide: layers.map((_, i): number => (i === 0 ? 1 : 0)),
    grow: still ? 1 : 0,
    pointerX: 0,
    pointerY: 0,
  };

  const anchor = new THREE.Vector3();
  let width = 0;
  let height = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const viewHeight = Math.max(10.6, 8.6 / aspect);
    const viewWidth = viewHeight * aspect;
    // Leave room for the labels to the right of the stack.
    const shift = Math.min(1.25, (viewWidth - 6) / 2);
    camera.left = -viewWidth / 2 + shift;
    camera.right = viewWidth / 2 + shift;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
  }

  function render(time: number, dt: number) {
    if (!width || !height) return;
    const ease = (from: number, to: number, speed: number) =>
      still ? to : from + (to - from) * (1 - Math.exp(-speed * dt));

    state.gap = ease(state.gap, THREE.MathUtils.lerp(GAP.open, GAP.closed, state.assembled), 3.2);
    state.grow = ease(state.grow, 1, 2.2);

    const middle = (COUNT - 1) / 2;
    layers.forEach((group, i) => {
      state.slide[i] = ease(state.slide[i], i === state.selected ? 1 - state.assembled : 0, 6);
      const float = still ? 0 : Math.sin(time * 0.9 + i * 0.7) * 0.035;
      group.position.set(state.slide[i] * 0.62, (middle - i) * state.gap - 0.35 + float, 0);
    });
    floor.position.y = -middle * state.gap - 0.35 - 0.75;

    bars.forEach((bar) => {
      const h = Math.max(0.02, bar.userData.height * state.grow);
      bar.scale.y = h;
      bar.position.y = TOP + h / 2;
    });
    lights.forEach((light, i) => {
      const on = still || Math.sin(time * 2.4 + i * 1.9) > -0.35;
      light.color.setHex(on ? PALETTE.gold : PALETTE.petrol);
    });

    const top = layers[0].position.y + 0.6;
    const bottom = layers[COUNT - 1].position.y;
    ripples.forEach((ripple) => ((ripple.material as THREE.MeshBasicMaterial).opacity = 0));
    for (const packet of packets) {
      const phase = still ? 0.12 + packet.userData.offset * 0.5 : (time * 0.13 + packet.userData.offset) % 1;
      const down = phase < 0.5 ? phase * 2 : 2 - phase * 2;
      packet.position.set(PATH, THREE.MathUtils.lerp(top, bottom, down), PATH);
      ripples.forEach((ripple, i) => {
        const distance = Math.abs(packet.position.y - layers[i].position.y - TOP);
        if (distance > 0.5 || still) return;
        ripple.scale.setScalar(1 + distance * 5);
        (ripple.material as THREE.MeshBasicMaterial).opacity = 1 - distance * 2;
      });
    }

    stack.rotation.y = ease(stack.rotation.y, state.pointerX * 0.16, 4);
    stack.rotation.x = ease(stack.rotation.x, state.pointerY * 0.05, 4);

    scene.updateMatrixWorld();
    labels.forEach((label, i) => {
      // The slab's right-hand corner on screen. Labels ignore the slabs'
      // floating, so they are steady targets to click.
      anchor.set(HALF, (middle - i) * state.gap - 0.35, -HALF).project(camera);
      const x = Math.min((anchor.x * 0.5 + 0.5) * width + 10 + state.slide[i] * 14, width - label.offsetWidth);
      const y = (-anchor.y * 0.5 + 0.5) * height;
      label.style.transform = `translate(${x}px, ${y}px) translateY(-50%)`;
      label.style.opacity = String(Math.max(0, 1 - state.assembled * 2.2));
      label.style.pointerEvents = state.assembled > 0.4 ? 'none' : '';
    });

    renderer.render(scene, camera);
  }

  let frame = 0;
  let last = 0;
  let clock = 0;
  let running = false;

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    clock += dt;
    render(clock, dt);
    frame = requestAnimationFrame(tick);
  };
  /** With reduced motion nothing loops: each change draws one frame. */
  const redraw = () => still && render(0, 0);

  const observer = new ResizeObserver(() => {
    resize();
    render(clock, 0);
  });
  observer.observe(canvas);

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    state.pointerX = (event.clientX / innerWidth) * 2 - 1;
    state.pointerY = (event.clientY / innerHeight) * 2 - 1;
  };
  if (!still) addEventListener('pointermove', onPointerMove, { passive: true });

  const raycaster = new THREE.Raycaster();
  const layerAt = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    const point = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
    raycaster.setFromCamera(point, camera);
    return raycaster.intersectObjects(layers).find((hit) => hit.object.userData.layer !== undefined)?.object.userData
      .layer as number | undefined;
  };
  const onClick = (event: MouseEvent) => {
    const layer = layerAt(event);
    if (layer !== undefined) onPick(layer);
  };
  canvas.addEventListener('click', onClick);

  const setDark = (isDark: boolean) => {
    // On the dark ground the darkest slab needs lifting to stay visible.
    m.petrol.color.setHex(isDark ? 0x1b6168 : PALETTE.petrol);
    sky.intensity = isDark ? 1.15 : 1.3;
    sun.intensity = isDark ? 2.3 : 2.2;
    floor.material.opacity = isDark ? 0.4 : 0.16;
    redraw();
  };
  setDark(dark);

  return {
    select(index) {
      state.selected = index;
      redraw();
    },
    setDark,
    setAssembled(amount) {
      if (still) return;
      state.assembled = amount;
    },
    setRunning(next) {
      if (still || next === running) return;
      running = next;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else cancelAnimationFrame(frame);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onClick);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
      renderer.dispose();
    },
  };
}
