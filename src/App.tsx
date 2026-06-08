import React, { useState, useEffect, useRef } from 'react';
import { 
  BlenderObject, 
  ObjectType, 
  Keyframe, 
  RenderSettings, 
  SceneTab, 
  ToolType, 
  PropertiesTab, 
  ShadingMode 
} from './types';
import { createDefaultScene, getInterpolatedTransform } from './utils';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { Viewport3D } from './components/Viewport3D';
import { Outliner } from './components/Outliner';
import { Properties } from './components/Properties';
import { Timeline } from './components/Timeline';
import { Splash } from './components/Splash';
import { RenderModal } from './components/RenderModal';
import { Box, HelpCircle } from 'lucide-react';

export default function App() {
  // Splash and Popup states
  const [showSplash, setShowSplash] = useState(true);
  const [renderedImage, setRenderedImage] = useState<string | null>(null);

  // Core application structures
  const [objects, setObjects] = useState<BlenderObject[]>(createDefaultScene());
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>('default-cube');
  
  // Viewport/Rendering states
  const [currentTab, setCurrentTab] = useState<SceneTab>('layout');
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [shadingMode, setShadingMode] = useState<ShadingMode>('material');
  const [showGrid, setShowGrid] = useState(true);
  const [propertiesTab, setPropertiesTab] = useState<PropertiesTab>('object');

  const [renderSettings, setRenderSettings] = useState<RenderSettings>({
    shadows: true,
    ambientOcclusion: true,
    bloom: false,
    ambientIntensity: 0.8,
    backgroundType: 'viewport',
    backgroundColor: '#151516',
    renderEngine: 'material' as any, // initial selection
    renderSamples: 128,
    resolutionX: 1920,
    resolutionY: 1080,
  });

  // Animation timeline state
  const [currentFrame, setCurrentFrame] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Store raw state backups for animating values
  const baseTransformsRef = useRef<Map<string, {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }>>(new Map());

  // Set default initial backups of transforms
  useEffect(() => {
    objects.forEach(obj => {
      if (!baseTransformsRef.current.has(obj.id)) {
        baseTransformsRef.current.set(obj.id, {
          position: obj.position,
          rotation: obj.rotation,
          scale: obj.scale,
        });
      }
    });
  }, [objects]);

  // Handle animation frames playback timer
  useEffect(() => {
    let timerId: NodeJS.Timeout;

    if (isPlaying) {
      timerId = setInterval(() => {
        setCurrentFrame((prev) => {
          if (prev >= 250) {
            return 1; // Loop back
          }
          return prev + 1;
        });
      }, 41.6); // 24 frames per second
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isPlaying]);

  // Synchronise animations when frame changes
  useEffect(() => {
    setObjects((prevObjects) =>
      prevObjects.map((obj) => {
        if (obj.keyframes.length === 0) {
          return obj;
        }

        // Fetch back our pre-existing static bases
        const base = baseTransformsRef.current.get(obj.id) || {
          position: obj.position,
          rotation: obj.rotation,
          scale: obj.scale,
        };

        const interpolated = getInterpolatedTransform(obj.keyframes, currentFrame, base);

        return {
          ...obj,
          position: interpolated.position,
          rotation: interpolated.rotation,
          scale: interpolated.scale,
        };
      })
    );
  }, [currentFrame]);

  // Keyboard Shortcuts Binder
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing shortcuts when writing in Inputs
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ': // Spacebar - Play Pause
          e.preventDefault();
          setIsPlaying((play) => !play);
          break;
        case 'i': // I key - Insert keyframe for current object
          e.preventDefault();
          handleInsertKeyframe();
          break;
        case 'g': // G key - Move tool
          e.preventDefault();
          setActiveTool('move');
          setPropertiesTab('object');
          break;
        case 'r': // R key - Rotate tool
          e.preventDefault();
          setActiveTool('rotate');
          setPropertiesTab('object');
          break;
        case 's': // S key - Scale tool
          e.preventDefault();
          setActiveTool('scale');
          setPropertiesTab('object');
          break;
        case 'w': // W key - Select tool
          e.preventDefault();
          setActiveTool('select');
          break;
        case 'delete':
        case 'backspace': // Delete key
          if (selectedObjectId) {
            e.preventDefault();
            handleDeleteObject(selectedObjectId);
          }
          break;
        case 'f12': // F12 - Render
          e.preventDefault();
          handleTriggerRender();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedObjectId, currentFrame, objects]);

  // Reset/Empty scene handler
  const handleResetScene = () => {
    setObjects(createDefaultScene());
    setSelectedObjectId('default-cube');
    setCurrentFrame(1);
    setIsPlaying(false);
    baseTransformsRef.current.clear();
  };

  // Add Object handler
  const handleAddObject = (type: ObjectType) => {
    const count = objects.filter((o) => o.type === type).length;
    const cleanTypeName = type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ');
    const name = `${cleanTypeName}.${String(count + 1).padStart(3, '0')}`;
    const id = `${type}_${Math.random().toString(36).substring(2, 9)}`;

    const newObj: BlenderObject = {
      id,
      name,
      type,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: type === 'plane' ? [1, 1, 1] : type === 'camera' || type === 'light_point' ? [0.6, 0.6, 0.6] : [1, 1, 1],
      color: type === 'light_point' ? '#fdfdcd' : '#bcbcbc',
      roughness: 0.5,
      metalness: 0.1,
      wireframe: false,
      visible: true,
      selectable: true,
      keyframes: [],
      subdivision: false,
      subdivisionLevels: 1,
      arrayCount: 0,
      arrayOffset: [1.5, 0, 0],
      wireframeModifier: false,
      bevel: false,
      bevelWidth: 0.1,
    };

    // Store standard baseline values for animations
    baseTransformsRef.current.set(id, {
      position: newObj.position,
      rotation: newObj.rotation,
      scale: newObj.scale,
    });

    setObjects((prev) => [...prev, newObj]);
    setSelectedObjectId(id);
    setPropertiesTab('object');
  };

  // Delete Object
  const handleDeleteObject = (id: string) => {
    setObjects((prev) => prev.filter((o) => o.id !== id));
    baseTransformsRef.current.delete(id);
    if (selectedObjectId === id) {
      setSelectedObjectId(null);
    }
  };

  // Toggle Visibility in viewport
  const handleToggleVisibility = (id: string) => {
    setObjects((prev) =>
      prev.map((o) => (o.id === id ? { ...o, visible: !o.visible } : o))
    );
  };

  // Toggle Selectability
  const handleToggleSelectable = (id: string) => {
    setObjects((prev) =>
      prev.map((o) => (o.id === id ? { ...o, selectable: !o.selectable } : o))
    );
  };

  // Edit Object properties
  const handleUpdateObject = (updatedValues: Partial<BlenderObject>) => {
    if (!selectedObjectId) return;

    setObjects((prev) =>
      prev.map((obj) => {
        if (obj.id === selectedObjectId) {
          const nextObj = { ...obj, ...updatedValues };

          // Update standard baseline references if changed outside animation frames
          if (
            updatedValues.position !== undefined ||
            updatedValues.rotation !== undefined ||
            updatedValues.scale !== undefined
          ) {
            baseTransformsRef.current.set(selectedObjectId, {
              position: nextObj.position,
              rotation: nextObj.rotation,
              scale: nextObj.scale,
            });
          }

          return nextObj;
        }
        return obj;
      })
    );
  };

  // Add Animation Keyframe at active frame
  const handleInsertKeyframe = () => {
    if (!selectedObjectId) return;

    const activeObj = objects.find((o) => o.id === selectedObjectId);
    if (!activeObj) return;

    const baseline = baseTransformsRef.current.get(selectedObjectId) || {
      position: activeObj.position,
      rotation: activeObj.rotation,
      scale: activeObj.scale,
    };

    const newKeyframe: Keyframe = {
      frame: currentFrame,
      position: [...baseline.position] as [number, number, number],
      rotation: [...baseline.rotation] as [number, number, number],
      scale: [...baseline.scale] as [number, number, number],
    };

    setObjects((prev) =>
      prev.map((obj) => {
        if (obj.id === selectedObjectId) {
          // Remove previous keyframe matching this frame if exists
          const keyframesFiltered = obj.keyframes.filter((k) => k.frame !== currentFrame);
          return {
            ...obj,
            keyframes: [...keyframesFiltered, newKeyframe].sort((a, b) => a.frame - b.frame),
          };
        }
        return obj;
      })
    );
  };

  // Remove Animation Keyframe
  const handleDeleteKeyframe = () => {
    if (!selectedObjectId) return;
    setObjects((prev) =>
      prev.map((obj) => {
        if (obj.id === selectedObjectId) {
          return {
            ...obj,
            keyframes: obj.keyframes.filter((k) => k.frame !== currentFrame),
          };
        }
        return obj;
      })
    );
  };

  // Export scene structure data
  const handleExportJSON = () => {
    const backup = {
      objects,
      renderSettings,
    };
    const dataStr = JSON.stringify(backup, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataUri);
    downloadAnchor.setAttribute('download', `blender_web_scene_${Date.now()}.blend.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON backing file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.objects && Array.isArray(parsed.objects)) {
          setObjects(parsed.objects);
          if (parsed.renderSettings) {
            setRenderSettings(parsed.renderSettings);
          }
          if (parsed.objects.length > 0) {
            setSelectedObjectId(parsed.objects[0].id);
          }
          // Restore baselines mapping
          baseTransformsRef.current.clear();
          parsed.objects.forEach((obj: BlenderObject) => {
            baseTransformsRef.current.set(obj.id, {
              position: obj.position,
              rotation: obj.rotation,
              scale: obj.scale,
            });
          });
          alert('Tải file .json thành công! Scene nạp hoàn chỉnh.');
        }
      } catch (err) {
        alert('File không hợp lệ hoặc bị lỗi định dạng.');
      }
    };
    reader.readAsText(file);
  };

  // Trigger snapshot canvas captures (Blender F12 mockup)
  const handleTriggerRender = () => {
    setRenderedImage(null); // Clear previous snapshot
    
    // Switch to rendered shading view momentarily for highest capture quality
    setShadingMode('rendered');

    // Slight delay to allow WebGL frame to re-render in rendered mode, then capture
    setTimeout(() => {
      const canvasEl = document.querySelector('canvas');
      if (canvasEl) {
        try {
          const snapshotUrl = canvasEl.toDataURL('image/png');
          setRenderedImage(snapshotUrl);
        } catch (e) {
          alert('Không thể lưu ảnh từ Canvas Sandbox.');
        }
      }
    }, 150);
  };

  // Find currently selected object properties
  const selectedObject = objects.find((o) => o.id === selectedObjectId) || null;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#181819] font-sans antialiased select-none text-gray-200">
      
      {/* 1. Header Navigation Bar */}
      <Header
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          if (tab === 'rendering') {
            handleTriggerRender();
          } else if (tab === 'shading') {
            setShadingMode('rendered');
          } else if (tab === 'animation') {
            setPropertiesTab('object');
          }
        }}
        onReset={handleResetScene}
        onTriggerRender={handleTriggerRender}
        onExport={handleExportJSON}
        onImport={handleImportJSON}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        currentFrame={currentFrame}
        onAddObject={handleAddObject}
      />

      {/* 2. Main split panel (Viewport / Outliner / Properties) */}
      <div className="flex-1 flex min-h-0 relative select-none">
        
        {/* Left main content block: Toolbar + Camera Viewport */}
        <div className="flex-1 flex flex-col relative border-r border-[#151516] select-none min-w-0">
          
          <div className="flex-1 relative flex">
            {/* Overlay Toolbar */}
            <Toolbar
              activeTool={activeTool}
              onToolSelect={setActiveTool}
              onAddObject={handleAddObject}
              currentTab={currentTab}
            />

            {/* Core WebGL Render view */}
            <Viewport3D
              objects={objects}
              selectedObjectId={selectedObjectId}
              onSelectObject={setSelectedObjectId}
              shadingMode={shadingMode}
              onShadingModeChange={setShadingMode}
              activeTool={activeTool}
              showGrid={showGrid}
              onToggleGrid={setShowGrid}
              onUpdateObject={handleUpdateObject}
            />
          </div>
        </div>

        {/* Right sidebars block: Outliner (Top) + Properties (Bottom) */}
        <div className="w-[310px] hidden lg:flex flex-col bg-[#212122] select-none shrink-0 h-full">
          {/* Top Half: Outliner Scene Collection panel */}
          <div className="h-[43%] border-b border-[#141415] min-h-[160px]">
            <Outliner
              objects={objects}
              selectedObjectId={selectedObjectId}
              onSelectObject={setSelectedObjectId}
              onToggleVisibility={handleToggleVisibility}
              onToggleSelectable={handleToggleSelectable}
              onDeleteObject={handleDeleteObject}
            />
          </div>

          {/* Bottom Half: Properties Parameter Customizers panel */}
          <div className="flex-1 flex flex-col min-h-[220px]">
            <Properties
              selectedObject={selectedObject}
              renderSettings={renderSettings}
              activeTab={propertiesTab}
              onTabChange={setPropertiesTab}
              onUpdateObject={handleUpdateObject}
              onUpdateRenderSettings={(updated) => setRenderSettings(prev => ({ ...prev, ...updated }))}
            />
          </div>
        </div>
      </div>

      {/* 3. Bottom Animation Timeline Scrubber */}
      <Timeline
        currentFrame={currentFrame}
        onFrameChange={setCurrentFrame}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        selectedObject={selectedObject}
        onInsertKeyframe={handleInsertKeyframe}
        onDeleteKeyframe={handleDeleteKeyframe}
      />

      {/* 4. Help hints Bottom footer bar */}
      <footer className="h-5 bg-[#151516] border-t border-[#262628] flex items-center justify-between px-3 text-[10px] text-gray-500 shrink-0 font-mono select-none">
        <div className="flex items-center gap-3">
          <span>🖱️ LeftClick: Select Object / Di chuyển camera</span>
          <span className="text-[#3c3c3d]">|</span>
          <span>Shift+MiddleDrag: Pan scene</span>
          <span className="text-[#3c3c3d]">|</span>
          <span>Shortcut keys: <span className="text-gray-300 bg-[#252528] px-1 rounded">G</span> Move, <span className="text-gray-300 bg-[#252528] px-1 rounded">R</span> Rotate, <span className="text-gray-300 bg-[#252528] px-1 rounded">S</span> Scale, <span className="text-gray-300 bg-[#252528] px-1 rounded">I</span> Keyframe, <span className="text-gray-300 bg-[#252528] px-1 rounded">Space</span> Play</span>
        </div>
        <div className="flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-gray-600" />
          <span>Web Blender Model Sandbox</span>
        </div>
      </footer>

      {/* 5. SPLASH GREETING POPUP */}
      {showSplash && (
        <Splash 
          onClose={() => setShowSplash(false)} 
          onResetScene={handleResetScene}
        />
      )}

      {/* 6. RENDER POPUP RESULT */}
      {renderedImage && (
        <RenderModal 
          onClose={() => setRenderedImage(null)} 
          renderedImage={renderedImage}
        />
      )}
    </div>
  );
}
