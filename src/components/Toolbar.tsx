import React from 'react';
import { ToolType, ObjectType, SceneTab } from '../types';
import { 
  Move, 
  RotateCw, 
  Maximize2, 
  MousePointer, 
  Disc, 
  Plus, 
  Box, 
  Sparkle, 
  Tv,
  Brush,
  Fingerprint,
  Sparkles,
  Hand,
  Scissors,
  Wand2
} from 'lucide-react';

interface ToolbarProps {
  activeTool: ToolType;
  onToolSelect: (tool: ToolType) => void;
  onAddObject: (type: ObjectType) => void;
  currentTab: SceneTab;
}

export function Toolbar({ activeTool, onToolSelect, onAddObject, currentTab }: ToolbarProps) {
  // Define tools dynamically based on the current scene editor tab!
  const isSculptMode = currentTab === 'sculpting';

  const generalTools = [
    { type: 'select' as ToolType, label: 'Select Tool (W)', icon: <MousePointer className="w-4 h-4" />, color: 'bg-[#e87d0d]' },
    { type: 'cursor' as ToolType, label: '3D Cursor (Shift+C)', icon: <Disc className="w-4 h-4" />, color: 'bg-red-500' },
    { type: 'move' as ToolType, label: 'Move / Grab (G)', icon: <Move className="w-4 h-4" />, color: 'bg-blue-500' },
    { type: 'rotate' as ToolType, label: 'Rotate (R)', icon: <RotateCw className="w-4 h-4" />, color: 'bg-green-500' },
    { type: 'scale' as ToolType, label: 'Scale (S)', icon: <Maximize2 className="w-4 h-4" />, color: 'bg-purple-500' },
  ];

  const sculptBrushes = [
    { type: 'sculpt_draw' as ToolType, label: 'Draw Sculpt Brush (X)', icon: <Sparkles className="w-4 h-4 text-[#4fbaef]" />, color: 'bg-[#4fbaef]' },
    { type: 'sculpt_clay' as ToolType, label: 'Clay Strips (C)', icon: <Fingerprint className="w-4 h-4 text-[#ef8a4f]" />, color: 'bg-[#ef8a4f]' },
    { type: 'sculpt_smooth' as ToolType, label: 'Smooth Surface (Shift+S)', icon: <Brush className="w-4 h-4 text-[#e2b13c]" />, color: 'bg-[#e2b13c]' },
    { type: 'sculpt_grab' as ToolType, label: 'Grab / Pull Brush (G)', icon: <Hand className="w-4 h-4 text-[#4fe0b2]" />, color: 'bg-[#4fe0b2]' },
  ];

  const additions = [
    { type: 'cube' as ObjectType, label: 'Khối Hộp (Mesh Cube)', icon: <Box className="w-4 h-4 text-[#e87d0d]" /> },
    { type: 'sphere' as ObjectType, label: 'Khối Cầu (Mesh Sphere)', icon: <span className="text-xs font-bold font-mono text-[#e87d0d]">⚪</span> },
    { type: 'cylinder' as ObjectType, label: 'Khối Trụ (Mesh Cylinder)', icon: <span className="text-xs font-bold font-mono text-[#e87d0d]">🛢️</span> },
    { type: 'torus' as ObjectType, label: 'Khối Xoắn (Mesh Torus)', icon: <span className="text-xs font-bold font-mono text-[#e87d0d]">⭕</span> },
    { type: 'plane' as ObjectType, label: 'Mặt Phẳng (Mesh Plane)', icon: <span className="text-xs font-bold font-mono text-[#e87d0d]">⬜</span> },
    { type: 'light_point' as ObjectType, label: 'Đèn Điểm (Point Light)', icon: <Sparkle className="w-4 h-4 text-yellow-400" /> },
    { type: 'camera' as ObjectType, label: 'Máy Quay / Camera', icon: <Tv className="w-4 h-4 text-blue-400" /> },
  ];

  const activeBrushesOrTools = isSculptMode ? sculptBrushes : generalTools;

  return (
    <div className="absolute left-3 top-3 bottom-3 w-12 bg-[#202020]/95 backdrop-blur-md rounded-lg border border-[#3d3d3d] shadow-2xl flex flex-col items-center py-4 justify-between select-none z-20">
      {/* Manipulators / Brushes */}
      <div className="flex flex-col gap-2 w-full px-2">
        <span className="text-[9px] text-[#8e8e8e] font-bold text-center self-center mb-1 uppercase tracking-wider">
          {isSculptMode ? 'Brush' : 'Tool'}
        </span>
        {activeBrushesOrTools.map((t) => {
          const isSelected = activeTool === t.type;
          return (
            <button
              id={`tool-btn-${t.type}`}
              key={t.type}
              onClick={() => onToolSelect(t.type)}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-all cursor-pointer relative group ${
                isSelected 
                  ? `${t.color || 'bg-[#e87d0d]'} text-white shadow-md` 
                  : 'text-gray-400 hover:text-white hover:bg-[#343434]'
              }`}
            >
              {t.icon}
              
              {/* Tooltip */}
              <div className="absolute left-11 bg-[#1a1a1b] border border-[#3c3c3d] text-gray-200 text-[10px] px-2 py-1 rounded shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 duration-100 pointer-events-none scale-95 group-hover:scale-100 origin-left">
                {t.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Decorative center divider */}
      <div className="w-6 h-px bg-[#363636]"></div>

      {/* Quick Add Meshes */}
      <div className="flex flex-col gap-2 w-full px-2">
        <span className="text-[9px] text-[#8e8e8e] font-bold text-center self-center mb-1 uppercase tracking-wider">Add</span>
        {additions.map((add) => (
          <button
            id={`add-btn-${add.type}`}
            key={add.type}
            onClick={() => onAddObject(add.type)}
            className="w-8 h-8 rounded-md flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#343434] hover:border hover:border-[#444444] transition-all cursor-pointer relative group"
          >
            {add.icon}
            
            {/* Tooltip */}
            <div className="absolute left-11 bg-[#1a1a1b] border border-[#3c3c3d] text-gray-200 text-[10px] px-2 py-1 rounded shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 duration-100 pointer-events-none scale-95 group-hover:scale-100 origin-left flex items-center gap-1">
              <Plus className="w-3 h-3 text-[#e87d0d]" />
              <span>{add.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Keyboard guide mini indicator */}
      <div className="text-[8px] text-gray-500 font-mono text-center select-none pt-2 border-t border-[#303030] w-8">
        {currentTab.substring(0, 4).toUpperCase()}
      </div>
    </div>
  );
}

