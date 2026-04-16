import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import 'three';

const AGRICULTURE_DATA = [
  { name: 'Riz', production: '3.2M', color: 0xf5deb3, position: [-1.2, 1.2, 0] },
  { name: 'Manioc', production: '2.8M', color: 0xdaa520, position: [1.2, 1.2, 0] },
  { name: 'Mais', production: '1.9M', color: 0xffd700, position: [-1.2, 0, 0] },
  { name: 'Patate Douce', production: '1.2M', color: 0xd2691e, position: [1.2, 0, 0] },
  { name: 'Haricots', production: '0.8M', color: 0x228b22, position: [-1.2, -1.2, 0] },
  { name: 'Arachides', production: '0.6M', color: 0xcd853f, position: [1.2, -1.2, 0] },
];

const DataCube = ({ isActive, onBack }) => {
  const containerRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030508');
    scene.fog = new THREE.FogExp2(0x030508, 0.008);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      1.2, 0.4, 0.85
    );
    bloomPass.threshold = 0.15;
    bloomPass.strength = 0.5;
    bloomPass.radius = 0.6;

    const composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.8;
    controls.enablePan = false;
    controls.minDistance = 6;
    controls.maxDistance = 20;

    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x4facfe, 1.5, 25);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x43e97b, 1.2, 25);
    pointLight2.position.set(-5, -3, 5);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xf093fb, 0.8, 25);
    pointLight3.position.set(0, 5, -5);
    scene.add(pointLight3);

    const cubeGroup = new THREE.Group();
    scene.add(cubeGroup);

    const mainSize = 3.5;
    const boxGeometry = new THREE.BoxGeometry(mainSize, mainSize, mainSize);
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1a3a2a,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      ior: 1.5,
      side: THREE.DoubleSide
    });
    const mainCube = new THREE.Mesh(boxGeometry, glassMaterial);
    cubeGroup.add(mainCube);

    const edgesGeometry = new THREE.EdgesGeometry(boxGeometry);
    const edgesMaterial = new THREE.LineBasicMaterial({ 
      color: 0x2ecc71,
      transparent: true,
      opacity: 0.8
    });
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    cubeGroup.add(edges);

    const edgeBarsMaterial = new THREE.MeshStandardMaterial({
      color: 0x27ae60,
      emissive: new THREE.Color(0x0d3d1d),
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.8
    });

    const borderThickness = 0.06;
    const addEdgeBars = () => {
      const barLength = mainSize;
      const barW = borderThickness * 1.5;
      const barH = borderThickness * 1.5;

      const positions = [
        { pos: [0, -mainSize/2, -mainSize/2], rot: [0, 0, 0], scale: [barLength, barH, barW] },
        { pos: [0, mainSize/2, -mainSize/2], rot: [0, 0, 0], scale: [barLength, barH, barW] },
        { pos: [0, -mainSize/2, mainSize/2], rot: [0, 0, 0], scale: [barLength, barH, barW] },
        { pos: [0, mainSize/2, mainSize/2], rot: [0, 0, 0], scale: [barLength, barH, barW] },
        { pos: [-mainSize/2, 0, -mainSize/2], rot: [0, 0, Math.PI/2], scale: [barLength, barH, barW] },
        { pos: [mainSize/2, 0, -mainSize/2], rot: [0, 0, Math.PI/2], scale: [barLength, barH, barW] },
        { pos: [-mainSize/2, 0, mainSize/2], rot: [0, 0, Math.PI/2], scale: [barLength, barH, barW] },
        { pos: [mainSize/2, 0, mainSize/2], rot: [0, 0, Math.PI/2], scale: [barLength, barH, barW] },
        { pos: [-mainSize/2, -mainSize/2, 0], rot: [Math.PI/2, 0, 0], scale: [barW, barLength, barH] },
        { pos: [mainSize/2, -mainSize/2, 0], rot: [Math.PI/2, 0, 0], scale: [barW, barLength, barH] },
        { pos: [-mainSize/2, mainSize/2, 0], rot: [Math.PI/2, 0, 0], scale: [barW, barLength, barH] },
        { pos: [mainSize/2, mainSize/2, 0], rot: [Math.PI/2, 0, 0], scale: [barW, barLength, barH] },
      ];

      positions.forEach(p => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(...p.scale), edgeBarsMaterial.clone());
        bar.position.set(p.pos[0], p.pos[1], p.pos[2]);
        bar.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
        cubeGroup.add(bar);
      });
    };
    addEdgeBars();

    const partitionGroup = new THREE.Group();
    const gridMaterial1 = new THREE.LineBasicMaterial({ color: 0x00ff88 });
    const gridMaterial2 = new THREE.LineBasicMaterial({ color: 0x00cc66 });

    const offset = mainSize / 2 + 0.015;
    const addGridOnFace = (center, up, right) => {
      const steps = 5;
      const stepSize = mainSize / steps;

      for (let i = -steps/2; i <= steps/2; i++) {
        const linePoints = [];
        const start = center.clone().add(up.clone().multiplyScalar(i * stepSize)).add(right.clone().multiplyScalar(-mainSize/2));
        const end = center.clone().add(up.clone().multiplyScalar(i * stepSize)).add(right.clone().multiplyScalar(mainSize/2));
        linePoints.push(start, end);

        const geometry = new THREE.BufferGeometry().setFromPoints(linePoints);
        const line = new THREE.Line(geometry, i % 2 === 0 ? gridMaterial1 : gridMaterial2);
        partitionGroup.add(line);
      }
      for (let i = -steps/2; i <= steps/2; i++) {
        const linePoints = [];
        const start = center.clone().add(right.clone().multiplyScalar(i * stepSize)).add(up.clone().multiplyScalar(-mainSize/2));
        const end = center.clone().add(right.clone().multiplyScalar(i * stepSize)).add(up.clone().multiplyScalar(mainSize/2));
        linePoints.push(start, end);

        const geometry = new THREE.BufferGeometry().setFromPoints(linePoints);
        const line = new THREE.Line(geometry, i % 2 === 0 ? gridMaterial2 : gridMaterial1);
        partitionGroup.add(line);
      }
    };

    const faces = [
      { pos: new THREE.Vector3(0, 0, offset), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(1, 0, 0) },
      { pos: new THREE.Vector3(0, 0, -offset), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(-1, 0, 0) },
      { pos: new THREE.Vector3(offset, 0, 0), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(0, 0, -1) },
      { pos: new THREE.Vector3(-offset, 0, 0), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(0, 0, 1) },
      { pos: new THREE.Vector3(0, offset, 0), up: new THREE.Vector3(0, 0, -1), right: new THREE.Vector3(1, 0, 0) },
      { pos: new THREE.Vector3(0, -offset, 0), up: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(1, 0, 0) },
    ];

    faces.forEach(f => addGridOnFace(f.pos, f.up.clone().normalize(), f.right.clone().normalize()));
    cubeGroup.add(partitionGroup);

    const dataCubes = [];
    AGRICULTURE_DATA.forEach((data, index) => {
      const cubeMat = new THREE.MeshStandardMaterial({
        color: data.color,
        emissive: new THREE.Color(data.color),
        emissiveIntensity: 0.3,
        roughness: 0.3,
        metalness: 0.2,
        transparent: true,
        opacity: 0.9
      });

      const cubeGeom = new THREE.BoxGeometry(0.7, 0.7, 0.7);
      const dataCube = new THREE.Mesh(cubeGeom, cubeMat);
      dataCube.position.set(...data.position);
      cubeGroup.add(dataCube);
      dataCubes.push({ mesh: dataCube, baseY: data.position[1], index });
    });

    const cornerMat = new THREE.MeshStandardMaterial({
      color: 0x2ecc71,
      emissive: new THREE.Color(0x0d3d1d),
      roughness: 0.2,
      metalness: 0.3
    });

    const corners = [
      [-mainSize/2, -mainSize/2, -mainSize/2], [mainSize/2, -mainSize/2, -mainSize/2],
      [-mainSize/2, mainSize/2, -mainSize/2], [mainSize/2, mainSize/2, -mainSize/2],
      [-mainSize/2, -mainSize/2, mainSize/2], [mainSize/2, -mainSize/2, mainSize/2],
      [-mainSize/2, mainSize/2, mainSize/2], [mainSize/2, mainSize/2, mainSize/2]
    ];

    corners.forEach(pos => {
      const cornerCube = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), cornerMat);
      cornerCube.position.set(pos[0], pos[1], pos[2]);
      cubeGroup.add(cornerCube);
    });

    scene.add(cubeGroup);

    const particleCount = 1500;
    const particlesGeom = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    const colorArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const r = 12 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      posArray[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      posArray[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      posArray[i * 3 + 2] = r * Math.cos(phi);

      const hue = 0.3 + Math.random() * 0.15;
      const color = new THREE.Color().setHSL(hue, 0.7, 0.5 + Math.random() * 0.3);
      colorArray[i * 3] = color.r;
      colorArray[i * 3 + 1] = color.g;
      colorArray[i * 3 + 2] = color.b;
    }

    particlesGeom.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeom.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const particles = new THREE.Points(particlesGeom, particlesMat);
    scene.add(particles);

    const starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      transparent: true,
      blending: THREE.AdditiveBlending
    });

    const starsPos = [];
    for (let i = 0; i < 100; i++) {
      starsPos.push(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50
      );
    }

    const starsGeom = new THREE.BufferGeometry();
    starsGeom.setAttribute('position', new THREE.Float32BufferAttribute(starsPos, 3));
    const stars = new THREE.Points(starsGeom, starsMat);
    scene.add(stars);

    const animate = () => {
      if (!isActive) return;

      const elapsedTime = performance.now() * 0.001;
      controls.update();

      partitionGroup.rotation.y = Math.sin(elapsedTime * 0.08) * 0.04;
      partitionGroup.rotation.x = Math.sin(elapsedTime * 0.06) * 0.02;

      dataCubes.forEach((dc, i) => {
        const offset = i * 0.5;
        dc.mesh.position.y = dc.baseY + Math.sin(elapsedTime * 1.5 + offset) * 0.15;
        dc.mesh.rotation.y = elapsedTime * 0.5 + offset;
      });

      particles.rotation.y += 0.00015;
      stars.rotation.y += 0.00008;

      composer.render();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    setTimeout(() => {
      controls.autoRotate = true;
    }, 800);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div
      className={`fixed inset-0 z-[55] transition-opacity duration-700 ${
        isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="gradient-overlay" />

      <div className="absolute top-7 left-1/2 -translate-x-1/2 z-[55] text-center">
        <h1 className="font-cormorant text-white/95 text-[clamp(1.5rem,3.5vw,2.2rem)] font-light tracking-[0.3em] uppercase">
          Données Agricoles
        </h1>
        <p className="text-[#2ecc71]/70 text-xs tracking-[0.4em] mt-1">Madagascar · DataWarehouse</p>
      </div>

      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[55] flex flex-wrap justify-center max-w-3xl gap-3 px-4">
        {AGRICULTURE_DATA.map((item, index) => (
          <div
            key={index}
            className="bg-[rgba(10,30,20,0.85)] border border-[rgba(46,204,113,0.3)] px-4 py-2 rounded-full backdrop-blur-xl"
          >
            <span className="text-white/90 text-xs tracking-[0.1em]">
              <span style={{ color: '#' + item.color.toString(16).padStart(6, '0') }}>●</span> {item.name} · {item.production}t
            </span>
          </div>
        ))}
      </div>

      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default DataCube;