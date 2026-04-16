// App.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import MadagascarMap from './components/MadagascarMap';
import DataCube from './components/DataCube';
import './App.css';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [currentState, setCurrentState] = useState('globe'); // 'globe', 'transition', 'map'
  const [coords, setCoords] = useState({ lat: 0, lon: 0 });
  const [showHint, setShowHint] = useState(true);
  const [showExploreBtn, setShowExploreBtn] = useState(true);
  const [mapActive, setMapActive] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [dataCubeActive, setDataCubeActive] = useState(false);

  // Refs pour Three.js
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const earthPivotRef = useRef(null);
  const cloudMeshRef = useRef(null);
  const madGlowRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Refs pour l'état de l'interaction
  const stateRef = useRef({
    isDragging: false,
    prevX: 0,
    prevY: 0,
    rotX: -0.2,
    rotY: 1.2,
    targetRotX: -0.2,
    targetRotY: 1.2,
    zoom: 4.2,
    targetZoom: 4.2,
    autoRotEnabled: true,
    autoRotSpeed: 0.0008,
    autoRotTimer: null,
    lastTouchDistance: 0,
  });

  const texturesRef = useRef({
    diffuse: null,
    specular: null,
    normal: null,
    cloud: null,
    madagascar: null,
  });

  // Chargement des textures
  const loadTextures = useCallback(() => {
    const tl = new THREE.TextureLoader();
    let loadedCount = 0;
    const TOTAL = 4;

    const onTextureLoaded = () => {
      loadedCount++;
      if (loadedCount >= TOTAL) {
        setTimeout(() => setLoading(false), 400);
      }
    };

    texturesRef.current.diffuse = tl.load(
      'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
      onTextureLoaded
    );
    texturesRef.current.specular = tl.load(
      'https://threejs.org/examples/textures/planets/earth_specular_2048.jpg',
      onTextureLoaded
    );
    texturesRef.current.normal = tl.load(
      'https://threejs.org/examples/textures/planets/earth_normal_2048.jpg',
      onTextureLoaded
    );
    texturesRef.current.cloud = tl.load(
      'https://threejs.org/examples/textures/planets/earth_clouds_1024.png',
      onTextureLoaded
    );

    // Texture Madagascar
    tl.load(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Madagascar_%28orthographic_projection%29.svg/1024px-Madagascar_%28orthographic_projection%29.svg.png',
      (tex) => {
        texturesRef.current.madagascar = tex;
        tex.anisotropy = rendererRef.current?.capabilities.getMaxAnisotropy();
        createMadagascarOverlay(tex);
      }
    );
  }, []);

  // Création de l'overlay Madagascar
  const createMadagascarOverlay = useCallback((tex) => {
    if (!earthPivotRef.current) return;

    const madOverlay = new THREE.Mesh(
      new THREE.SphereGeometry(1.015, 128, 128),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const lat = (-18.7669 * Math.PI) / 180;
    const lon = (46.8691 * Math.PI) / 180;
    madOverlay.rotation.y = -lon;
    madOverlay.rotation.x = lat;
    earthPivotRef.current.add(madOverlay);

    const madGlow = new THREE.Mesh(
      new THREE.SphereGeometry(1.04, 64, 64),
      new THREE.MeshBasicMaterial({
        color: 0xff5533,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    madGlow.rotation.y = -lon;
    madGlow.rotation.x = lat;
    earthPivotRef.current.add(madGlow);
    madGlowRef.current = madGlow;
  }, []);

  // Initialisation de la scène Three.js
  useEffect(() => {
    if (!containerRef.current) return;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    camera.position.set(0, 0, 4.2);
    cameraRef.current = camera;

    // Lights
    const ambientLight = new THREE.AmbientLight(0x1a2840, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunLight.position.set(8, 3, 6);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x0a1530, 0.5);
    rimLight.position.set(-6, 1, -4);
    scene.add(rimLight);

    const atmoLight = new THREE.DirectionalLight(0x4477ff, 0.35);
    atmoLight.position.set(0, 8, 0);
    scene.add(atmoLight);

    // Earth Group
    const earthPivot = new THREE.Group();
    scene.add(earthPivot);
    earthPivotRef.current = earthPivot;

    loadTextures();

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [loadTextures]);

  // Création de la Terre après chargement des textures
  useEffect(() => {
    if (
      loading ||
      !earthPivotRef.current ||
      !texturesRef.current.diffuse ||
      !texturesRef.current.specular ||
      !texturesRef.current.normal ||
      !texturesRef.current.cloud
    )
      return;

    const earthPivot = earthPivotRef.current;
    const textures = texturesRef.current;

    // Earth mesh
    const earthMat = new THREE.MeshPhongMaterial({
      map: textures.diffuse,
      specularMap: textures.specular,
      specular: new THREE.Color(0x6688aa),
      shininess: 45,
      normalMap: textures.normal,
      normalScale: new THREE.Vector2(1.0, 1.0),
    });
    const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 128), earthMat);
    earthPivot.add(earthMesh);

    // Clouds
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.012, 96, 96),
      new THREE.MeshPhongMaterial({
        map: textures.cloud,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    earthPivot.add(cloudMesh);
    cloudMeshRef.current = cloudMesh;

    // Atmosphere layers
    const atmoMat = new THREE.MeshPhongMaterial({
      color: 0x3399ff,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    earthPivot.add(new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 64), atmoMat));

    const atmoMat2 = new THREE.MeshPhongMaterial({
      color: 0x2266dd,
      transparent: true,
      opacity: 0.05,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    earthPivot.add(new THREE.Mesh(new THREE.SphereGeometry(1.15, 64, 64), atmoMat2));

    const atmoMat3 = new THREE.MeshPhongMaterial({
      color: 0x1144aa,
      transparent: true,
      opacity: 0.03,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    earthPivot.add(new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 48), atmoMat3));
  }, [loading]);

  // Animation loop
  useEffect(() => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    const animate = () => {
      const state = stateRef.current;
      const now = performance.now();

      if (currentState === 'globe') {
        if (state.autoRotEnabled && !state.isDragging) {
          state.targetRotY += state.autoRotSpeed;
        }

        // Smooth interpolation
        state.rotX += (state.targetRotX - state.rotX) * 0.08;
        state.rotY += (state.targetRotY - state.rotY) * 0.08;
        state.zoom += (state.targetZoom - state.zoom) * 0.1;

        if (earthPivotRef.current) {
          earthPivotRef.current.rotation.x = state.rotX;
          earthPivotRef.current.rotation.y = state.rotY;
        }

        if (cloudMeshRef.current) {
          cloudMeshRef.current.rotation.y += 0.0005;
        }

        if (madGlowRef.current) {
          const pulse = 0.15 + Math.sin(now * 0.003) * 0.08;
          madGlowRef.current.material.opacity = pulse;
        }

        // Update coordinates display
        const centerLat = (-state.rotX * 180) / Math.PI;
        const centerLon = ((-state.rotY * 180) / Math.PI + 180) % 360 - 180;
        setCoords({
          lat: centerLat,
          lon: centerLon,
        });
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = state.zoom;
        cameraRef.current.lookAt(0, 0, 0);
      }

      rendererRef.current.render(sceneRef.current, cameraRef.current);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentState]);

  // Event handlers
  const handleMouseDown = useCallback(
    (e) => {
      if (e.button === 0 && currentState === 'globe') {
        const state = stateRef.current;
        state.isDragging = true;
        state.prevX = e.clientX;
        state.prevY = e.clientY;
        state.autoRotEnabled = false;
        if (state.autoRotTimer) clearTimeout(state.autoRotTimer);
      }
    },
    [currentState]
  );

  const handleMouseMove = useCallback(
    (e) => {
      const state = stateRef.current;
      if (!state.isDragging || currentState !== 'globe') return;

      const deltaX = e.clientX - state.prevX;
      const deltaY = e.clientY - state.prevY;

      state.targetRotY += deltaX * 0.005;
      state.targetRotX += deltaY * 0.004;
      state.targetRotX = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, state.targetRotX)
      );

      state.prevX = e.clientX;
      state.prevY = e.clientY;
    },
    [currentState]
  );

  const handleMouseUp = useCallback(() => {
    const state = stateRef.current;
    if (state.isDragging && currentState === 'globe') {
      state.isDragging = false;
      state.autoRotTimer = setTimeout(() => {
        if (!state.isDragging && currentState === 'globe') {
          state.autoRotEnabled = true;
        }
      }, 3000);
    }
  }, [currentState]);

  const handleWheel = useCallback(
    (e) => {
      if (currentState !== 'globe') return;
      e.preventDefault();

      const state = stateRef.current;
      state.targetZoom = Math.max(1.8, Math.min(7, state.targetZoom + e.deltaY * 0.003));
      state.autoRotEnabled = false;

      if (state.autoRotTimer) clearTimeout(state.autoRotTimer);
      state.autoRotTimer = setTimeout(() => {
        if (!state.isDragging && currentState === 'globe') {
          state.autoRotEnabled = true;
        }
      }, 2000);
    },
    [currentState]
  );

  const handleClick = useCallback(
    (e) => {
      if (currentState !== 'globe' || !rendererRef.current || !cameraRef.current || !earthPivotRef.current)
        return;

      const rect = rendererRef.current.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);

      const earthMesh = earthPivotRef.current.children.find(
        (child) => child.isMesh && child.material.map === texturesRef.current.diffuse
      );

      if (earthMesh) {
        const intersects = raycaster.intersectObject(earthMesh);
        if (intersects.length > 0) {
          const point = intersects[0].point;
          const lat = (Math.asin(point.y / 1) * 180) / Math.PI;
          const lon = (Math.atan2(point.z, point.x) * 180) / Math.PI;

          const isMadagascar = lat > -26 && lat < -11.5 && lon > 43 && lon < 51;
          if (isMadagascar) {
            navigateToMadagascar();
          }
        }
      }
    },
    [currentState]
  );

  const navigateToMadagascar = useCallback(() => {
    if (currentState !== 'globe') return;

    setIsZooming(true);
    setShowHint(false);
    setShowExploreBtn(false);

    const state = stateRef.current;
    state.autoRotEnabled = false;

    const targetLat = -18.7669;
    const targetLon = 46.8691;

    state.targetRotY = ((-targetLon + 90) * Math.PI) / 180;
    state.targetRotX = (-targetLat * Math.PI) / 180;
    state.targetZoom = 1.5;

    const startRotX = state.rotX;
    const startRotY = state.rotY;
    const startZoom = state.zoom;
    const startTime = performance.now();
    const duration = 1600;

    const animateTransition = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 4);

      state.rotX = startRotX + (state.targetRotX - startRotX) * ease;
      state.rotY = startRotY + (state.targetRotY - startRotY) * ease;
      state.zoom = startZoom + (state.targetZoom - startZoom) * ease;

      if (t < 1) {
        requestAnimationFrame(animateTransition);
      } else {
        setCurrentState('map');
        setMapActive(true);
        setIsZooming(false);
      }
    };

    requestAnimationFrame(animateTransition);
  }, [currentState]);

  const switchToGlobe = useCallback(() => {
    if (currentState === 'data') {
      setDataCubeActive(false);
      setMapActive(true);
      setCurrentState('map');
      return;
    }

    if (currentState !== 'map') return;

    setMapActive(false);
    setDataCubeActive(false);
    setShowExploreBtn(true);
    setShowHint(true);

    const state = stateRef.current;
    state.targetZoom = 4.2;
    state.targetRotX = -0.2;
    state.targetRotY = 1.2;
    state.autoRotEnabled = true;

    const startRotX = state.rotX;
    const startRotY = state.rotY;
    const startZoom = state.zoom;
    const startTime = performance.now();
    const duration = 800;

    const animateReturn = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 3);

      state.rotX = startRotX + (state.targetRotX - startRotX) * ease;
      state.rotY = startRotY + (state.targetRotY - startRotY) * ease;
      state.zoom = startZoom + (state.targetZoom - startZoom) * ease;

      if (t < 1) {
        requestAnimationFrame(animateReturn);
      } else {
        setCurrentState('globe');
      }
    };

    requestAnimationFrame(animateReturn);
  }, [currentState]);

  const navigateToData = useCallback(() => {
    if (currentState !== 'map') return;

    setCurrentState('data');
    setDataCubeActive(true);
  }, [currentState]);

  const handleResize = useCallback(() => {
    if (cameraRef.current && rendererRef.current) {
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Loader */}
      <div
        className={`fixed inset-0 bg-black flex flex-col items-center justify-center gap-6 z-50 transition-opacity duration-1000 ${
          loading ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="font-outfit text-white/35 text-xs tracking-[0.25em] uppercase">
          Chargement de la Terre
        </div>
        <div className="w-36 h-0.5 bg-white/8 rounded-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-300/80 to-transparent animate-loader" />
        </div>
      </div>

      {/* Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onClick={handleClick}
      />

      {/* Overlay Gradient */}
      <div className="fixed inset-0 bg-gradient-radial from-[rgba(5,15,35,0.2)] to-[rgba(0,0,0,0.5)] pointer-events-none z-5" />

      <MadagascarMap 
        isActive={mapActive} 
        onBack={switchToGlobe} 
      />

      {mapActive && (
        <>
          <button
            onClick={switchToGlobe}
            className="fixed top-7 left-7 z-50 font-cormorant text-white/95 text-sm tracking-[0.15em] bg-[rgba(10,30,50,0.85)] border border-[rgba(200,160,100,0.3)] py-3 px-6 rounded-full backdrop-blur-xl transition-all duration-300 hover:bg-[rgba(30,60,90,0.9)] hover:border-[rgba(255,200,140,0.5)] hover:scale-105 hover:shadow-[0_8px_25px_rgba(0,0,0,0.5)]"
          >
            ← Retour au Globe
          </button>
          <button
            onClick={navigateToData}
            className="fixed top-7 right-7 z-50 font-cormorant text-white/95 text-sm tracking-[0.15em] bg-[rgba(10,40,70,0.85)] border border-[rgba(100,180,255,0.3)] py-3 px-6 rounded-full backdrop-blur-xl transition-all duration-300 hover:bg-[rgba(20,60,100,0.9)] hover:border-[rgba(100,200,255,0.5)] hover:scale-105 hover:shadow-[0_4px_25px_rgba(0,0,0,0.5),0_0_20px_rgba(80,150,255,0.3)]"
          >
            📊 Données Agricoles
          </button>
        </>
      )}

      {dataCubeActive && (
        <button
          onClick={switchToGlobe}
          className="fixed top-7 left-7 z-[60] font-cormorant text-white/95 text-sm tracking-[0.15em] bg-[rgba(10,30,50,0.85)] border border-[rgba(100,180,255,0.3)] py-3 px-6 rounded-full backdrop-blur-xl transition-all duration-300 hover:bg-[rgba(20,50,100,0.9)] hover:border-[rgba(100,200,255,0.5)] hover:scale-105 hover:shadow-[0_4px_25px_rgba(0,0,0,0.5),0_0_20px_rgba(80,150,255,0.3)]"
        >
          ← Retour à la carte
        </button>
      )}

      <DataCube 
        isActive={dataCubeActive} 
      />

      {/* Explore Button */}
      <button
        onClick={navigateToMadagascar}
        className={`fixed bottom-7 right-7 font-outfit text-white/95 text-xs tracking-[0.2em] uppercase bg-gradient-to-br from-[rgba(20,40,80,0.8)] to-[rgba(10,25,60,0.9)] border border-orange-300/40 py-3.5 px-8 rounded-4xl cursor-pointer z-20 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.4),0_0_30px_rgba(255,120,0,0.2)] font-medium transition-all duration-400 hover:from-[rgba(30,60,100,0.9)] hover:to-[rgba(15,35,80,0.95)] hover:shadow-[0_6px_30px_rgba(0,0,0,0.5),0_0_50px_rgba(255,140,0,0.4)] hover:scale-104 hover:border-orange-200/70 ${
          showExploreBtn ? 'opacity-100' : 'opacity-0 pointer-events-none translate-y-4 scale-95'
        }`}
      >
        🌍 Explorer Madagascar
      </button>

      {/* Hint */}
      <div
        className={`fixed bottom-7 left-1/2 -translate-x-1/2 font-outfit text-white/40 text-[11px] tracking-[0.15em] uppercase bg-black/40 border border-white/10 py-2.5 px-5 rounded-3xl pointer-events-none z-20 backdrop-blur-md transition-opacity duration-600 ${
          showHint ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Faites glisser pour tourner
      </div>

      {/* Coordinates Display */}
      <div className="fixed bottom-7 right-7 font-outfit text-[10px] text-white/20 tracking-[0.1em] z-20 pointer-events-none transition-opacity duration-600">
        {Math.abs(coords.lat).toFixed(1)}°{coords.lat >= 0 ? 'N' : 'S'} · {Math.abs(coords.lon).toFixed(1)}°
        {coords.lon >= 0 ? 'E' : 'W'}
      </div>
    </div>
  );
};

export default App;