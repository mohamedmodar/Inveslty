import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { districts, maxPrice, minPrice } from '../../data/districts';

// Alexandria as a price model: one tower per district, height = EGP / m².
// Lazy-loaded from the hero so three.js never blocks first paint.

const INK = new THREE.Color('#0d2b33');
const GREEN = new THREE.Color('#24923a');
const MINT = new THREE.Color('#a9d4b1');
const GOLD = new THREE.Color('#c89b2c');

const towerColor = (price) => {
  const t = (price - minPrice) / (maxPrice - minPrice);
  const c = new THREE.Color();
  if (t < 0.55) c.lerpColors(MINT, GREEN, t / 0.55);
  else c.lerpColors(GREEN, INK, (t - 0.55) / 0.45);
  return c;
};

const MAX_H = 6.2;
const heightFor = (price) => 0.35 + (price / maxPrice) * MAX_H;

export default function CoastScene({ onHover, activeName }) {
  const mountRef = useRef(null);
  const apiRef = useRef({});
  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

    // ---- light ----
    scene.add(new THREE.HemisphereLight('#f4fbf6', '#7fa39b', 1.25));
    const sun = new THREE.DirectionalLight('#fff6e3', 2.1);
    sun.position.set(-12, 16, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 12, bottom: -12, near: 1, far: 60 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    // ---- land: a slab with a gently curved shoreline ----
    const shape = new THREE.Shape();
    const W = 16.5;
    shape.moveTo(-W, -7);
    shape.lineTo(-W, 0.4);
    for (let i = 0; i <= 40; i++) {
      const x = -W + (i / 40) * W * 2;
      const z = -0.35 + 0.18 * Math.sin(x * 0.55) - 0.004 * x * x;
      shape.lineTo(x, -z);
    }
    shape.lineTo(W, -7);
    shape.closePath();
    const landGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false });
    landGeo.rotateX(Math.PI / 2);
    const land = new THREE.Mesh(
      landGeo,
      new THREE.MeshStandardMaterial({ color: '#e4ece8', roughness: 0.95 })
    );
    land.receiveShadow = true;
    world.add(land);

    // ---- sea: a low-poly sheet that breathes ----
    const seaGeo = new THREE.PlaneGeometry(44, 12, 66, 16);
    seaGeo.rotateX(-Math.PI / 2);
    const seaBase = seaGeo.attributes.position.array.slice();
    const sea = new THREE.Mesh(
      seaGeo,
      new THREE.MeshStandardMaterial({
        color: '#2e7c84',
        roughness: 0.35,
        metalness: 0.1,
        flatShading: true,
        transparent: true,
        opacity: 0.92,
      })
    );
    sea.position.set(0, -0.32, 5.8);
    sea.receiveShadow = true;
    world.add(sea);

    // ---- towers ----
    const towerGeo = new THREE.BoxGeometry(0.7, 1, 0.7);
    towerGeo.translate(0, 0.5, 0);
    const towers = districts.map((d, i) => {
      const base = towerColor(d.price);
      const mat = new THREE.MeshStandardMaterial({ color: base, roughness: 0.55, metalness: 0.05 });
      const mesh = new THREE.Mesh(towerGeo, mat);
      mesh.position.set(d.x, 0, -d.z);
      mesh.scale.y = 0.001;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { district: d, base, target: heightFor(d.price), delay: i * 0.035 + (d.x + 15) * 0.02 };
      world.add(mesh);
      return mesh;
    });

    // ---- sizing ----
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      // fit the coast's width (~27 units) to the viewport, viewed from the sea
      const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.min(56, Math.max(24, 12.5 / (halfTan * camera.aspect)));
      camera.position.set(0, dist * 0.22, dist * 0.97);
      camera.lookAt(0, 3.6, -3);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // ---- interaction ----
    const pointer = new THREE.Vector2(9, 9);
    const tilt = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    let hovered = null;
    let externalActive = null;

    const paint = () => {
      towers.forEach((t) => {
        const on = t === hovered || (!hovered && t.userData.district.name === externalActive);
        t.material.color.copy(on ? GOLD : t.userData.base);
        t.material.emissive.set(on ? '#3a2a00' : '#000000');
      });
    };

    const pick = () => {
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(towers, false)[0];
      const next = hit ? hit.object : null;
      if (next !== hovered) {
        hovered = next;
        renderer.domElement.style.cursor = next ? 'pointer' : '';
        paint();
        onHoverRef.current?.(next ? next.userData.district : null);
      }
    };

    const onMove = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      tilt.x = pointer.x;
      tilt.y = pointer.y;
      pick();
    };
    const onLeave = () => {
      pointer.set(9, 9);
      tilt.x = 0;
      tilt.y = 0;
      pick();
    };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);

    apiRef.current.setActive = (name) => {
      externalActive = name;
      paint();
    };

    // ---- loop: pauses off-screen and in background tabs ----
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const rot = { y: 0, x: 0 };
    const pos = seaGeo.attributes.position;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();

      // one orchestrated entrance: towers rise west to east
      towers.forEach((m) => {
        const { target, delay } = m.userData;
        const k = Math.min(Math.max((t - 0.2 - delay) / 0.9, 0), 1);
        const ease = 1 - Math.pow(1 - k, 3);
        m.scale.y = Math.max(0.001, target * ease);
      });

      // scroll pushes the model slightly away, the pointer tilts it
      const scrollK = Math.min(window.scrollY / 700, 1);
      rot.y += (tilt.x * 0.18 - rot.y) * 0.06;
      rot.x += (-tilt.y * 0.05 + scrollK * 0.12 - rot.x) * 0.06;
      world.rotation.y = rot.y;
      world.rotation.x = rot.x;
      world.position.y = -scrollK * 1.2;

      // waves
      for (let i = 0; i < pos.count; i++) {
        const bx = seaBase[i * 3];
        const bz = seaBase[i * 3 + 2];
        pos.array[i * 3 + 1] = Math.sin(bx * 0.6 + t * 0.9) * 0.08 + Math.cos(bz * 0.9 + t * 0.7) * 0.06;
      }
      pos.needsUpdate = true;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerdown', onMove);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      towers.forEach((t) => t.material.dispose());
      towerGeo.dispose();
      landGeo.dispose();
      seaGeo.dispose();
      land.material.dispose();
      sea.material.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    apiRef.current.setActive?.(activeName);
  }, [activeName]);

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
}
