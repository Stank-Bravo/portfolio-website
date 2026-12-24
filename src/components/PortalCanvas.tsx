import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real-time Three.js 3D Mechanical Arc Reactor + Powered 3D Reactor Chamber
 * Everything lives inside one unified 3D WebGL perspective scene so moving the mouse
 * tilts the floor/ceiling energy grids, hexagonal back wall, sculpted 3D power cables,
 * traveling plasma pulses, AND the spinning Arc Reactor together in true 3D depth.
 */

function createRingGearGeometry(
  innerRadius: number,
  rootRadius: number,
  tipRadius: number,
  teeth: number,
  depth: number,
  bevelSize = 0.03
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.28;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.66;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * tipRadius, Math.sin(a2) * tipRadius);
    shape.lineTo(Math.cos(a3) * tipRadius, Math.sin(a3) * tipRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 64,
  });
  geo.center();
  return geo;
}

function createIrisBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.34);
  shape.lineTo(1.55, -0.46);
  shape.lineTo(1.75, 0.26);
  shape.lineTo(0.22, 0.42);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
}

function createCoreGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 6, 256, 256, 256);
    grad.addColorStop(0.0, 'rgba(255, 250, 255, 1.0)');
    grad.addColorStop(0.14, 'rgba(232, 206, 255, 0.92)');
    grad.addColorStop(0.32, 'rgba(194, 164, 255, 0.52)');
    grad.addColorStop(0.56, 'rgba(127, 64, 255, 0.22)');
    grad.addColorStop(0.78, 'rgba(251, 141, 255, 0.06)');
    grad.addColorStop(1.0, 'rgba(11, 8, 12, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Animated GLSL Shader for recessed 3D chamber energy floor/ceiling grids */
function createEnergyPlaneMaterial(isBackWall = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIsBack: { value: isBackWall ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uIsBack;

      float gridLine(vec2 p, float scale, float width) {
        vec2 g = abs(fract(p * scale - 0.5) - 0.5) / max(fwidth(p * scale), 0.001);
        float line = min(g.x, g.y);
        return 1.0 - min(line / width, 1.0);
      }

      void main() {
        vec2 coord = uIsBack > 0.5 ? vWorldPos.xy : vWorldPos.xz;
        float dist = length(uIsBack > 0.5 ? vWorldPos.xy : vec2(vWorldPos.x * 0.72, vWorldPos.z + 2.0));

        // Dual-scale crisp anti-aliased architectural energy grid
        float major = gridLine(coord, 0.34, 1.4);
        float minor = gridLine(coord, 1.36, 0.9);

        // Energy wave surging inward (floor/ceiling) or rippling outward (back wall)
        float wave = uIsBack > 0.5
          ? pow(0.5 + 0.5 * sin(dist * 0.85 - uTime * 2.1), 5.0)
          : pow(0.5 + 0.5 * sin(dist * 0.65 + uTime * 2.3), 4.0);

        float fade = uIsBack > 0.5
          ? smoothstep(29.0, 5.5, dist)
          : smoothstep(28.0, 2.0, dist);

        vec3 baseCol = vec3(0.45, 0.24, 0.92);
        vec3 pulseCol = vec3(0.84, 0.66, 1.0);
        vec3 pinkCol = vec3(0.98, 0.55, 1.0);

        vec3 gridCol = mix(baseCol, pulseCol, wave);
        gridCol = mix(gridCol, pinkCol, wave * 0.32);

        float intensity = (major * (0.42 + 0.58 * wave) + minor * (0.12 + 0.16 * wave));
        float alpha = intensity * fade * (uIsBack > 0.5 ? 0.58 : 0.78);

        // Subtle glowing node intersections on major grid
        vec2 cell = fract(coord * 0.34 - 0.5) - 0.5;
        float node = smoothstep(0.085, 0.01, length(cell));
        alpha += node * wave * fade * 0.45;
        gridCol += vec3(0.92, 0.78, 1.0) * node * wave * 0.4;

        gl_FragColor = vec4(gridCol, clamp(alpha, 0.0, 0.88));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function PortalCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x0b080c, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, width / Math.max(height, 1), 0.1, 140);
    camera.position.set(0, 0.4, 27.5);
    camera.lookAt(0, 0, -2);

    // ------------------------------------------------------------------
    // Lighting Rig
    // ------------------------------------------------------------------
    scene.add(new THREE.AmbientLight(0x281b3d, 1.4));

    const keyLight = new THREE.DirectionalLight(0xefe6ff, 2.8);
    keyLight.position.set(-12, 16, 18);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfb8dff, 1.7);
    rimLight.position.set(14, -10, 12);
    scene.add(rimLight);

    const backRim = new THREE.DirectionalLight(0x7f40ff, 2.0);
    backRim.position.set(0, 6, -14);
    scene.add(backRim);

    const corePointLight = new THREE.PointLight(0xc2a4ff, 48, 36, 1.35);
    corePointLight.position.set(0, 0, 2.2);
    scene.add(corePointLight);

    // Resource tracking for clean unmount disposal
    const disposables: { dispose: () => void }[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // Shared materials
    const darkTitanium = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x241d31, metalness: 0.88, roughness: 0.34 })
    );
    const brushedSlate = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b304d, metalness: 0.84, roughness: 0.28 })
    );
    const brightAlloy = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7e6c9c, metalness: 0.92, roughness: 0.22 })
    );
    const plasmaGlow = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xd9beff, transparent: true, opacity: 0.95 })
    );
    const plasmaAccent = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfb8dff, transparent: true, opacity: 0.86 })
    );
    const coilEmissive = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2a4ff,
        emissive: 0x9966ff,
        emissiveIntensity: 1.25,
        metalness: 0.35,
        roughness: 0.25,
      })
    );
    const bladeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2d233d,
        metalness: 0.9,
        roughness: 0.26,
        emissive: 0x3f1e78,
        emissiveIntensity: 0.28,
      })
    );

    // ------------------------------------------------------------------
    // 3D POWER CHAMBER GRIDS (Floor + Ceiling + Recessed Hex/Grid Back Wall)
    // ------------------------------------------------------------------
    const floorMat = trackMat(createEnergyPlaneMaterial(false));
    const ceilMat = trackMat(createEnergyPlaneMaterial(false));
    const backWallMat = trackMat(createEnergyPlaneMaterial(true));

    const planeGeo = trackGeo(new THREE.PlaneGeometry(66, 44));
    const floorGrid = new THREE.Mesh(planeGeo, floorMat);
    floorGrid.rotation.x = -Math.PI / 2;
    floorGrid.position.set(0, -10.8, -4);
    scene.add(floorGrid);

    const ceilGrid = new THREE.Mesh(planeGeo, ceilMat);
    ceilGrid.rotation.x = Math.PI / 2;
    ceilGrid.position.set(0, 10.8, -4);
    scene.add(ceilGrid);

    const backWallGeo = trackGeo(new THREE.PlaneGeometry(66, 36));
    const backWall = new THREE.Mesh(backWallGeo, backWallMat);
    backWall.position.set(0, 0, -9.5);
    scene.add(backWall);

    // Subtle floating ambient chamber energy motes
    const moteCount = 120;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 44;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      motePos[i * 3 + 2] = -8 + Math.random() * 14;
    }
    const moteGeo = trackGeo(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xc2a4ff,
        size: 0.16,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // ------------------------------------------------------------------
    // 3D MECHANICAL ARC REACTOR (dead-center at 0, 0, 0)
    // ------------------------------------------------------------------
    const reactorGroup = new THREE.Group();
    scene.add(reactorGroup);

    // Layer 0: Outer bolted stator housing ring
    const outerHousingGroup = new THREE.Group();
    outerHousingGroup.position.z = -1.2;
    reactorGroup.add(outerHousingGroup);

    outerHousingGroup.add(new THREE.Mesh(trackGeo(new THREE.RingGeometry(8.2, 9.5, 96)), darkTitanium));
    outerHousingGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(9.45, 0.22, 16, 96)), brushedSlate));
    outerHousingGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(8.22, 0.16, 16, 96)), brushedSlate));
    const outerTrimRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(8.85, 0.045, 10, 96)), coilEmissive);
    outerTrimRing.position.z = 0.14;
    outerHousingGroup.add(outerTrimRing);

    const lugGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.78, 0.42));
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 6));
    boltGeo.rotateX(Math.PI / 2);
    const dummy = new THREE.Object3D();

    const lugsInst = new THREE.InstancedMesh(lugGeo, brushedSlate, 24);
    const boltsInst = new THREE.InstancedMesh(boltGeo, brightAlloy, 24);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 8.92, Math.sin(a) * 8.92, 0.18);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      lugsInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(Math.cos(a) * 8.92, Math.sin(a) * 8.92, 0.42);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      boltsInst.setMatrixAt(i, dummy.matrix);
    }
    lugsInst.instanceMatrix.needsUpdate = true;
    boltsInst.instanceMatrix.needsUpdate = true;
    outerHousingGroup.add(lugsInst, boltsInst);

    // Layer 1: Outer 36-tooth beveled ring gear
    const outerGearGroup = new THREE.Group();
    outerGearGroup.position.z = -0.65;
    reactorGroup.add(outerGearGroup);
    outerGearGroup.add(new THREE.Mesh(trackGeo(createRingGearGeometry(6.72, 7.55, 8.05, 36, 0.34, 0.04)), brushedSlate));
    const markerGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.62, 0.08));
    const markersCoil = new THREE.InstancedMesh(markerGeo, coilEmissive, 8);
    const markersAccent = new THREE.InstancedMesh(markerGeo, plasmaAccent, 4);
    let mCi = 0;
    let mAi = 0;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 7.16, Math.sin(a) * 7.16, 0.22);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      if (i % 3 === 0) markersAccent.setMatrixAt(mAi++, dummy.matrix);
      else markersCoil.setMatrixAt(mCi++, dummy.matrix);
    }
    markersCoil.instanceMatrix.needsUpdate = true;
    markersAccent.instanceMatrix.needsUpdate = true;
    outerGearGroup.add(markersCoil, markersAccent);

    // Layer 2: 10 Electromagnetic induction coil clamps
    const coilArrayGroup = new THREE.Group();
    coilArrayGroup.position.z = 0.05;
    reactorGroup.add(coilArrayGroup);
    coilArrayGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.05, 0.28, 16, 80)), darkTitanium));

    // Instanced 10 electromagnetic induction coil clamps (100+ parts -> 5 draw calls!)
    const clampBodyGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.55, 0.56));
    const clampCapGeo = trackGeo(new THREE.BoxGeometry(1.12, 0.22, 0.66));
    const windingGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.11, 0.62));
    const innerPinGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 12));

    const clampBodies = new THREE.InstancedMesh(clampBodyGeo, darkTitanium, 10);
    const clampCaps = new THREE.InstancedMesh(clampCapGeo, brightAlloy, 20);
    const clampCoils = new THREE.InstancedMesh(windingGeo, coilEmissive, 40);
    const clampMidCoils = new THREE.InstancedMesh(windingGeo, plasmaGlow, 10);
    const clampPins = new THREE.InstancedMesh(innerPinGeo, brightAlloy, 10);

    const parentM = new THREE.Matrix4();
    const localM = new THREE.Matrix4();
    const eulerTmp = new THREE.Euler();
    const qTmp = new THREE.Quaternion();
    const scaleOne = new THREE.Vector3(1, 1, 1);
    const posTmp = new THREE.Vector3();

    let capIdx = 0;
    let coilIdx = 0;
    let midIdx = 0;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
      eulerTmp.set(0, 0, a - Math.PI / 2);
      qTmp.setFromEuler(eulerTmp);
      posTmp.set(Math.cos(a) * 6.0, Math.sin(a) * 6.0, 0.18);
      parentM.compose(posTmp, qTmp, scaleOne);
      clampBodies.setMatrixAt(i, parentM);

      [0.72, -0.72].forEach((yy) => {
        localM.makeTranslation(0, yy, 0).premultiply(parentM);
        clampCaps.setMatrixAt(capIdx++, localM);
      });

      for (let w = 0; w < 5; w++) {
        localM.makeTranslation(0, -0.44 + w * 0.22, 0.02).premultiply(parentM);
        if (w === 2) clampMidCoils.setMatrixAt(midIdx++, localM);
        else clampCoils.setMatrixAt(coilIdx++, localM);
      }

      localM.makeTranslation(0, -0.96, 0.05).premultiply(parentM);
      clampPins.setMatrixAt(i, localM);
    }
    [clampBodies, clampCaps, clampCoils, clampMidCoils, clampPins].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      coilArrayGroup.add(im);
    });
    const busRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.0, 0.12, 14, 96)), plasmaGlow);
    busRing.position.z = -0.05;
    coilArrayGroup.add(busRing);

    // Layer 3: 18-blade rotating turbine ring
    const turbineGroup = new THREE.Group();
    turbineGroup.position.z = -0.32;
    reactorGroup.add(turbineGroup);
    turbineGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(5.15, 0.12, 12, 72)), brushedSlate));
    turbineGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.85, 0.14, 12, 72)), brightAlloy));
    const vaneGeo = trackGeo(new THREE.BoxGeometry(0.18, 1.32, 0.36));
    const vanesInst = new THREE.InstancedMesh(vaneGeo, bladeMat, 18);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0);
      dummy.rotation.set(0.42, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      vanesInst.setMatrixAt(i, dummy.matrix);
    }
    vanesInst.instanceMatrix.needsUpdate = true;
    turbineGroup.add(vanesInst);
    const arcGeo = trackGeo(new THREE.TorusGeometry(5.15, 0.05, 8, 20, Math.PI * 0.14));
    for (let i = 0; i < 6; i++) {
      const arc = new THREE.Mesh(arcGeo, i % 2 === 0 ? plasmaGlow : plasmaAccent);
      arc.rotation.z = (i / 6) * Math.PI * 2;
      arc.position.z = 0.16;
      turbineGroup.add(arc);
    }

    // Layer 4: 12 interlocking breathing iris shutter plates
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.25;
    reactorGroup.add(irisGroup);
    const irisBladeGeo = trackGeo(createIrisBladeGeometry());
    const tipStripGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.56, 0.04));
    const irisPivots: THREE.Group[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0);
      pivot.rotation.z = a + Math.PI * 0.72;
      const blade = new THREE.Mesh(irisBladeGeo, bladeMat);
      blade.position.z = (i % 3) * 0.015;
      pivot.add(blade);
      const tipStrip = new THREE.Mesh(tipStripGeo, i % 2 === 0 ? plasmaGlow : coilEmissive);
      tipStrip.position.set(0.16, 0.04, 0.14);
      pivot.add(tipStrip);
      irisGroup.add(pivot);
      irisPivots.push(pivot);
    }

    // Layer 5: Inner 24-tooth precision drive gear
    const innerGearGroup = new THREE.Group();
    innerGearGroup.position.z = 0.02;
    reactorGroup.add(innerGearGroup);
    innerGearGroup.add(new THREE.Mesh(trackGeo(createRingGearGeometry(1.92, 2.42, 2.75, 24, 0.24, 0.03)), brightAlloy));
    const innerGlowRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.05, 0.055, 10, 64)), plasmaGlow);
    innerGlowRing.position.z = 0.15;
    innerGearGroup.add(innerGlowRing);

    // Layer 6: Core lattice & plasma heart
    const coreGroup = new THREE.Group();
    coreGroup.position.z = 0.35;
    reactorGroup.add(coreGroup);
    const coreDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.92, 64)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xb794f6, transparent: true, opacity: 0.48 }))
    );
    coreDisc.position.z = -0.2;
    coreGroup.add(coreDisc);
    coreGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.86, 0.11, 16, 64)), brushedSlate));

    const coreSpinner = new THREE.Group();
    coreSpinner.position.z = 0.08;
    coreGroup.add(coreSpinner);
    coreSpinner.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.22, 0.08, 12, 3)), brushedSlate));
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.85, 0.16));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, brightAlloy);
      spoke.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.02);
      spoke.rotation.z = a + Math.PI / 2;
      coreSpinner.add(spoke);
    }
    coreGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.46, 2)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xefe2ff }))
      )
    );

    const glowTex = createCoreGlowTexture();
    disposables.push(glowTex);
    const glowSprite = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    glowSprite.position.set(0, 0, 0.6);
    glowSprite.scale.set(10.8, 10.8, 1);
    coreGroup.add(glowSprite);

    // Outer calibration tick ring
    const hudRingGroup = new THREE.Group();
    hudRingGroup.position.z = -1.4;
    reactorGroup.add(hudRingGroup);
    const tickVerts: number[] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const rIn = i % 6 === 0 ? 10.1 : 10.35;
      const rOut = i % 6 === 0 ? 10.95 : 10.72;
      tickVerts.push(Math.cos(a) * rIn, Math.sin(a) * rIn, 0, Math.cos(a) * rOut, Math.sin(a) * rOut, 0);
    }
    const tickGeo = trackGeo(new THREE.BufferGeometry());
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickVerts, 3));
    hudRingGroup.add(
      new THREE.LineSegments(
        tickGeo,
        trackMat(new THREE.LineBasicMaterial({ color: 0xc2a4ff, transparent: true, opacity: 0.34 }))
      )
    );

    // ------------------------------------------------------------------
    // Unified 3D Camera Parallax + Animation Loop
    // ------------------------------------------------------------------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const renderAt = (tSec: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Move the actual 3D PerspectiveCamera so grids + 3D cables + reactor all shift together!
      camera.position.x = pointer.x * 3.8;
      camera.position.y = 0.35 - pointer.y * 2.1;
      camera.lookAt(pointer.x * 0.4, -pointer.y * 0.25, -2.2);

      // Subtle gimbal accent on the reactor machine
      reactorGroup.rotation.y = pointer.x * 0.14;
      reactorGroup.rotation.x = pointer.y * 0.1;

      floorMat.uniforms.uTime.value = tSec;
      ceilMat.uniforms.uTime.value = tSec;
      backWallMat.uniforms.uTime.value = tSec;

      if (!prefersReducedMotion) {
        outerGearGroup.rotation.z = -tSec * 0.09;
        turbineGroup.rotation.z = tSec * 0.28;
        irisGroup.rotation.z = -tSec * 0.14;
        innerGearGroup.rotation.z = tSec * 0.45;
        coreSpinner.rotation.z = -tSec * 0.32;
        hudRingGroup.rotation.z = tSec * 0.03;
        motes.rotation.z = tSec * 0.015;

        const breath = 0.5 + 0.5 * Math.sin(tSec * 1.15);
        for (let i = 0; i < irisPivots.length; i++) {
          const base = (i / 12) * Math.PI * 2 + Math.PI * 0.72;
          irisPivots[i].rotation.z = base + (breath - 0.5) * 0.22;
        }

        const pulse = 1 + Math.sin(tSec * 2.3) * 0.08;
        glowSprite.scale.set(10.8 * pulse, 10.8 * pulse, 1);
        corePointLight.intensity = 46 + Math.sin(tSec * 2.3) * 12;
        coilEmissive.emissiveIntensity = 1.2 + Math.sin(tSec * 2.3) * 0.32;
      }

      renderer.render(scene, camera);
    };

    renderAt(0);

    let rafId = 0;
    let isVisible = false;
    const startTime = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !prefersReducedMotion && !rafId) {
          const tick = (now: number) => {
            if (!isVisible) {
              rafId = 0;
              return;
            }
            renderAt((now - startTime) / 1000);
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '260px 0px' }
    );
    observer.observe(container);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderAt((performance.now() - startTime) / 1000);
    };
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('resize', onResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="portal-canvas-wrap" aria-hidden="true" />;
}
