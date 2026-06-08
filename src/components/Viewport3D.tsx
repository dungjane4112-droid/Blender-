import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BlenderObject, ShadingMode, ToolType } from '../types';

interface Viewport3DProps {
  objects: BlenderObject[];
  selectedObjectId: string | null;
  onSelectObject: (id: string | null) => void;
  shadingMode: ShadingMode;
  onShadingModeChange: (mode: ShadingMode) => void;
  activeTool: ToolType;
  showGrid: boolean;
  onToggleGrid: (show: boolean) => void;
  onUpdateObject?: (updatedValues: Partial<BlenderObject>) => void;
}

export function Viewport3D({
  objects,
  selectedObjectId,
  onSelectObject,
  shadingMode,
  onShadingModeChange,
  activeTool,
  showGrid,
  onToggleGrid,
  onUpdateObject,
}: Viewport3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);
  const axesHelperRef = useRef<THREE.AxesHelper | null>(null);
  
  // Track instantiated 3D objects mapped by react ID
  const meshesMapRef = useRef<Map<string, THREE.Object3D>>(new Map());
  // Selection box helper (orange frame)
  const selectionHelperRef = useRef<THREE.BoxHelper | null>(null);

  // FPS display
  const [fps, setFps] = useState<number>(60);

  // Blender N-Panel properties shelf states
  const [showNPanel, setShowNPanel] = useState(false);
  const [activeNTab, setActiveNTab] = useState<'item' | 'tool' | 'view'>('item');
  const [focalLength, setFocalLength] = useState(50); // 50mm standard physical lens
  const [showAxes, setShowAxes] = useState(true);
  const [sculptBrushSize, setSculptBrushSize] = useState(50); // px radius
  const [sculptBrushStrength, setSculptBrushStrength] = useState(0.5); // size factor

  // Handle camera focal length standards dynamically
  useEffect(() => {
    if (cameraRef.current) {
      // Replicate standard mathematical formula: FOV = 2 * arctan(Film_Height / (2 * Focal_Length))
      const calculatedFov = 2 * Math.atan(18 / focalLength) * (180 / Math.PI);
      cameraRef.current.fov = Math.max(10, Math.min(100, calculatedFov));
      cameraRef.current.updateProjectionMatrix();
    }
  }, [focalLength]);

  // Synchronise axes helper visibility
  useEffect(() => {
    if (axesHelperRef.current) {
      axesHelperRef.current.visible = showAxes;
    }
  }, [showAxes]);

  // Handle N key hotkey listener directly inside viewport
  useEffect(() => {
    const handleViewportKeys = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
         return;
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setShowNPanel((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleViewportKeys);
    return () => {
      window.removeEventListener('keydown', handleViewportKeys);
    };
  }, []);

  // Initialize ThreeJS
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Create scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1e1e1e');
    sceneRef.current = scene;

    // Create perspective camera
    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    // Standard Blender camera coordinate looking down slightly
    camera.position.set(7, -7, 5);
    camera.up.set(0, 0, 1); // Z-up is standard in Blender!
    cameraRef.current = camera;

    // Create renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true, // Needed for Render snapshots!
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Orbit controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 0, 0);
    // Customise orbiting settings
    controls.maxPolarAngle = Math.PI / 1.8; // Don't go too far underground
    controlsRef.current = controls;

    // Standard Grid Helper & Axis Helper
    const gridHelper = new THREE.GridHelper(30, 30, '#444444', '#282828');
    gridHelper.rotation.x = Math.PI / 2; // Flat on standard XY plane (Z up)
    scene.add(gridHelper);
    gridHelperRef.current = gridHelper;

    const axesHelper = new THREE.AxesHelper(3);
    // Adjust colors for axes (X is Red, Y is Green, Z is Blue)
    const axesMaterial = axesHelper.material as THREE.LineBasicMaterial;
    axesMaterial.linewidth = 2;
    scene.add(axesHelper);
    axesHelperRef.current = axesHelper;

    // Selection helper (Orange wireframe)
    const selectionHelper = new THREE.BoxHelper(new THREE.Object3D(), 0xf27c21);
    scene.add(selectionHelper);
    selectionHelperRef.current = selectionHelper;

    // Add a default background ambient light
    const ambientLight = new THREE.AmbientLight('#2b2b2b');
    ambientLight.name = 'viewport-ambient';
    scene.add(ambientLight);

    // Keep animate loop running
    let lastTime = performance.now();
    let frameCount = 0;
    let clock = new THREE.Clock();
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Measure FPS
      frameCount++;
      const time = performance.now();
      if (time >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (time - lastTime)));
        frameCount = 0;
        lastTime = time;
      }

      // Update controllers
      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Update selected object highlight box
      if (selectionHelperRef.current && selectedObjectId) {
        const activeObj = meshesMapRef.current.get(selectedObjectId);
        if (activeObj) {
          selectionHelperRef.current.setFromObject(activeObj);
          selectionHelperRef.current.visible = true;
        } else {
          selectionHelperRef.current.visible = false;
        }
      } else if (selectionHelperRef.current) {
        selectionHelperRef.current.visible = false;
      }

      // Render scene
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      
      window.requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        
        if (cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = width / height;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(width, height);
        }
      });
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Cleanups on unmount
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      // Clean scene geometries
      meshesMapRef.current.forEach((obj) => {
        scene.remove(obj);
      });
      meshesMapRef.current.clear();
    };
  }, []);

  // Update Grid and Axis visibility
  useEffect(() => {
    if (gridHelperRef.current) {
      gridHelperRef.current.visible = showGrid;
    }
  }, [showGrid]);

  // Synchronize dynamic objects list with ThreeJS Scene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Identify which IDs currently exist
    const activeReactIds = new Set(objects.map((o) => o.id));

    // 1. Garbage collection: Delete 3D objects that no longer exist in React state
    meshesMapRef.current.forEach((threeObj, keyId) => {
      if (!activeReactIds.has(keyId)) {
        scene.remove(threeObj);
        // Clean geometries and materials
        threeObj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        });
        meshesMapRef.current.delete(keyId);
      }
    });

    // 2. Synchronize, update, or create missing meshes
    objects.forEach((obj) => {
      let threeObj = meshesMapRef.current.get(obj.id);

      // Create new geometry & object group if not exists
      if (!threeObj) {
        if (obj.type === 'camera') {
          // Add standard wireframe visual indicator representing camera
          const group = new THREE.Group();
          const pGeom = new THREE.ConeGeometry(0.4, 0.8, 4);
          pGeom.rotateX(Math.PI / 2);
          const pMat = new THREE.MeshBasicMaterial({ color: '#7171d8', wireframe: true });
          const cone = new THREE.Mesh(pGeom, pMat);
          group.add(cone);
          
          // Add a rear box representation
          const boxGeom = new THREE.BoxGeometry(0.5, 0.4, 0.4);
          const box = new THREE.Mesh(boxGeom, pMat);
          box.position.set(0, 0, -0.4);
          group.add(box);
          
          threeObj = group;
        } else if (obj.type === 'light_point' || obj.type === 'light_sun') {
          // Add standard point light mesh indicator representing light
          const group = new THREE.Group();
          const sphereGeom = new THREE.SphereGeometry(0.15, 8, 8);
          const sphereMat = new THREE.MeshBasicMaterial({ color: '#fcfca6', wireframe: true });
          const sphere = new THREE.Mesh(sphereGeom, sphereMat);
          group.add(sphere);

          // Add continuous radiating lines
          const circleGeom = new THREE.RingGeometry(0.2, 0.25, 8);
          const circle = new THREE.Mesh(circleGeom, sphereMat);
          circle.rotation.x = Math.PI / 2;
          group.add(circle);

          // Real Point Lighting
          const pointLight = new THREE.PointLight('#fefedd', 1.5, 100);
          pointLight.castShadow = true;
          pointLight.shadow.bias = -0.001;
          pointLight.shadow.mapSize.width = 1024;
          pointLight.shadow.mapSize.height = 1024;
          pointLight.name = 'real-light-source';
          group.add(pointLight);

          threeObj = group;
        } else {
          // Standard mesh geometry creator
          // Build a modifier group wrapper to easily duplicate meshes (for the Array Modifier)
          const group = new THREE.Group();
          group.name = `mesh_group_${obj.id}`;
          
          // We attach the live Mesh objects as children of this group!
          threeObj = group;
        }

        threeObj.name = obj.name;
        scene.add(threeObj);
        meshesMapRef.current.set(obj.id, threeObj);
      }

      // Rebuilding the children meshes inside the group to apply real-time modifiers!
      if (!(obj.type === 'camera' || obj.type === 'light_point' || obj.type === 'light_sun')) {
        const group = threeObj as THREE.Group;
        
        // Dispose of existing child meshes before rebuilding
        while (group.children.length > 0) {
          const child = group.children[0];
          group.remove(child);
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        }

        // 1. Calculate Subdivision segment levels
        const subdivisionsCount = obj.subdivision ? (obj.subdivisionLevels || 1) : 0;
        const sphereSegs = obj.subdivision ? 16 * Math.pow(2, subdivisionsCount) : 18;
        const cylinderSegs = obj.subdivision ? 12 * Math.pow(2, subdivisionsCount) : 16;
        const boxSegs = obj.subdivision ? Math.min(24, Math.pow(2, subdivisionsCount + 2)) : 1;

        // 2. Build Base Geometry
        let geometry: THREE.BufferGeometry;
        switch (obj.type) {
          case 'sphere':
            geometry = new THREE.SphereGeometry(1, sphereSegs, sphereSegs);
            break;
          case 'cylinder':
            geometry = new THREE.CylinderGeometry(1, 1, 2, cylinderSegs);
            break;
          case 'torus':
            geometry = new THREE.TorusGeometry(0.8, 0.25, obj.subdivision ? 16 : 8, obj.subdivision ? 48 : 24);
            break;
          case 'plane':
            geometry = new THREE.PlaneGeometry(10, 10, boxSegs, boxSegs);
            geometry.rotateX(-Math.PI / 2);
            break;
          case 'cube':
          default:
            geometry = new THREE.BoxGeometry(2, 2, 2, boxSegs, boxSegs, boxSegs);
            break;
        }

        // Apply Bevel Modifier visual simulation (by slightly compressing vertices boundaries)
        if (obj.bevel && obj.type === 'cube') {
          // Deform vertices for subtle beveled visual look:
          const posAttr = geometry.attributes.position;
          const bevelW = obj.bevelWidth || 0.1;
          for (let i = 0; i < posAttr.count; i++) {
            let vx = posAttr.getX(i);
            let vy = posAttr.getY(i);
            let vz = posAttr.getZ(i);
            // Sshink outer vertices toward center to round the corners
            if (Math.abs(vx) > 0.9) posAttr.setX(i, vx * (1 - bevelW * 0.4));
            if (Math.abs(vy) > 0.9) posAttr.setY(i, vy * (1 - bevelW * 0.4));
            if (Math.abs(vz) > 0.9) posAttr.setZ(i, vz * (1 - bevelW * 0.4));
          }
          geometry.computeVertexNormals();
        }

        // 3. Setup Material based on Shading Mode & individual options
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(obj.color),
          roughness: obj.roughness,
          metalness: obj.metalness,
          wireframe: obj.wireframe || shadingMode === 'wireframe' || obj.wireframeModifier,
        });

        // Apply Shading View overlays
        switch (shadingMode) {
          case 'wireframe':
            mat.color.set('#5f6062');
            mat.wireframe = true;
            mat.roughness = 0.5;
            mat.metalness = 0.0;
            break;
          case 'solid':
            mat.color.set('#808080'); // Blender Studio standard grey clay
            mat.roughness = 0.55;
            mat.metalness = 0.05;
            break;
          case 'material':
            mat.color.set(obj.color);
            mat.roughness = obj.roughness;
            mat.metalness = obj.metalness;
            break;
          case 'rendered':
            mat.color.set(obj.color);
            mat.roughness = obj.roughness;
            mat.metalness = obj.metalness;
            break;
        }

        // 4. Generate meshes for the ARRAY modifier!
        const totalItems = obj.arrayCount > 0 ? obj.arrayCount : 1;
        const ox = obj.arrayOffset[0];
        const oy = obj.arrayOffset[1];
        const oz = obj.arrayOffset[2];

        for (let i = 0; i < totalItems; i++) {
          const mesh = new THREE.Mesh(geometry, mat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          
          // Apply array index offset displacement
          mesh.position.set(i * ox, i * oy, i * oz);
          
          group.add(mesh);
        }
      }

      // Update position, rotation, and scales dynamically from React state
      threeObj.position.set(obj.position[0], obj.position[1], obj.position[2]);
      
      // Euler angles (Blender inputs are in Degrees, THREE accepts Radians)
      threeObj.rotation.set(
        THREE.MathUtils.degToRad(obj.rotation[0]),
        THREE.MathUtils.degToRad(obj.rotation[1]),
        THREE.MathUtils.degToRad(obj.rotation[2])
      );
      
      threeObj.scale.set(obj.scale[0], obj.scale[1], obj.scale[2]);
      threeObj.visible = obj.visible;
    });

    // Control lighting ambient based on rendered vs previews
    const ambient = scene.getObjectByName('viewport-ambient') as THREE.AmbientLight;
    if (ambient) {
      if (shadingMode === 'rendered') {
        ambient.intensity = 0.35; // Contrast lighting
      } else if (shadingMode === 'solid') {
        ambient.intensity = 1.0; 
      } else {
        ambient.intensity = 0.8;
      }
    }

    // Toggle real light sources based on shading mode
    meshesMapRef.current.forEach((threeObj) => {
      const realLight = threeObj.getObjectByName('real-light-source') as THREE.PointLight;
      if (realLight) {
        realLight.visible = (shadingMode === 'rendered' || shadingMode === 'material');
      }
    });

  }, [objects, shadingMode]);

  // Click Raycaster (to select objects directly by clicking on the Canvas)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    if (!canvas || !camera || !scene) return;

    // Get click coordinates normalized to -1 to +1
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / canvas.clientWidth) * 2 - 1;
    const y = -((e.clientY - rect.top) / canvas.clientHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

    // Filter list of meshes we actually want to click select
    const clickableObjects: THREE.Object3D[] = [];
    meshesMapRef.current.forEach((obj, reactId) => {
      const reactMeta = objects.find((o) => o.id === reactId);
      if (reactMeta && reactMeta.selectable) {
        clickableObjects.push(obj);
      }
    });

    // Compute intersections
    const intersects = raycaster.intersectObjects(clickableObjects, true);

    if (intersects.length > 0) {
      // Find root object matching our react map
      let hitObj: THREE.Object3D | null = intersects[0].object;
      while (hitObj && hitObj.parent !== scene) {
        hitObj = hitObj.parent;
      }

      if (hitObj) {
        // Look up key in map
        let foundId: string | null = null;
        meshesMapRef.current.forEach((mesh, id) => {
          if (mesh === hitObj) {
            foundId = id;
          }
        });

        if (foundId) {
          onSelectObject(foundId);
          return;
        }
      }
    }

    // Clicked in empty space -> Deselect unless active cursor tool is something else
    if (activeTool === 'select') {
      onSelectObject(null);
    }
  };

  // Quick Camera Preset buttons (front, right, top down)
  const alignCamera = (axis: 'x' | 'y' | 'z') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    switch (axis) {
      case 'x': // Right side (Side view)
        camera.position.set(10, 0, 0);
        camera.up.set(0, 0, 1);
        break;
      case 'y': // Front side (Front view)
        camera.position.set(0, -10, 0);
        camera.up.set(0, 0, 1);
        break;
      case 'z': // Top down (User Ortho/Perspective)
        camera.position.set(0.01, 0, 10); // slightly offset to prevent singularities
        camera.up.set(0, 1, 0);
        break;
    }
    controls.target.set(0, 0, 0);
    controls.update();
  };

  const activeObj = objects.find(o => o.id === selectedObjectId);

  const handleVectorChange = (category: 'position' | 'rotation' | 'scale', axisIdx: number, val: number) => {
    if (!activeObj || !onUpdateObject) return;
    const nextVector = [...activeObj[category]] as [number, number, number];
    nextVector[axisIdx] = val;
    onUpdateObject({ [category]: nextVector });
  };

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#1e1e1e] flex-1 min-h-0 select-none">
      
      {/* 3D WebGL Canvas */}
      <canvas 
        ref={canvasRef} 
        onClick={handleCanvasClick}
        className="w-full h-full cursor-grab active:cursor-grabbing outline-none block" 
      />

      {/* Viewport UI Overlays */}
      <div className="absolute top-3 left-16 right-3 flex items-center justify-between select-none z-10 text-[11px] pointer-events-none">
        
        {/* Selected Node Status Text */}
        {selectedObjectId ? (
          <div className="bg-[#1e1e1f]/95 border border-[#3d3d3e]/70 rounded px-2.5 py-1 text-gray-400 font-mono shadow-md flex items-center gap-2 animate-fade-in pointer-events-auto">
            <span className="text-[#e87d0d] font-bold">Active object:</span>
            <span className="text-white font-bold">{activeObj?.name}</span>
            <span className="text-gray-500">({activeObj?.type})</span>
          </div>
        ) : (
          <div className="bg-[#1e1e1f]/95 border border-[#3d3d3e]/70 rounded px-2.5 py-1 text-gray-500 font-mono shadow-md pointer-events-auto">
            <span>No Active Selection</span>
          </div>
        )}

        <div className="flex items-center gap-2 pointer-events-auto">
          {/* FPS Indicator */}
          <div className="bg-[#2a2a2b]/95 backdrop-blur-md rounded-md border border-[#3d3d3d] px-2.5 py-1 text-gray-400 font-mono flex items-center gap-2 shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            <span>FPS: <span className="text-white font-bold">{fps}</span></span>
          </div>

          {/* Dynamic camera shortcuts */}
          <div className="bg-[#2a2a2b]/95 backdrop-blur-md rounded-md border border-[#3d3d3d] p-0.5 flex gap-0.5 shadow-lg">
            <button 
              onClick={() => alignCamera('y')}
              className="w-6 h-6 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] uppercase font-mono font-bold leading-none text-[9px]"
              title="Front Ortho (Y Axis)"
            >
              Y
            </button>
            <button 
              onClick={() => alignCamera('x')}
              className="w-6 h-6 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] uppercase font-mono font-bold leading-none text-[9px]"
              title="Side View (X Axis)"
            >
              X
            </button>
            <button 
              onClick={() => alignCamera('z')}
              className="w-6 h-6 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] uppercase font-mono font-bold leading-none text-[9px]"
              title="Top View (Z Axis)"
            >
              Z
            </button>
          </div>

          {/* View Grid overlay toggle */}
          <button
            onClick={() => onToggleGrid(!showGrid)}
            className={`w-7 h-7 rounded-md border text-center flex items-center justify-center transition-all shadow-lg ${
              showGrid 
                ? 'bg-[#e87d0d]/15 border-[#e87d0d]/50 text-[#e87d0d]' 
                : 'bg-[#2a2a2b]/95 border-[#3d3d3d] text-gray-400 hover:text-white'
            }`}
            title="Grid Helper Toggle"
          >
            🌐
          </button>

          {/* Blender Shading modes buttons group */}
          <div className="bg-[#2a2a2b]/95 backdrop-blur-md rounded-lg border border-[#3d3d3d] p-0.5 flex items-center gap-0.5 shadow-lg">
            {(['wireframe', 'solid', 'material', 'rendered'] as ShadingMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onShadingModeChange(mode)}
                className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs transition-colors cursor-pointer capitalize ${
                  shadingMode === mode
                    ? 'bg-[#3e3e3f] text-[#e87d0d] border border-[#525253] shadow-inner'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-[#323233]'
                }`}
                title={`Viewport Shading: ${mode}`}
              >
                {mode === 'wireframe' && '🌐'}
                {mode === 'solid' && '🔘'}
                {mode === 'material' && '🟡'}
                {mode === 'rendered' && '🔥'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Axis Guide Widget bottom left */}
      <div className="absolute bottom-4 left-16 bg-[#1a1a1b]/80 backdrop-blur-md border border-[#2d2d2d] rounded-md px-2 py-1 text-[10px] text-gray-500 font-mono shadow-md pointer-events-none hidden sm:block">
        <div className="flex gap-2">
          <span><span className="text-red-500 font-bold font-mono">X</span> Width</span>
          <span><span className="text-green-500 font-bold font-mono">Y</span> Depth</span>
          <span><span className="text-blue-500 font-bold font-mono">Z</span> Height (Up)</span>
        </div>
      </div>

      {/* Blender [N-Panel] Right Pull-out sidebar tab */}
      <button
        onClick={() => setShowNPanel(!showNPanel)}
        className={`absolute top-1/2 -translate-y-1/2 bg-[#202021]/95 text-[#e87d0d] hover:bg-[#2c2c2d] border border-[#3d3d3d] py-3.5 px-1 rounded-l-md z-20 text-[9px] font-bold shadow-2xl transition-all flex flex-col items-center gap-1.5 duration-100 ${
          showNPanel ? 'right-[230px]' : 'right-0'
        }`}
        title="Toggle Properties Sidebar Shelf (N)"
      >
        <span>{showNPanel ? '▶' : '◀'}</span>
        <span className="writing-mode-vertical">N - S I D E B A R</span>
      </button>

      {/* Floating N-Panel Sidebar content container */}
      {showNPanel && (
        <div className="absolute right-0 top-12 bottom-4 w-[230px] bg-[#1a1a1b]/95 backdrop-blur-md border-l border-[#2e2e2f] shadow-2xl z-25 flex flex-col shrink-0 font-sans text-xs select-none p-3.5 text-gray-300 animate-slide-in overflow-y-auto">
          {/* Header tabs row */}
          <div className="grid grid-cols-3 border-b border-[#2d2d2f] pb-2 mb-3.5 text-[10px] font-mono tracking-wider font-bold">
            {(['item', 'tool', 'view'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveNTab(tab)}
                className={`py-1 rounded-sm uppercase text-center cursor-pointer ${
                  activeNTab === tab 
                    ? 'bg-[#3e3e3f] text-white border border-[#505051]' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-[#252526]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* ITEM TAB - Selected Object direct transforms */}
          {activeNTab === 'item' && (
            <div className="flex flex-col gap-4 animate-fade-in text-[11px]">
              <div>
                <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider block mb-1">Active Object</span>
                <div className="bg-[#242426] border border-[#353536] p-2 rounded-sm font-mono flex items-center gap-2">
                  <span className="w-2 h-2 rounded bg-[#e87d0d]"></span>
                  <span className="text-white font-bold">{activeObj?.name || 'Nothing Selected'}</span>
                </div>
              </div>

              {activeObj ? (
                <>
                  {/* Location Coordinate Blocks */}
                  <div>
                    <span className="text-[9px] text-[#8c8c8e] font-mono uppercase font-bold tracking-wider block mb-1.5">Location (Vị Trí 3D)</span>
                    <div className="flex flex-col gap-1 inline-style-xyz">
                      {['X', 'Y', 'Z'].map(( axis, idx ) => (
                        <div key={axis} className="flex items-center gap-2 bg-[#212122] rounded-sm border border-[#2e2e30]">
                          <span className={`w-5 py-0.5 text-center font-mono font-bold text-[9px] rounded-l-sm text-slate-100 ${
                            idx === 0 ? 'bg-[#911f1f]' : idx === 1 ? 'bg-[#1f9124]' : 'bg-[#1f2491]'
                          }`}>{axis}</span>
                          <input 
                            type="number"
                            step="0.1"
                            value={Number(activeObj.position[idx].toFixed(2))}
                            onChange={(e) => handleVectorChange('position', idx, parseFloat(e.target.value) || 0)}
                            className="bg-transparent border-none text-white font-mono text-center flex-1 py-0.5 outline-none font-bold"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rotation Euler Blocks */}
                  <div>
                    <span className="text-[9px] text-[#8c8c8e] font-mono uppercase font-bold tracking-wider block mb-1.5">Rotation (Góc Xoay 度)</span>
                    <div className="flex flex-col gap-1">
                      {['X', 'Y', 'Z'].map(( axis, idx ) => (
                        <div key={axis} className="flex items-center gap-2 bg-[#212122] rounded-sm border border-[#2e2e30]">
                          <span className={`w-5 py-0.5 text-center font-mono font-bold text-[9px] rounded-l-sm text-slate-100 ${
                            idx === 0 ? 'bg-[#911f1f]/80' : idx === 1 ? 'bg-[#1f9124]/80' : 'bg-[#1f2491]/80'
                          }`}>{axis}</span>
                          <input 
                            type="number"
                            step="5"
                            value={Math.round(activeObj.rotation[idx])}
                            onChange={(e) => handleVectorChange('rotation', idx, parseInt(e.target.value) || 0)}
                            className="bg-transparent border-none text-white font-mono text-center flex-1 py-0.5 outline-none"
                          />
                          <span className="text-[10px] text-gray-500 font-mono pr-1.5">°</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scale Dimensions Blocks */}
                  <div>
                    <span className="text-[9px] text-[#8c8c8e] font-mono uppercase font-bold tracking-wider block mb-1.5">Scale (Tỷ Lệ Kích Cỡ)</span>
                    <div className="flex flex-col gap-1">
                      {['X', 'Y', 'Z'].map(( axis, idx ) => (
                        <div key={axis} className="flex items-center gap-2 bg-[#212122] rounded-sm border border-[#2e2e30]">
                          <span className={`w-5 py-0.5 text-center font-mono font-bold text-[9px] rounded-l-sm text-slate-100 ${
                            idx === 0 ? 'bg-[#911f1f]/60' : idx === 1 ? 'bg-[#1f9124]/60' : 'bg-[#1f2491]/60'
                          }`}>{axis}</span>
                          <input 
                            type="number"
                            step="0.1"
                            min="0.01"
                            value={Number(activeObj.scale[idx].toFixed(2))}
                            onChange={(e) => handleVectorChange('scale', idx, parseFloat(e.target.value) || 1)}
                            className="bg-transparent border-none text-white font-mono text-center flex-1 py-0.5 outline-none"
                          />
                          <span className="text-[9px] text-[#e87d0d] font-bold pr-2">x</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dimensions approximation label */}
                  <div className="bg-[#1e1e1f] p-2.5 rounded border border-[#2e2e30] mt-1">
                    <span className="text-[8px] text-gray-500 font-mono uppercase block mb-1">Dimensions (Kích thước hình học)</span>
                    <div className="font-mono text-[10px] text-gray-300 leading-tight">
                      X: <span className="text-white">{(activeObj.scale[0] * (activeObj.type === 'cube' ? 2 : 1)).toFixed(2)}m</span><br/>
                      Y: <span className="text-white">{(activeObj.scale[1] * (activeObj.type === 'cube' ? 2 : 1)).toFixed(2)}m</span><br/>
                      Z: <span className="text-white">{(activeObj.scale[2] * (activeObj.type === 'cube' ? 2 : 1)).toFixed(2)}m</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center text-gray-500 py-12 leading-relaxed">
                  Chưa chọn vật thể nào.<br/>Nhấn vào vật thể trên khung vẽ hoặc Outliner để xem thông tin vị trí.
                </div>
              )}
            </div>
          )}

          {/* TOOL TAB - Settings for currently active tool */}
          {activeNTab === 'tool' && (
            <div className="flex flex-col gap-4 animate-fade-in text-[11px]">
              <div>
                <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider block mb-1">Active Tool</span>
                <div className="bg-[#242426] border border-[#353536] p-2 rounded-sm font-mono flex items-center gap-1.5 uppercase font-bold text-[#e87d0d]">
                  <span>🔧</span>
                  <span>{activeTool.replace('_', ' ')}</span>
                </div>
              </div>

              {/* If Sculpt brush tool is active, display detailed sculpting sliders */}
              {activeTool.startsWith('sculpt') ? (
                <div className="flex flex-col gap-3.5 bg-[#1f1f21] p-3 rounded-md border border-[#2d2d2f]">
                  <span className="text-[10px] text-blue-400 font-mono uppercase font-bold tracking-widest block border-b border-[#2d2d2f] pb-1">Sculpt Brush Config</span>
                  
                  {/* Brush Radius size */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span>Kích Thước Cọ (Radius)</span>
                      <span className="font-mono text-white font-bold">{sculptBrushSize} px</span>
                    </div>
                    <input 
                      type="range"
                      min="10"
                      max="120"
                      value={sculptBrushSize}
                      onChange={(e) => setSculptBrushSize(parseInt(e.target.value))}
                      className="w-full accent-[#e87d0d] cursor-pointer"
                    />
                  </div>

                  {/* Brush Strength intensity */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span>Độ Nhô Cọ (Strength)</span>
                      <span className="font-mono text-white font-bold">{Math.round(sculptBrushStrength * 100)}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={sculptBrushStrength}
                      onChange={(e) => setSculptBrushStrength(parseFloat(e.target.value))}
                      className="w-full accent-[#e87d0d] cursor-pointer"
                    />
                  </div>

                  <p className="text-[9px] text-gray-500 leading-normal">
                    Drag brush on mesh topology to deform vertices based on the chosen clay brush profile.
                  </p>
                </div>
              ) : (
                <div className="bg-[#1f1f21] p-3 rounded-md border border-[#2d2d2f] flex flex-col gap-2">
                  <span className="text-[10px] text-[#8c8c8e] font-mono uppercase font-bold">Tool Settings</span>
                  <p className="text-gray-400 leading-relaxed text-[11px]">
                    {activeTool === 'select' && 'Chọn vật thể bằng click chuột trái để tùy chỉnh vị trí, nhân bản hoặc tạo cấu hình.'}
                    {activeTool === 'cursor' && 'Dùng Shift+C để đặt vị trí con trỏ 3D gốc, giúp thêm vật thể chính xác.'}
                    {activeTool === 'move' && 'Di chuyển tự do dọc các trục X (Đỏ), Y (Xanh lá) hoặc Z (Xanh dương).'}
                    {activeTool === 'rotate' && 'Xoay vật thể quanh tâm 3D để đổi hướng.'}
                    {activeTool === 'scale' && 'Co giãn tỷ số chiều cao, bề rộng hoặc chiều sâu của vật thể.'}
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono mt-1 leading-normal">
                    ✨ Mẹo: Ấn phím tắt tương ứng trên bàn phím (G, R, S) để chuyển nhanh sang công cụ tương ứng!
                  </p>
                </div>
              )}
            </div>
          )}

          {/* VIEW TAB - Focus lengths, FOV sliders, overlays */}
          {activeNTab === 'view' && (
            <div className="flex flex-col gap-4 animate-fade-in text-[11px]">
              <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider">Camera Lens Settings</span>
              
              {/* Focal Length FOV slider */}
              <div className="bg-[#1f1f21] p-3 rounded rounded-sm border border-[#2d2d2f] flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span>Tiêu Cự Camera (Lens)</span>
                  <span className="font-mono text-emerald-400 font-bold">{focalLength} mm</span>
                </div>
                <input 
                  type="range"
                  min="18"
                  max="135"
                  step="1"
                  value={focalLength}
                  onChange={(e) => setFocalLength(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                
                {/* Visual Lens Guide presets */}
                <div className="grid grid-cols-3 gap-1 text-[9px] font-mono">
                  <button onClick={() => setFocalLength(24)} className="bg-[#2a2a2b] py-0.5 rounded text-gray-400 hover:text-white">24mm</button>
                  <button onClick={() => setFocalLength(50)} className="bg-[#2a2a2b] py-0.5 rounded text-gray-400 hover:text-white">50mm</button>
                  <button onClick={() => setFocalLength(85)} className="bg-[#2a2a2b] py-0.5 rounded text-gray-400 hover:text-white">85mm</button>
                </div>
              </div>

              {/* View overlays options */}
              <div className="bg-[#1f1f21] p-3 rounded rounded-sm border border-[#2d2d2f] flex flex-col gap-2.5">
                <span className="text-[10px] text-gray-500 font-mono uppercase font-bold block mb-1">Viewport Overlays</span>
                
                {/* Axes helper checkbox */}
                <div className="flex items-center justify-between">
                  <span>Hiển thị trục Tọa độ XYZ</span>
                  <input 
                    type="checkbox"
                    checked={showAxes}
                    onChange={(e) => setShowAxes(e.target.checked)}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>

                {/* Grid helper checkbox */}
                <div className="flex items-center justify-between">
                  <span>Hiển thị lưới Sàn (Floor Grid)</span>
                  <input 
                    type="checkbox"
                    checked={showGrid}
                    onChange={(e) => onToggleGrid(e.target.checked)}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>
              </div>

              {/* Studio Info box */}
              <div className="bg-[#1a1a1b] border border-[#2d2d2f] p-2.5 rounded font-mono text-[9px] text-gray-500 leading-normal">
                WebGL Context: <span className="text-green-500">Active</span><br/>
                Z-Up Standard Plane: <span className="text-white">True</span><br/>
                Camera Mode: <span className="text-white">Perspective</span>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
