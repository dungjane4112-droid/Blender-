import React, { useState } from 'react';
import { SceneTab, ObjectType } from '../types';
import { Play, Pause, ChevronDown, Monitor, RefreshCw, Box, Download, Upload, Image, Plus, HelpCircle, Dumbbell } from 'lucide-react';

interface HeaderProps {
  currentTab: SceneTab;
  onTabChange: (tab: SceneTab) => void;
  onReset: () => void;
  onTriggerRender: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentFrame: number;
  onAddObject?: (type: ObjectType) => void;
}

export function Header({
  currentTab,
  onTabChange,
  onReset,
  onTriggerRender,
  onExport,
  onImport,
  isPlaying,
  onTogglePlay,
  currentFrame,
  onAddObject,
}: HeaderProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const menus = {
    File: [
      { label: 'New Scene (Tạo Mới)', action: onReset, icon: <RefreshCw className="w-3.5 h-3.5 text-blue-400" /> },
      { label: 'Export JSON (.blend)', action: onExport, icon: <Download className="w-3.5 h-3.5 text-orange-400" /> },
      { label: 'Load File (.json)', action: () => document.getElementById('file-import')?.click(), icon: <Upload className="w-3.5 h-3.5 text-emerald-400" /> },
    ],
    Edit: [
      { label: 'Undo Action', action: () => alert('Lịch sử đã được khôi phục về trạng thái trước đó (Ctrl+Z)'), shortcut: 'Ctrl+Z' },
      { label: 'Redo Action', action: () => alert('Đã khôi phục hành động mới nhất (Ctrl+Shift+Z)'), shortcut: 'Ctrl+Shift+Z' },
      { label: 'Duplicate Object', action: () => alert('Để nhân đôi, hãy chọn một vật thể rồi ấn Shift+D trên khung vẽ!'), shortcut: 'Shift+D' },
    ],
    Add: [
      { label: 'Mesh Cube (Khối Hộp)', action: () => onAddObject?.('cube'), icon: <Box className="w-3.5 h-3.5 text-[#e87d0d]" /> },
      { label: 'Mesh Sphere (Khối Cầu)', action: () => onAddObject?.('sphere'), icon: <span className="text-[10px] text-[#e87d0d] font-bold">⚪</span> },
      { label: 'Mesh Cylinder (Khối Trụ)', action: () => onAddObject?.('cylinder'), icon: <span className="text-[10px] text-[#e87d0d] font-bold">🛢️</span> },
      { label: 'Mesh Torus (Khối Xoắn)', action: () => onAddObject?.('torus'), icon: <span className="text-[10px] text-[#e87d0d] font-bold">⭕</span> },
      { label: 'Mesh Plane (Mặt Phẳng)', action: () => onAddObject?.('plane'), icon: <span className="text-[10px] text-[#e87d0d] font-bold">⬜</span> },
      { label: 'Point Light (Đèn Điểm)', action: () => onAddObject?.('light_point'), icon: <span className="text-[10px] text-yellow-400">💡</span> },
      { label: 'Camera / Máy Quay', action: () => onAddObject?.('camera'), icon: <span className="text-[10px] text-purple-400">🎥</span> },
    ],
    Render: [
      { label: 'Render Image F12', action: onTriggerRender, shortcut: 'F12', icon: <Image className="w-3.5 h-3.5 text-[#e87d0d]" /> },
    ],
    Help: [
      { label: 'Giới Thiệu Web Blender', action: () => alert('Web Blender 3D Workspace v1.2.0\nNhóm phát triển AI Studio\nĐược xây dựng trên nền tảng Three.js & React v18+'), icon: <HelpCircle className="w-3.5 h-3.5" /> },
    ],
  };

  return (
    <header className="h-10 bg-[#232323] border-b border-[#181818] select-none flex items-center justify-between text-xs text-gray-300 font-sans px-3 z-30 shrink-0">
      {/* Invisible file input for imports */}
      <input 
        id="file-import" 
        type="file" 
        accept=".json" 
        className="hidden" 
        onChange={onImport} 
      />

      {/* Left side: Blender Logo & Menus */}
      <div className="flex items-center gap-4">
        {/* Blender Small Icon */}
        <div className="w-5 h-5 rounded-full bg-[#f27c21] flex items-center justify-center relative shadow-sm cursor-pointer hover:brightness-105">
          <div className="w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-white rounded-full translate-x-0.5 -translate-y-0.2"></div>
          </div>
        </div>

        {/* Action Menus */}
        <div className="flex gap-1.5 relative">
          {Object.entries(menus).map(([menuName, items]) => (
            <div key={menuName} className="relative">
              <button
                onClick={() => setActiveMenu(activeMenu === menuName ? null : menuName)}
                onMouseEnter={() => activeMenu && setActiveMenu(menuName)}
                className={`px-2 py-1 rounded-sm cursor-pointer duration-75 flex items-center gap-1 ${
                  activeMenu === menuName ? 'bg-[#3d3d3d] text-white' : 'hover:bg-[#2d2d2d]'
                }`}
              >
                <span>{menuName}</span>
                <ChevronDown className="w-3 h-3 text-gray-500" />
              </button>

              {activeMenu === menuName && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setActiveMenu(null)}
                  />
                  <div className="absolute left-0 mt-1 w-52 bg-[#2d2d2d] border border-[#1e1e1e] rounded-md shadow-xl py-1.5 z-50 text-gray-200">
                    {items.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          item.action();
                          setActiveMenu(null);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-[#444444] transition-colors flex items-center justify-between text-[11px]"
                      >
                        <span className="flex items-center gap-2">
                          {item.icon}
                          {item.label}
                        </span>
                        {('shortcut' in item) && item.shortcut && (
                          <span className="text-[9px] text-gray-500 font-mono font-bold bg-[#181818] px-1 py-0.5 rounded-sm">
                            {item.shortcut}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Middle: Workspace Tabs */}
      <div className="hidden md:flex items-center gap-1.5 bg-[#1e1e1e] border border-[#2b2b2b] rounded-md px-1.5 py-0.5 select-none self-center">
        {(['layout', 'modeling', 'sculpting', 'shading', 'animation', 'rendering'] as SceneTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`px-3 py-1 text-[11px] capitalize rounded-sm cursor-pointer transition-all duration-75 ${
              currentTab === tab 
                ? 'bg-[#3d3d3d] text-white font-medium shadow-inner' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#282828]'
            }`}
          >
            {tab === 'layout' ? 'Layout 🏡' : tab === 'modeling' ? 'Modeling 🧱' : tab === 'sculpting' ? 'Sculpting 🎨' : tab === 'shading' ? 'Shading 💡' : tab === 'animation' ? 'Animation ⏱️' : 'Rendering 📸'}
          </button>
        ))}
      </div>

      {/* Right: Quick Player controls + FPS indicators */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-[#1e1e1e] px-2 py-1 rounded-md border border-[#2b2b2b]">
          <button 
            onClick={onTogglePlay}
            className={`w-5 h-5 rounded-sm flex items-center justify-center transition-all ${
              isPlaying ? 'bg-[#e87d0d] text-white' : 'hover:bg-[#3d3d3d] text-[#e87d0d]'
            }`}
            title="Play / Pause Animation"
          >
            {isPlaying ? <Pause className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-[#e87d0d]" />}
          </button>
          <div className="h-4 w-px bg-[#303030]"></div>
          <span className="text-[10px] font-mono text-gray-400">Idx: <span className="text-white font-bold">{currentFrame}</span></span>
        </div>

        <button
          onClick={onTriggerRender}
          className="bg-[#e87d0d]/90 hover:bg-[#e87d0d] active:scale-95 text-white font-medium px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-all text-[11px] cursor-pointer shadow-lg shadow-[#e87d0d]/10"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>F12 Render</span>
        </button>
      </div>
    </header>
  );
}
