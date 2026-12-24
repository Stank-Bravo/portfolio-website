import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real-time Three.js 3D Mechanical Arc Reactor Machine
 * Layered machined dark-titanium & glowing lavender-plasma assemblies:
 * - Outer bolted chassis stator ring (24 lugs + hex bolts)
 * - Counter-rotating 36-tooth beveled ring gear
 * - 10 electromagnetic induction coil clamps with glowing windings
 * - 18-blade angled rotating turbine / impeller ring
 * - 12 interlocking aperture iris shutter plates (gentle breathing cycle)
 * - 24-tooth inner precision drive gear
 * - Glowing containment rings, core lattice & pulsing volumetric plasma heart
 * - Smooth 3D gimbal tilt tracking pointer position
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

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  return geo;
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x0b080c, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, width / Math.max(height, 1), 0.1, 120);
    camera.position.set(0, 0, 23.5);
    camera.lookAt(0, 0, 0);

    // ------------------------------------------------------------------
    // Studio Metallic Lighting Rig + Internal Plasma Core Light
    // ------------------------------------------------------------------
    scene.add(new THREE.AmbientLight(0x281b3d, 1.35));

    const keyLight = new THREE.DirectionalLight(0xefe6ff, 2.8);
    keyLight.position.set(-10, 14, 16);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfb8dff, 1.6);
    rimLight.position.set(12, -10, 10);
    scene.add(rimLight);

    const backRim = new THREE.DirectionalLight(0x7f40ff, 1.8);
    backRim.position.set(0, 6, -12);
    scene.add(backRim);

    const corePointLight = new THREE.PointLight(0xc2a4ff, 62, 26, 1.5);
    corePointLight.position.set(0, 0, 2.1);
    scene.add(corePointLight);

    // Track disposable resources cleanly
    const disposables: { dispose: () => void }[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // Shared machined metallic & glowing lavender-plasma materials
    const darkTitanium = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x241d31,
        metalness: 0.88,
        roughness: 0.34,
      })
    );
    const brushedSlate = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b304d,
        metalness: 0.84,
        roughness: 0.28,
      })
    );
    const brightAlloy = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7e6c9c,
        metalness: 0.92,
        roughness: 0.22,
      })
    );
    const plasmaGlow = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd9beff,
        transparent: true,
        opacity: 0.95,
      })
    );
    const plasmaAccent = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfb8dff,
        transparent: true,
        opacity: 0.85,
      })
    );
    const coilEmissive = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2a4ff,
        emissive: 0x9966ff,
        emissiveIntensity: 1.55,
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

    // Master gimbal reactor group positioned slightly behind center of the Tech Stack pyramid
    const reactorGroup = new THREE.Group();
    reactorGroup.position.set(0, -1.05, 0);
    scene.add(reactorGroup);

    // ------------------------------------------------------------------
    // Layer 0: Outer Bolted Stator Housing Ring (static structural shell)
    // ------------------------------------------------------------------
    const outerHousingGroup = new THREE.Group();
    outerHousingGroup.position.z = -1.2;
    reactorGroup.add(outerHousingGroup);

    const chassisGeo = trackGeo(new THREE.RingGeometry(8.2, 9.5, 96));
    const chassisRimGeo = trackGeo(new THREE.TorusGeometry(9.45, 0.22, 16, 96));
    const chassisInnerRimGeo = trackGeo(new THREE.TorusGeometry(8.22, 0.16, 16, 96));
    const chassisGlowGeo = trackGeo(new THREE.TorusGeometry(8.85, 0.045, 10, 96));

    outerHousingGroup.add(new THREE.Mesh(chassisGeo, darkTitanium));
    outerHousingGroup.add(new THREE.Mesh(chassisRimGeo, brushedSlate));
    outerHousingGroup.add(new THREE.Mesh(chassisInnerRimGeo, brushedSlate));
    const outerTrimRing = new THREE.Mesh(chassisGlowGeo, coilEmissive);
    outerTrimRing.position.z = 0.14;
    outerHousingGroup.add(outerTrimRing);

    // 24 perimeter mounting lugs & hex bolts around the outer housing
    const lugGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.78, 0.42));
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 6));
    boltGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, brushedSlate);
      lug.position.set(Math.cos(a) * 8.92, Math.sin(a) * 8.92, 0.18);
      lug.rotation.z = a + Math.PI / 2;
      outerHousingGroup.add(lug);

      const bolt = new THREE.Mesh(boltGeo, brightAlloy);
      bolt.position.set(Math.cos(a) * 8.92, Math.sin(a) * 8.92, 0.42);
      outerHousingGroup.add(bolt);
    }

    // ------------------------------------------------------------------
    // Layer 1: Outer 36-Tooth Beveled Ring Gear (rotates slowly CW)
    // ------------------------------------------------------------------
    const outerGearGroup = new THREE.Group();
    outerGearGroup.position.z = -0.65;
    reactorGroup.add(outerGearGroup);

    const outerGearGeo = trackGeo(createRingGearGeometry(6.72, 7.55, 8.05, 36, 0.34, 0.04));
    outerGearGroup.add(new THREE.Mesh(outerGearGeo, brushedSlate));

    // Recessed accent teeth indicators on outer gear
    const markerGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.62, 0.08));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const m = new THREE.Mesh(markerGeo, i % 3 === 0 ? plasmaAccent : coilEmissive);
      m.position.set(Math.cos(a) * 7.16, Math.sin(a) * 7.16, 0.22);
      m.rotation.z = a + Math.PI / 2;
      outerGearGroup.add(m);
    }

    // ------------------------------------------------------------------
    // Layer 2: 10 Iconic Electromagnetic Induction Coil Clamps (static ring)
    // ------------------------------------------------------------------
    const coilArrayGroup = new THREE.Group();
    coilArrayGroup.position.z = 0.05;
    reactorGroup.add(coilArrayGroup);

    // Structural mounting ring beneath clamps
    const coilBaseGeo = trackGeo(new THREE.TorusGeometry(6.05, 0.28, 16, 80));
    coilArrayGroup.add(new THREE.Mesh(coilBaseGeo, darkTitanium));

    const clampBodyGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.55, 0.56));
    const clampCapGeo = trackGeo(new THREE.BoxGeometry(1.12, 0.22, 0.66));
    const windingGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.11, 0.62));
    const innerPinGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 12));

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
      const clamp = new THREE.Group();
      clamp.position.set(Math.cos(a) * 6.0, Math.sin(a) * 6.0, 0.18);
      clamp.rotation.z = a - Math.PI / 2;

      // Dark titanium housing block
      clamp.add(new THREE.Mesh(clampBodyGeo, darkTitanium));

      // Top & bottom machined retention caps
      const topCap = new THREE.Mesh(clampCapGeo, brightAlloy);
      topCap.position.y = 0.72;
      clamp.add(topCap);

      const botCap = new THREE.Mesh(clampCapGeo, brightAlloy);
      botCap.position.y = -0.72;
      clamp.add(botCap);

      // 5 glowing lavender-plasma electromagnetic coil windings
      for (let w = 0; w < 5; w++) {
        const wire = new THREE.Mesh(windingGeo, w === 2 ? plasmaGlow : coilEmissive);
        wire.position.y = -0.44 + w * 0.22;
        wire.position.z = 0.02;
        clamp.add(wire);
      }

      // Inner radial anchor pin
      const pin = new THREE.Mesh(innerPinGeo, brightAlloy);
      pin.position.set(0, -0.96, 0.05);
      clamp.add(pin);

      coilArrayGroup.add(clamp);
    }

    // Glowing plasma bus ring threading cleanly through the 10 coil clamps
    const busRingGeo = trackGeo(new THREE.TorusGeometry(6.0, 0.12, 14, 96));
    const busRing = new THREE.Mesh(busRingGeo, plasmaGlow);
    busRing.position.z = -0.05;
    coilArrayGroup.add(busRing);

    // ------------------------------------------------------------------
    // Layer 3: 18-Blade Rotating Mechanical Turbine / Impeller (CCW)
    // ------------------------------------------------------------------
    const turbineGroup = new THREE.Group();
    turbineGroup.position.z = -0.32;
    reactorGroup.add(turbineGroup);

    const turbineRimGeo = trackGeo(new THREE.TorusGeometry(5.15, 0.12, 12, 72));
    const turbineHubGeo = trackGeo(new THREE.TorusGeometry(3.85, 0.14, 12, 72));
    turbineGroup.add(new THREE.Mesh(turbineRimGeo, brushedSlate));
    turbineGroup.add(new THREE.Mesh(turbineHubGeo, brightAlloy));

    const vaneGeo = trackGeo(new THREE.BoxGeometry(0.18, 1.32, 0.36));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const vane = new THREE.Mesh(vaneGeo, bladeMat);
      vane.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0);
      vane.rotation.z = a + Math.PI / 2;
      vane.rotation.x = 0.42; // Pitched fan blade angle for true 3D depth!
      turbineGroup.add(vane);
    }

    // 6 glowing arc segments riding on the turbine rim
    const arcGeo = trackGeo(new THREE.TorusGeometry(5.15, 0.05, 8, 20, Math.PI * 0.14));
    for (let i = 0; i < 6; i++) {
      const arc = new THREE.Mesh(arcGeo, i % 2 === 0 ? plasmaGlow : plasmaAccent);
      arc.rotation.z = (i / 6) * Math.PI * 2;
      arc.position.z = 0.16;
      turbineGroup.add(arc);
    }

    // ------------------------------------------------------------------
    // Layer 4: 12 Interlocking Mechanical Aperture Iris Shutters (breathing + CW)
    // ------------------------------------------------------------------
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.25;
    reactorGroup.add(irisGroup);

    const irisBladeGeo = trackGeo(createIrisBladeGeometry());
    const irisPivots: THREE.Group[] = [];

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0);
      pivot.rotation.z = a + Math.PI * 0.72;

      const blade = new THREE.Mesh(irisBladeGeo, bladeMat);
      blade.position.z = (i % 3) * 0.015; // Slight Z-stack prevents z-fighting
      pivot.add(blade);

      // Thin glowing tip strip along each shutter blade
      const tipStripGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.56, 0.04));
      const tipStrip = new THREE.Mesh(tipStripGeo, i % 2 === 0 ? plasmaGlow : coilEmissive);
      tipStrip.position.set(0.16, 0.04, 0.14);
      pivot.add(tipStrip);

      irisGroup.add(pivot);
      irisPivots.push(pivot);
    }

    // ------------------------------------------------------------------
    // Layer 5: Inner 24-Tooth Precision Drive Gear (fast CCW)
    // ------------------------------------------------------------------
    const innerGearGroup = new THREE.Group();
    innerGearGroup.position.z = 0.02;
    reactorGroup.add(innerGearGroup);

    const innerGearGeo = trackGeo(createRingGearGeometry(1.92, 2.42, 2.75, 24, 0.24, 0.03));
    innerGearGroup.add(new THREE.Mesh(innerGearGeo, brightAlloy));

    const innerGlowGeo = trackGeo(new THREE.TorusGeometry(2.05, 0.055, 10, 64));
    const innerGlowRing = new THREE.Mesh(innerGlowGeo, plasmaGlow);
    innerGlowRing.position.z = 0.15;
    innerGearGroup.add(innerGlowRing);

    // ------------------------------------------------------------------
    // Layer 6: Stark-Style Glowing Core Lattice & Pulsing Plasma Heart
    // ------------------------------------------------------------------
    const coreGroup = new THREE.Group();
    coreGroup.position.z = 0.35;
    reactorGroup.add(coreGroup);

    // Central dark glowing core disc
    const coreDiscGeo = trackGeo(new THREE.CircleGeometry(1.92, 64));
    const coreDiscMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xb794f6,
        transparent: true,
        opacity: 0.42,
      })
    );
    const coreDisc = new THREE.Mesh(coreDiscGeo, coreDiscMat);
    coreDisc.position.z = -0.2;
    coreGroup.add(coreDisc);

    // Outer core containment bezel ring
    const coreRingGeo = trackGeo(new THREE.TorusGeometry(1.86, 0.11, 16, 64));
    coreGroup.add(new THREE.Mesh(coreRingGeo, brushedSlate));

    // Rotating inner containment tri-frame (echoing precision machined reactor core)
    const coreSpinner = new THREE.Group();
    coreSpinner.position.z = 0.08;
    coreGroup.add(coreSpinner);

    const triRingGeo = trackGeo(new THREE.TorusGeometry(1.22, 0.08, 12, 3));
    coreSpinner.add(new THREE.Mesh(triRingGeo, brushedSlate));

    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.85, 0.16));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, brightAlloy);
      spoke.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.02);
      spoke.rotation.z = a + Math.PI / 2;
      coreSpinner.add(spoke);
    }

    // Center bright plasma jewel
    const coreJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.46, 2));
    const coreJewelMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xece0ff,
      })
    );
    coreGroup.add(new THREE.Mesh(coreJewelGeo, coreJewelMat));

    // Volumetric glowing plasma sprite radiating from the reactor heart
    const glowTex = createCoreGlowTexture();
    disposables.push(glowTex);
    const glowMat = trackMat(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const glowSprite = new THREE.Sprite(glowMat);
    glowSprite.position.set(0, 0, 0.6);
    glowSprite.scale.set(11.5, 11.5, 1);
    coreGroup.add(glowSprite);

    // ------------------------------------------------------------------
    // Layer 7: Subtle Outer Precision Calibration Tick Ring (HUD framing)
    // ------------------------------------------------------------------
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
    const tickMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xc2a4ff,
        transparent: true,
        opacity: 0.34,
      })
    );
    hudRingGroup.add(new THREE.LineSegments(tickGeo, tickMat));

    // ------------------------------------------------------------------
    // Pointer 3D Gimbal Tilt + IntersectionObserver Render Loop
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

      // Smooth 3D mechanical gimbal tilt following mouse
      reactorGroup.rotation.y = pointer.x * 0.28;
      reactorGroup.rotation.x = pointer.y * 0.2 + 0.06;

      if (!prefersReducedMotion) {
        // Interlocking counter-rotating mechanical layers
        outerGearGroup.rotation.z = -tSec * 0.09;
        turbineGroup.rotation.z = tSec * 0.28;
        irisGroup.rotation.z = -tSec * 0.14;
        innerGearGroup.rotation.z = tSec * 0.45;
        coreSpinner.rotation.z = -tSec * 0.32;
        hudRingGroup.rotation.z = tSec * 0.03;

        // Subtle mechanical aperture iris breathing open/close
        const breath = 0.5 + 0.5 * Math.sin(tSec * 1.15);
        for (let i = 0; i < irisPivots.length; i++) {
          const base = (i / 12) * Math.PI * 2 + Math.PI * 0.72;
          irisPivots[i].rotation.z = base + (breath - 0.5) * 0.22;
        }

        // Core plasma pulse synced to aperture breathing
        const pulse = 1 + Math.sin(tSec * 2.3) * 0.08;
        glowSprite.scale.set(10.5 * pulse, 10.5 * pulse, 1);
        corePointLight.intensity = 44 + Math.sin(tSec * 2.3) * 10;
        coilEmissive.emissiveIntensity = 1.2 + Math.sin(tSec * 2.3) * 0.3;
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
