import React from 'react';
import { BlenderObject, PropertiesTab, RenderSettings, ObjectType } from '../types';
import { 
  SlidersHorizontal, 
  Globe2, 
  Compass, 
  Wrench, 
  Palette, 
  RotateCw, 
  LayoutGrid, 
  Trash, 
  Plus,
  Eye,
  Camera,
  Activity,
  Zap,
  Hammer
} from 'lucide-react';

interface PropertiesProps {
  selectedObject: BlenderObject | null;
  renderSettings: RenderSettings;
  activeTab: PropertiesTab;
  onTabChange: (tab: PropertiesTab) => void;
  onUpdateObject: (updated: Partial<BlenderObject>) => void;
  onUpdateRenderSettings: (updated: Partial<RenderSettings>) => void;
}

export function Properties({
  selectedObject,
  renderSettings,
  activeTab,
  onTabChange,
  onUpdateObject,
  onUpdateRenderSettings,
}: PropertiesProps) {
  
  // Custom categories list matching Blender's properties icons
  const tabs = [
    { id: 'render' as PropertiesTab, title: 'Render Properties', icon: <Camera className="w-4 h-4" /> },
    { id: 'world' as PropertiesTab, title: 'World Properties', icon: <Globe2 className="w-4 h-4" /> },
    { id: 'object' as PropertiesTab, title: 'Object Properties', icon: <Compass className="w-4 h-4 text-orange-400" /> },
    { id: 'modifier' as PropertiesTab, title: 'Modifier Properties', icon: <Wrench className="w-4 h-4 text-cyan-400" /> },
    { id: 'material' as PropertiesTab, title: 'Material Properties', icon: <Palette className="w-4 h-4 text-red-400" /> },
    { id: 'physics' as PropertiesTab, title: 'Physics Properties', icon: <Activity className="w-4 h-4 text-emerald-400" /> },
  ];

  // Axis specific render helpers
  const renderVectorInput = (
    label: string,
    vector: [number, number, number],
    onChange: (newVector: [number, number, number]) => void,
    min: number,
    max: number,
    step: number = 0.1
  ) => {
    return (
      <div className="flex flex-col gap-1.5 mb-3 bg-[#181819] p-2 rounded border border-[#2b2b2c]">
        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">{label}</span>
        <div className="grid grid-cols-3 gap-2">
          {['X', 'Y', 'Z'].map((axis, idx) => (
            <div key={axis} className="flex flex-col gap-0.5">
              <label className="text-[9px] text-gray-400 font-bold font-mono text-center bg-[#252526] py-0.5 rounded-t select-none border-b border-[#111]">
                {axis}
              </label>
              <input
                type="number"
                min={min}
                max={max}
                step={step}
                value={Number((vector[idx] || 0).toFixed(2))}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const nextVector = [...vector] as [number, number, number];
                  nextVector[idx] = val;
                  onChange(nextVector);
                }}
                className="w-full bg-[#1e1e1f] text-white border border-[#2e2e2f] rounded-b text-[10px] text-center font-mono py-1 outline-none focus:border-[#e87d0d]"
              />
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={vector[idx]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  const nextVector = [...vector] as [number, number, number];
                  nextVector[idx] = val;
                  onChange(nextVector);
                }}
                className="w-full h-1 cursor-pointer accent-[#e87d0d]"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full bg-[#202020] text-xs text-gray-300 select-none overflow-hidden font-sans border-t border-[#151516]">
      
      {/* Left properties categories selector (Blender N-panel style vertical tabs) */}
      <div className="w-11 bg-[#1a1a1a] border-r border-[#2b2b2b] flex flex-col items-center py-2 gap-1.5 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-all cursor-pointer relative group ${
              activeTab === tab.id 
                ? 'bg-[#3b3b3c] text-[#e87d0d] shadow border border-[#444445]' 
                : 'text-gray-500 hover:text-gray-300 hover:bg-[#252526]'
            }`}
          >
            {tab.icon}

            {/* Hover Tooltip */}
            <div className="absolute right-10 bg-[#161617] border border-[#303031] text-[10px] text-gray-200 py-1 px-2 rounded whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none duration-100 scale-95 group-hover:scale-100 origin-right transition-all z-30">
              {tab.title}
            </div>
          </button>
        ))}
      </div>

      {/* Main active sub-tab contents area */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#232323] custom-scrollbar">

        {/* 1. RENDER PROPERTIES */}
        {activeTab === 'render' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-gray-400" />
              <span>Cấu Hình Chi Tiết Render (cycles / eevee)</span>
            </h3>
            
            <div className="flex flex-col gap-3 bg-[#19191a] p-3 rounded border border-[#2c2c2f]">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-gray-500 font-mono uppercase font-bold">Render Engine (Thuật Toán Sơ Đồ)</span>
                <select 
                  value={renderSettings.renderEngine || 'eevee'}
                  onChange={(e) => onUpdateRenderSettings({ renderEngine: e.target.value as any })}
                  className="w-full bg-[#272728] border border-[#3e3e3f] py-1 px-1.5 rounded text-white text-xs outline-none cursor-pointer focus:border-[#e87d0d]"
                >
                  <option value="eevee">EEVEE (Real-time Next-Gen PBR)</option>
                  <option value="cycles">Cycles (Ray-Traced Realistic Ambient)</option>
                  <option value="workbench">Workbench (Viewport Studio Clay Draft)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#29292a]">
                <div className="flex justify-between text-[11px]">
                  <span>Render Samples count (Số Điểm Thử)</span>
                  <span className="font-mono text-white font-bold">{renderSettings.renderSamples || 128} samples</span>
                </div>
                <input 
                  type="range"
                  min="16"
                  max="512"
                  step="16"
                  value={renderSettings.renderSamples || 128}
                  onChange={(e) => onUpdateRenderSettings({ renderSamples: parseInt(e.target.value) })}
                  className="w-full text-orange-400 cursor-pointer"
                />
              </div>

              <div className="h-px bg-[#2d2d2f] my-1"></div>

              <div className="flex items-center justify-between">
                <span>Cycles Shadows (Đổ bóng 3D)</span>
                <input 
                  type="checkbox"
                  checked={renderSettings.shadows}
                  onChange={(e) => onUpdateRenderSettings({ shadows: e.target.checked })}
                  className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Ambient Occlusion (Độ Sáng Nền)</span>
                <input 
                  type="checkbox"
                  checked={renderSettings.ambientOcclusion}
                  onChange={(e) => onUpdateRenderSettings({ ambientOcclusion: e.target.checked })}
                  className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Bloom Post FX (Hào Quang)</span>
                <input 
                  type="checkbox"
                  checked={renderSettings.bloom}
                  onChange={(e) => onUpdateRenderSettings({ bloom: e.target.checked })}
                  className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                />
              </div>

              <div className="h-px bg-[#2d2d2f] my-1"></div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[11px]">
                  <span>Ambient Glow Power</span>
                  <span className="font-mono text-white">{(renderSettings.ambientIntensity || 0.8).toFixed(1)}x</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="3"
                  step="0.1"
                  value={renderSettings.ambientIntensity || 0.8}
                  onChange={(e) => onUpdateRenderSettings({ ambientIntensity: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            {/* Resolution output dimensions */}
            <div className="bg-[#1b1c1d] p-3 rounded border border-[#2b2b2d] flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider">Output Resolution (Kích Thước Ảnh)</span>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div>
                  <label className="text-[9px] text-gray-400 font-mono">X Resolution</label>
                  <input 
                    type="number"
                    value={renderSettings.resolutionX || 1920}
                    onChange={(e) => onUpdateRenderSettings({ resolutionX: parseInt(e.target.value) || 1920 })}
                    className="w-full bg-[#272728] border border-[#3e3e3f] py-1 px-1.5 rounded text-white text-xs outline-none focus:border-[#e87d0d] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-gray-400 font-mono">Y Resolution</label>
                  <input 
                    type="number"
                    value={renderSettings.resolutionY || 1080}
                    onChange={(e) => onUpdateRenderSettings({ resolutionY: parseInt(e.target.value) || 1080 })}
                    className="w-full bg-[#272728] border border-[#3e3e3f] py-1 px-1.5 rounded text-white text-xs outline-none focus:border-[#e87d0d] font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. WORLD PROPERTIES */}
        {activeTab === 'world' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2 flex items-center gap-1">
              <Globe2 className="w-3.5 h-3.5 text-orange-400" />
              <span>World Coordinates</span>
            </h3>
            
            <div className="flex flex-col gap-3.5 bg-[#19191a] p-3 rounded border border-[#2c2c2f]">
              <div className="flex flex-col gap-2">
                <span>Sky Type (Kiểu Nền)</span>
                <select 
                  value={renderSettings.backgroundType}
                  onChange={(e) => onUpdateRenderSettings({ backgroundType: e.target.value as any })}
                  className="w-full bg-[#272728] border border-[#3e3e3f] py-1 px-1.5 rounded text-white text-xs outline-none cursor-pointer focus:border-[#e87d0d]"
                >
                  <option value="viewport">Standard Blender Grey</option>
                  <option value="color">Custom Flat ColorSwatch</option>
                  <option value="sky">Procedural Cosmic Sky</option>
                </select>
              </div>

              {renderSettings.backgroundType === 'color' && (
                <div className="flex items-center justify-between gap-1">
                  <span>Custom Color</span>
                  <div className="flex items-center gap-1.5">
                    <input 
                      type="color"
                      value={renderSettings.backgroundColor}
                      onChange={(e) => onUpdateRenderSettings({ backgroundColor: e.target.value })}
                      className="w-7 h-7 bg-transparent border-0 cursor-pointer outline-none rounded shrink-0"
                    />
                    <span className="font-mono text-[10px] uppercase text-gray-400">{renderSettings.backgroundColor}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Presets */}
            <div className="bg-[#1b1c1d] p-3 rounded border border-[#2b2b2d] flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider">Atmospheric Presets</span>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button 
                  onClick={() => onUpdateRenderSettings({ backgroundType: 'sky', ambientIntensity: 0.8 })}
                  className="bg-[#2a2a2b] hover:bg-[#343435] py-1 rounded text-[10px] duration-75 text-gray-200 cursor-pointer"
                >
                  Cosmic Dawn
                </button>
                <button 
                  onClick={() => onUpdateRenderSettings({ backgroundType: 'viewport', ambientIntensity: 1.0 })}
                  className="bg-[#2a2a2b] hover:bg-[#343435] py-1 rounded text-[10px] duration-75 text-gray-200 cursor-pointer"
                >
                  Studio Grey
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. OBJECT TRANSFORMS */}
        {activeTab === 'object' && (
          selectedObject ? (
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2 flex items-center justify-between">
                <span>Object properties</span>
                <span className="text-[10px] bg-amber-500/10 border border-amber-500/30 text-[#e87d0d] px-1.5 py-0.5 rounded font-mono capitalize">
                  {selectedObject.type.replace('_', ' ')}
                </span>
              </h3>

              {/* Rename field */}
              <div className="flex flex-col gap-1.5 bg-[#19191a] p-2.5 rounded border border-[#2c2c2f] mb-1">
                <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider font-mono">Entity Name</label>
                <input 
                  type="text"
                  value={selectedObject.name}
                  onChange={(e) => onUpdateObject({ name: e.target.value })}
                  className="w-full bg-[#252526] border border-[#3c3c3d] text-white px-2 py-1.5 rounded outline-none text-xs focus:border-[#e87d0d]"
                />
              </div>

              {/* Vectors (Location, Rotation, Scale) */}
              {renderVectorInput('Location (Tọa Độ)', selectedObject.position, (vec) => onUpdateObject({ position: vec }), -10, 10, 0.1)}
              {renderVectorInput('Rotation (Góc Xoay)', selectedObject.rotation, (vec) => onUpdateObject({ rotation: vec }), 0, 360, 1)}
              {renderVectorInput('Scale (Tỷ lệ thu phóng)', selectedObject.scale, (vec) => onUpdateObject({ scale: vec }), 0.1, 10, 0.1)}
              
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-gray-500 flex-col gap-2 py-12">
              <Compass className="w-8 h-8 text-gray-600" />
              <p className="text-[11px] font-mono leading-normal">
                No object selected in outliner.<br/>Nhấp vào vật thể trong Canvas<br/>hoặc danh sách để chỉnh sửa.
              </p>
            </div>
          )
        )}

        {/* 4. MODIFIERS PROPERTIES */}
        {activeTab === 'modifier' && (
          selectedObject ? (
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2 flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                <span>Scene Modifiers (bộ lọc biến thể)</span>
              </h3>
              
              {/* Subdivision Surface modifier settings */}
              <div className="bg-[#19191a] p-3 rounded border border-[#2c2c2f] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-[11px] text-slate-200">Subdivision Surface (Khối mịn)</span>
                    <span className="text-[9px] text-gray-500">Smooth high-poly segments interpolation</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedObject.subdivision || false}
                    onChange={(e) => onUpdateObject({ subdivision: e.target.checked })}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>

                {selectedObject.subdivision && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-[#2a2a2b] animate-fade-in text-[11px]">
                    <div className="flex justify-between items-center">
                      <span>Subdivision Level (Độ Chi Tiết)</span>
                      <span className="font-mono text-[#e87d0d] font-bold">{selectedObject.subdivisionLevels || 1} levels</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="3"
                      step="1"
                      value={selectedObject.subdivisionLevels || 1}
                      onChange={(e) => onUpdateObject({ subdivisionLevels: parseInt(e.target.value) })}
                      className="w-full text-cyan-400 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Array modifier settings */}
              <div className="bg-[#19191a] p-3 rounded border border-[#2c2c2f] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-[11px] text-slate-200">Array modifier (Tạo bản nhái)</span>
                    <span className="text-[9px] text-gray-500">Duplicate and offset in 3D dimensions</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedObject.arrayCount > 0}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      onUpdateObject({ arrayCount: enabled ? 3 : 0 });
                    }}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>

                {selectedObject.arrayCount > 0 && (
                  <div className="flex flex-col gap-2.5 pt-2 border-t border-[#2a2a2b] animate-fade-in">
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Replicas Count:</span>
                      <span className="font-mono text-orange-400 font-bold">{selectedObject.arrayCount} units</span>
                    </div>
                    <input 
                      type="range"
                      min="2"
                      max="10"
                      step="1"
                      value={selectedObject.arrayCount}
                      onChange={(e) => onUpdateObject({ arrayCount: parseInt(e.target.value) })}
                      className="w-full text-cyan-400 cursor-pointer"
                    />

                    {renderVectorInput('Replication Offset', selectedObject.arrayOffset || [1.5, 0, 0], (vec) => onUpdateObject({ arrayOffset: vec }), -5, 5, 0.1)}
                  </div>
                )}
              </div>

              {/* Bevel modifier settings */}
              <div className="bg-[#19191a] p-3 rounded border border-[#2c2c2f] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-[11px] text-slate-200">Bevel Modifier (Vát Góc Cạnh)</span>
                    <span className="text-[9px] text-gray-500">Rounds sharp 3D box vertex profiles</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedObject.bevel || false}
                    onChange={(e) => onUpdateObject({ bevel: e.target.checked })}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>

                {selectedObject.bevel && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-[#2a2a2b] animate-fade-in text-[11px]">
                    <div className="flex justify-between items-center">
                      <span>Bevel Width Offset</span>
                      <span className="font-mono text-cyan-400 font-bold">{(selectedObject.bevelWidth || 0.1).toFixed(2)}m</span>
                    </div>
                    <input 
                      type="range"
                      min="0.01"
                      max="0.4"
                      step="0.01"
                      value={selectedObject.bevelWidth || 0.1}
                      onChange={(e) => onUpdateObject({ bevelWidth: parseFloat(e.target.value) })}
                      className="w-full text-[#e87d0d] cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Wireframe overlay modifier */}
              <div className="bg-[#19191a] p-3 rounded border border-[#2c2c2f] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] text-slate-200">Wireframe Mesh overlays (Lưới Khung)</span>
                  <input
                    type="checkbox"
                    checked={selectedObject.wireframeModifier}
                    onChange={(e) => onUpdateObject({ wireframeModifier: e.target.checked })}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>
                <p className="text-[10px] text-gray-500 leading-normal">
                  Fades rendering of face surfaces, drawing only connecting vertices contours.
                </p>
              </div>

            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-gray-500 py-12 flex-col gap-2">
              <Wrench className="w-8 h-8 text-gray-600" />
              <p className="text-[11px] font-mono">Select an object to add modifiers.</p>
            </div>
          )
        )}

        {/* 5. MATERIAL PROPERTIES */}
        {activeTab === 'material' && (
          selectedObject && selectedObject.type !== 'camera' && selectedObject.type !== 'light_point' && selectedObject.type !== 'light_sun' ? (
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2">Material properties</h3>
              
              <div className="flex flex-col gap-4 bg-[#19191a] p-3.5 rounded border border-[#2c2c2f]">
                {/* Surface tint color */}
                <div className="flex items-center justify-between border-b border-[#2d2d2f] pb-3">
                  <span className="text-[11px] font-bold">Base Color (Màu Sắc)</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color"
                      value={selectedObject.color}
                      onChange={(e) => onUpdateObject({ color: e.target.value })}
                      className="w-8 h-8 cursor-pointer bg-transparent border-0 outline-none"
                    />
                    <span className="font-mono text-[10px] uppercase text-slate-400">{selectedObject.color}</span>
                  </div>
                </div>

                {/* Roughness (0: mirrors surface, 1: rough diffuse) */}
                <div className="flex flex-col gap-2.5 border-b border-[#2d2d2f] pb-3">
                  <div className="flex justify-between items-center text-[11px]">
                    <span>Roughness (Độ Nhám Khô)</span>
                    <span className="font-mono text-[#e87d0d] font-bold">{Math.round((selectedObject.roughness || 0.5) * 100)}%</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={selectedObject.roughness || 0.5}
                    onChange={(e) => onUpdateObject({ roughness: parseFloat(e.target.value) })}
                    className="w-full text-amber-500 cursor-pointer"
                  />
                </div>

                {/* Metalness (0: plastic, 1: shiny mirror metal) */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex justify-between items-center text-[11px]">
                    <span>Metallic Gloss (Ánh Kim)</span>
                    <span className="font-mono text-[#e87d0d] font-bold">{Math.round((selectedObject.metalness || 0.1) * 100)}%</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={selectedObject.metalness || 0.1}
                    onChange={(e) => onUpdateObject({ metalness: parseFloat(e.target.value) })}
                    className="w-full text-[#e87d0d] cursor-pointer"
                  />
                </div>
              </div>

              {/* Wireframe fallback overlay */}
              <div className="bg-[#1b1c1d] p-3 rounded border border-[#2b2b2d] flex flex-col gap-2">
                <span className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider">Mesh Layout wireframes</span>
                <div className="flex items-center justify-between pt-1">
                  <span>Toggle wireframe mode</span>
                  <input 
                    type="checkbox"
                    checked={selectedObject.wireframe || false}
                    onChange={(e) => onUpdateObject({ wireframe: e.target.checked })}
                    className="w-4 h-4 cursor-pointer accent-[#e87d0d]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-gray-500 py-12 flex-col gap-2">
              <Palette className="w-8 h-8 text-gray-600" />
              <p className="text-[11px] font-mono leading-normal">
                {selectedObject ? 'Material settings not applicable\nfor Lights/Cameras.' : 'Select a 3D geometry object\nto edit its shaders.'}
              </p>
            </div>
          )
        )}

        {/* 6. PHYSICS PROPERTIES */}
        {activeTab === 'physics' && (
          selectedObject ? (
            <div className="flex flex-col gap-4 animate-fade-in">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono border-b border-[#2d2d2d] pb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Vật lý Simulation (physics Engine)</span>
              </h3>

              <div className="flex flex-col gap-3.5 bg-[#19191a] p-3 rounded border border-[#2c2c2f]">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-[11.5px] text-slate-200">Rigid Body (Khối Thể Cứng)</span>
                    <span className="text-[9px] text-gray-500">Calculate gravity, friction & bounce collision</span>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked={selectedObject.type === 'cube'}
                    className="w-4 h-4 cursor-pointer accent-emerald-500"
                  />
                </div>

                <div className="h-px bg-[#2a2a2b] my-1"></div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-gray-500 font-mono">Rigid Body Type</span>
                  <select className="w-full bg-[#272728] border border-[#3e3e3f] py-1 px-1.5 rounded text-white text-xs outline-none cursor-pointer focus:border-emerald-500">
                    <option value="active">Active (Rơi mộc, va chạm tự do)</option>
                    <option value="passive">Passive (Tĩnh, làm bệ đỡ đứng im)</option>
                  </select>
                </div>

                <div className="flex justify-between items-center text-[11px] mt-1">
                  <span>Mass Weight (Trọng Lượng)</span>
                  <span className="font-mono text-emerald-400 font-bold">1.00 kg</span>
                </div>
                <input 
                  type="range"
                  min="0.1"
                  max="10.0"
                  step="0.1"
                  defaultValue="1.0"
                  className="w-full text-emerald-500 cursor-pointer"
                />

                <div className="flex justify-between items-center text-[11px]">
                  <span>Surface Friction (Độ Ma Sát)</span>
                  <span className="font-mono text-emerald-400 font-bold">50%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="50"
                  className="w-full text-emerald-500 cursor-pointer"
                />

                <div className="flex justify-between items-center text-[11px]">
                  <span>Collision Bounciness (Độ Nảy Động)</span>
                  <span className="font-mono text-emerald-400 font-bold">0%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="0"
                  className="w-full text-emerald-500 cursor-pointer"
                />
              </div>

              <div className="bg-[#1b1c1d] p-3 rounded border border-[#2b2b2d] flex flex-col gap-1">
                <span className="text-[10px] text-emerald-500 font-mono uppercase font-bold tracking-wider">Passive Rigid Body presets</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  To bounce objects reliably, add a massive "Plane" mesh, set it to "Passive", then hit play spacebar!
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-gray-500 py-12 flex-col gap-2">
              <Activity className="w-8 h-8 text-gray-600" />
              <p className="text-[11px] font-mono">Select an object to enable physics.</p>
            </div>
          )
        )}

      </div>
    </div>
  );
}
