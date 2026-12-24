import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

/**
 * 3D Orthographic Wireframe Keycap Matrix Background
 * 12x20 frustum keycaps, raycasted mouse wave lift with asymmetric spring damp,
 * 1.8s idle sweep, hover hue shift, twinkling grid dots, ambient floating particles,
 * styled in the obsidian-lavender color palette.
 */

const ROWS = 12;
const COLS = 20;
const TOTAL_KEYS = ROWS * COLS;
const BASE_PAD_SIZE = 1.84;
const KEY_BASE_WIDTH = 1.12;
const KEY_TOP_WIDTH = 0.7616;
const KEY_HEIGHT = 0.76;
const EDGE_RAMP: [number, number] = [0.0, 0.35];
const INNER_RAMP: [number, number] = [0.2, 0.6];
const RADIAL_FADE_START = 0.55;

// Deep, darker indigo -> royal violet -> muted plum-magenta ramp
const COLOR_RAMP = [0x1c1258, 0x3b1a8a, 0x6736c4, 0x933ba6];

function sampleRamp(t: number, colors: number[]): THREE.Color {
  const n = colors.length - 1;
  const clamped = Math.max(0, Math.min(1, t));
  const i = Math.min(Math.floor(clamped * n), n - 1);
  const f = clamped * n - i;
  return new THREE.Color(colors[i]).lerp(new THREE.Color(colors[i + 1]), f);
}

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function KeyboardBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x0b080c, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Orthographic camera with isometric tilt
    const frustumHalf = 8.5;
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
    camera.position.set(-14, 20, 25);
    camera.lookAt(0, 0, 0);

    const updateCamera = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.left = -frustumHalf * aspect;
      camera.right = frustumHalf * aspect;
      camera.top = frustumHalf;
      camera.bottom = -frustumHalf;
      camera.updateProjectionMatrix();
    };
    updateCamera(width, height);

    // Subtle ambient + directional lighting matching deeper dark-violet palette
    scene.add(new THREE.AmbientLight(0x1a0e2c, 1.5));
    const dirLight = new THREE.DirectionalLight(0x9b7be0, 1.45);
    dirLight.position.set(-5, 12, 8);
    scene.add(dirLight);

    // Invisible ground plane for pointer raycasting
    const rayPlaneGeo = new THREE.PlaneGeometry(54, 38);
    const rayPlaneMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
    });
    const rayPlane = new THREE.Mesh(rayPlaneGeo, rayPlaneMat);
    rayPlane.rotation.x = -Math.PI / 2;
    scene.add(rayPlane);

    // Keycap frustum body geometry (4-sided truncated pyramid)
    const rBottom = KEY_BASE_WIDTH / Math.SQRT2;
    const rTop = KEY_TOP_WIDTH / Math.SQRT2;
    const keyBodyGeo = new THREE.CylinderGeometry(rTop, rBottom, KEY_HEIGHT, 4, 1, false, Math.PI / 4);

    // Broken/hollow wireframe corner-tick + mid-edge + strut geometry
    const bHalf = 0.56;
    const tHalf = KEY_TOP_WIDTH / 2;
    const yHalf = 0.38;

    const b0: [number, number, number] = [bHalf, -yHalf, bHalf];
    const b1: [number, number, number] = [bHalf, -yHalf, -bHalf];
    const b2: [number, number, number] = [-bHalf, -yHalf, -bHalf];
    const b3: [number, number, number] = [-bHalf, -yHalf, bHalf];

    const t0: [number, number, number] = [tHalf, yHalf, tHalf];
    const t1: [number, number, number] = [tHalf, yHalf, -tHalf];
    const t2: [number, number, number] = [-tHalf, yHalf, -tHalf];
    const t3: [number, number, number] = [-tHalf, yHalf, tHalf];

    const cornerSegs: number[] = [];
    const innerSegs: number[] = [];

    const edgePairs: [[number, number, number], [number, number, number]][] = [
      [b0, b1], [b1, b2], [b2, b3], [b3, b0],
      [t0, t1], [t1, t2], [t2, t3], [t3, t0],
    ];
    for (const [pA, pB] of edgePairs) {
      const m1 = lerpVec3(pA, pB, 0.35);
      const m2 = lerpVec3(pB, pA, 0.35);
      cornerSegs.push(...pA, ...m1, ...pB, ...m2);
      innerSegs.push(...m1, ...m2);
    }
    const pillarPairs: [[number, number, number], [number, number, number]][] = [
      [b0, t0], [b1, t1], [b2, t2], [b3, t3],
    ];
    for (const [pA, pB] of pillarPairs) {
      cornerSegs.push(...pA, ...pB);
    }

    const cornerGeo = new LineSegmentsGeometry();
    cornerGeo.setPositions(cornerSegs);

    const innerGeo = new LineSegmentsGeometry();
    innerGeo.setPositions(innerSegs);

    // Socket perimeter frame geometry
    const sHalf = 0.92;
    const socketGeo = new LineSegmentsGeometry();
    socketGeo.setPositions([
      -sHalf, 0, -sHalf, sHalf, 0, -sHalf,
      sHalf, 0, -sHalf, sHalf, 0, sHalf,
      sHalf, 0, sHalf, -sHalf, 0, sHalf,
      -sHalf, 0, sHalf, -sHalf, 0, -sHalf,
    ]);

    const baseQuadGeo = new THREE.PlaneGeometry(BASE_PAD_SIZE, BASE_PAD_SIZE);

    const startX = -19;
    const startZ = -11;

    const keyGroups: THREE.Group[] = [];
    const padMeshes: THREE.Mesh[] = [];
    const socketMeshes: LineSegments2[] = [];
    const keyPosX = new Float32Array(TOTAL_KEYS);
    const keyPosZ = new Float32Array(TOTAL_KEYS);
    const radialWeights = new Float32Array(TOTAL_KEYS);
    const currentLift = new Float32Array(TOTAL_KEYS);
    const targetLift = new Float32Array(TOTAL_KEYS);
    const hoverHeat = new Float32Array(TOTAL_KEYS);
    const baseHue = new Float32Array(TOTAL_KEYS);
    const baseSat = new Float32Array(TOTAL_KEYS);
    const baseLight = new Float32Array(TOTAL_KEYS);

    const bodyMats: THREE.MeshPhongMaterial[] = [];
    const cornerMats: LineMaterial[] = [];
    const innerMats: LineMaterial[] = [];
    const socketMats: LineMaterial[] = [];
    const padMats: THREE.MeshBasicMaterial[] = [];

    const hslTemp = { h: 0, s: 0, l: 0 };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const baseColor = sampleRamp((r + c) / 30, COLOR_RAMP);
        const nx = (c - 9.5) / 9.5;
        const nz = (r - 5.5) / 5.5;
        const dist = Math.min(1, Math.hypot(nx, nz));
        const weight = 1 - smoothstep(clamp01((dist - RADIAL_FADE_START) / (1 - RADIAL_FADE_START)));
        radialWeights[idx] = weight;

        baseColor.getHSL(hslTemp);
        baseHue[idx] = hslTemp.h;
        baseSat[idx] = hslTemp.s;
        baseLight[idx] = hslTemp.l;

        const bodyMat = new THREE.MeshPhongMaterial({
          color: 0x09050f,
          emissive: baseColor,
          emissiveIntensity: 0.11,
          shininess: 28,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        });

        const cornerMat = new LineMaterial({
          color: baseColor.getHex(),
          linewidth: 2.3,
          resolution: new THREE.Vector2(width, height),
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });

        const innerMat = new LineMaterial({
          color: baseColor.getHex(),
          linewidth: 2.0,
          resolution: new THREE.Vector2(width, height),
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });

        const socketMat = new LineMaterial({
          color: baseColor.getHex(),
          linewidth: 1.75,
          resolution: new THREE.Vector2(width, height),
          transparent: true,
          opacity: 0.08 * weight,
          depthWrite: false,
        });

        const padMat = new THREE.MeshBasicMaterial({
          color: baseColor.getHex(),
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });

        const group = new THREE.Group();
        const bodyMesh = new THREE.Mesh(keyBodyGeo, bodyMat);
        const cornerLines = new LineSegments2(cornerGeo, cornerMat);
        const innerLines = new LineSegments2(innerGeo, innerMat);
        group.add(bodyMesh, cornerLines, innerLines);

        const px = startX + 2 * c;
        const pz = startZ + 2 * r;
        group.position.set(px, 0, pz);
        group.scale.set(1, 0.02, 1);
        scene.add(group);

        const socketLines = new LineSegments2(socketGeo, socketMat);
        socketLines.position.set(px, 0, pz);
        scene.add(socketLines);

        const padMesh = new THREE.Mesh(baseQuadGeo, padMat);
        padMesh.rotation.x = -Math.PI / 2;
        padMesh.position.set(px, 0.006, pz);
        scene.add(padMesh);

        keyGroups.push(group);
        padMeshes.push(padMesh);
        socketMeshes.push(socketLines);
        keyPosX[idx] = px;
        keyPosZ[idx] = pz;
        bodyMats.push(bodyMat);
        cornerMats.push(cornerMat);
        innerMats.push(innerMat);
        socketMats.push(socketMat);
        padMats.push(padMat);
      }
    }

    // Twinkling intersection dots (3 size buckets matching reference)
    const buckets: number[][] = [[], [], []];
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 21; c++) {
        const px = 2 * c - 20;
        const pz = 2 * r - 12;
        const col = sampleRamp((r + c) / 32, COLOR_RAMP);
        const nx = (c - 10) / 10;
        const nz = (r - 6) / 6;
        const dist = Math.min(1, Math.hypot(nx, nz));
        const weight = 1 - smoothstep(clamp01((dist - RADIAL_FADE_START) / (1 - RADIAL_FADE_START)));
        const rand = Math.random();
        const bIdx = rand < 0.55 ? 0 : rand < 0.85 ? 1 : 2;
        buckets[bIdx].push(
          px, 0.015, pz,
          col.r * weight, col.g * weight, col.b * weight,
          Math.random(), 0.5 + 0.8 * Math.random()
        );
      }
    }

    const dotSizes = [3.2, 5.2, 8.0];
    const dotGeos: THREE.BufferGeometry[] = [];
    const dotMats: THREE.ShaderMaterial[] = [];

    buckets.forEach((arr, bIdx) => {
      if (!arr.length) return;
      const count = arr.length / 8;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const phase = new Float32Array(count);
      const speed = new Float32Array(count);

      for (let i = 0, p3 = 0, p1 = 0; i < arr.length; i += 8, p3 += 3, p1++) {
        pos[p3] = arr[i];
        pos[p3 + 1] = arr[i + 1];
        pos[p3 + 2] = arr[i + 2];
        col[p3] = arr[i + 3];
        col[p3 + 1] = arr[i + 4];
        col[p3 + 2] = arr[i + 5];
        phase[p1] = arr[i + 6];
        speed[p1] = arr[i + 7];
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
      geo.setAttribute('speed', new THREE.BufferAttribute(speed, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBaseSize: { value: dotSizes[bIdx] },
          uOpacity: { value: 0.72 },
        },
        vertexShader: `
          attribute vec3 color;
          attribute float phase;
          attribute float speed;
          uniform float uTime;
          uniform float uBaseSize;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vColor = color;
            float tw = 0.5 + 0.5 * sin(uTime * speed * 3.0 + phase * 6.28318);
            vTwinkle = tw;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = uBaseSize * (0.45 + 0.85 * tw);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vec2 d = gl_PointCoord - vec2(0.5);
            if (dot(d, d) > 0.25) discard;
            gl_FragColor = vec4(vColor, uOpacity * (0.35 + 0.65 * vTwinkle));
          }
        `,
        transparent: true,
        depthWrite: false,
      });

      scene.add(new THREE.Points(geo, mat));
      dotGeos.push(geo);
      dotMats.push(mat);
    });

    // Ambient floating lavender dust particles
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(660);
    for (let i = 0; i < 660; i++) {
      dustPos[i] = 46 * (Math.random() - 0.5);
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xc2a4ff,
      size: 2,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Scroll visibility & socket reveal progression
    let scrollProg = 0;
    let isActive = true;

    const handleScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 900;
      scrollProg = clamp01(y / (vh * 0.9));

      // Fade out cleanly near Tech Stack Portal & Contact so the portal shines unobstructed
      const portalEl = document.getElementById('techstack');
      const contactEl = document.getElementById('contact');
      let dim = false;
      if (portalEl) {
        const rect = portalEl.getBoundingClientRect();
        if (rect.top < vh * 0.6 && rect.bottom > vh * 0.25) dim = true;
        // Stop rendering keyboard completely while Arc Reactor chamber is in view (avoids dual-WebGL contention)
        isActive = !dim && rect.top > vh * 0.15;
      } else {
        isActive = y < vh * 6;
      }
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        if (rect.top < vh * 0.65) {
          dim = true;
          isActive = false;
        }
      }

      if (dim) {
        container.style.opacity = '0.08';
      } else if (y < vh * 0.95) {
        container.style.opacity = '1';
      } else {
        container.style.opacity = '0.38';
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Pointer tracking (dirty-flagged so raycasting only runs when mouse moves)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-9999, -9999);
    let pointerDirty = false;
    let cachedHit: THREE.Vector3 | null = null;
    let lastMoveTime = performance.now() - 2500; // Start immediately with graceful idle wave

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      pointerDirty = true;
      lastMoveTime = performance.now();
    };
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    const waveStart = new THREE.Vector3(startX, 0, startZ);
    const waveEnd = new THREE.Vector3(19, 0, 11);
    const wavePoint = new THREE.Vector3();
    const tempColor = new THREE.Color();

    let prevTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.1, (now - prevTime) / 1000);
      prevTime = now;

      const tSec = now / 1000;
      for (const m of dotMats) m.uniforms.uTime.value = tSec;

      const idle = prefersReducedMotion || now - lastMoveTime > 1800;
      let hitPoint: THREE.Vector3 | null = null;
      let useWave = idle;

      if (!idle) {
        if (pointerDirty) {
          pointerDirty = false;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObject(rayPlane);
          cachedHit = hits.length > 0 ? hits[0].point : null;
        }
        if (cachedHit) {
          hitPoint = cachedHit;
        } else {
          useWave = true;
        }
      }

      if (useWave || !hitPoint) {
        const cycle = ((now % 7000) / 7000) * 2;
        const p = cycle < 1 ? cycle : 2 - cycle;
        wavePoint.copy(waveStart).lerp(waveEnd, smoothstep(p));
        hitPoint = wavePoint;
      }

      const radius = useWave ? 6.0 : 2.35;
      const falloffPow = useWave ? 2.6 : 0.6;
      const socketBaseOpacity = Math.max(0.05, 0.16 * (1 - scrollProg * 0.25) + 0.08 * scrollProg);

      for (let i = 0; i < TOTAL_KEYS; i++) {
        const dist = Math.hypot(hitPoint.x - keyPosX[i], hitPoint.z - keyPosZ[i]) / 2;
        const norm = Math.max(0, Math.min(1, 1 - dist / radius));
        targetLift[i] = smoothstep(Math.pow(norm, falloffPow));

        const target = targetLift[i];
        const curr = currentLift[i];
        const next = curr + (target - curr) * (target > curr ? 0.22 : 0.12);
        currentLift[i] = next;

        const w = radialWeights[i];
        const scaleY = lerpNum(0.02, 1, next);
        keyGroups[i].scale.set(1, scaleY, 1);
        keyGroups[i].position.y = (scaleY * KEY_HEIGHT) / 2 + 0.1 * next;

        const cornerOp = smoothstep(clamp01((next - EDGE_RAMP[0]) / (EDGE_RAMP[1] - EDGE_RAMP[0]))) * w * 0.95;
        const innerOp = smoothstep(clamp01((next - INNER_RAMP[0]) / (INNER_RAMP[1] - INNER_RAMP[0]))) * w * 0.85;
        const bodyOp = smoothstep(Math.max(0, (next - 0.62) / 0.38)) * w * 0.92;
        const socketOp = lerpNum(socketBaseOpacity, 0.95, next) * w;
        const padOp = 0.42 * smoothstep(next) * w;

        // Skip rendering keys whose opacity is effectively zero (~70% draw call reduction)
        const keyVisible = cornerOp > 0.015 || innerOp > 0.015 || bodyOp > 0.015;
        keyGroups[i].visible = keyVisible;
        if (keyVisible) {
          cornerMats[i].opacity = cornerOp;
          innerMats[i].opacity = innerOp;
          bodyMats[i].opacity = bodyOp;
        }
        socketMeshes[i].visible = socketOp > 0.015;
        if (socketMeshes[i].visible) socketMats[i].opacity = socketOp;
        padMeshes[i].visible = padOp > 0.01;
        if (padMeshes[i].visible) padMats[i].opacity = padOp;

        // Subtle lavender/magenta color shift on sustained hover
        hoverHeat[i] = !useWave && next > 0.75 ? Math.min(25, hoverHeat[i] + dt) : Math.max(0, hoverHeat[i] - 2 * dt);
        if (hoverHeat[i] > 0.05) {
          const shiftedHue = (baseHue[i] + 0.09 * hoverHeat[i]) % 1;
          tempColor.setHSL(shiftedHue, baseSat[i], baseLight[i]);
          cornerMats[i].color.copy(tempColor);
          innerMats[i].color.copy(tempColor);
          bodyMats[i].emissive.copy(tempColor);
          socketMats[i].color.copy(tempColor);
          padMats[i].color.copy(tempColor);
        }
      }

      if (!prefersReducedMotion) {
        dustPoints.rotation.y += 0.00018;
      }

      renderer.render(scene, camera);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isActive) {
        prevTime = performance.now();
        return;
      }
      renderFrame(performance.now());
    };

    // Paint initial frame immediately
    renderFrame(performance.now());
    animate();

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateCamera(w, h);
      renderer.setSize(w, h);
      cornerMats.forEach((m) => m.resolution.set(w, h));
      innerMats.forEach((m) => m.resolution.set(w, h));
      socketMats.forEach((m) => m.resolution.set(w, h));
      handleScroll();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      keyBodyGeo.dispose();
      cornerGeo.dispose();
      innerGeo.dispose();
      socketGeo.dispose();
      baseQuadGeo.dispose();
      rayPlaneGeo.dispose();
      rayPlaneMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dotGeos.forEach((g) => g.dispose());
      dotMats.forEach((m) => m.dispose());
      bodyMats.forEach((m) => m.dispose());
      cornerMats.forEach((m) => m.dispose());
      innerMats.forEach((m) => m.dispose());
      socketMats.forEach((m) => m.dispose());
      padMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="keyboard-bg-canvas" aria-hidden="true" />;
}
