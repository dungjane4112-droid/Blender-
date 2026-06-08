import React, { useState } from 'react';
import { BlenderObject, ObjectType } from '../types';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Trash2, 
  Search, 
  ChevronDown, 
  Tv, 
  Sparkle, 
  Box, 
  CircleDot, 
  Activity 
} from 'lucide-react';

interface OutlinerProps {
  objects: BlenderObject[];
  selectedObjectId: string | null;
  onSelectObject: (id: string | null) => void;
  onToggleVisibility: (id: string) => void;
  onToggleSelectable: (id: string) => void;
  onDeleteObject: (id: string) => void;
}

export function Outliner({
  objects,
  selectedObjectId,
  onSelectObject,
  onToggleVisibility,
  onToggleSelectable,
  onDeleteObject,
}: OutlinerProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const getIconForType = (type: ObjectType) => {
    switch (type) {
      case 'camera':
        return <Tv className="w-3.5 h-3.5 text-blue-400" />;
      case 'light_point':
      case 'light_sun':
        return <Sparkle className="w-3.5 h-3.5 text-yellow-400" />;
      case 'cube':
        return <Box className="w-3.5 h-3.5 text-orange-400" />;
      case 'sphere':
        return <CircleDot className="w-3.5 h-3.5 text-[#3b82f6]" />;
      default:
        return <Box className="w-3.5 h-3.5 text-gray-400" />;
    }
  };

  const filteredObjects = objects.filter((o) =>
    o.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#202020] border-b border-[#2b2b2b] select-none text-xs text-gray-300 font-sans">
      
      {/* Search Header panel styled like standard outliner header */}
      <div className="p-2 border-b border-[#181818] bg-[#1d1d1f] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 font-bold text-[10px] uppercase text-gray-400 tracking-wider">
          <ChevronDown className="w-3 h-3 text-gray-500" />
          Scene Collection
        </div>
        <div className="relative flex-1 max-w-[140px]">
          <input
            type="text"
            placeholder="Search outliner..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#151516] border border-[#2d2d2f] text-white text-[10px] pl-5 pr-1.5 py-1 rounded focus:outline-none focus:border-[#e87d0d]"
          />
          <Search className="w-3 h-3 text-gray-600 absolute left-1.5 top-1.5" />
        </div>
      </div>

      {/* Collection Tree List */}
      <div className="flex-1 overflow-y-auto p-1.5 flex flex-col gap-0.5 custom-scrollbar bg-[#1c1c1d]">
        
        {/* Collections Root Wrapper */}
        <div className="flex items-center gap-1.5 py-1 px-1.5 text-slate-400 text-[11px] font-medium font-mono select-none">
          📦 Collection ({filteredObjects.length})
        </div>

        {/* Scene Objects */}
        {filteredObjects.length === 0 ? (
          <div className="text-gray-600 text-center text-[10px] italic py-4">No scene objects matching query</div>
        ) : (
          filteredObjects.map((obj) => (
            <div
              key={obj.id}
              onClick={() => onSelectObject(obj.id)}
              className={`flex items-center justify-between px-2 py-1.5 rounded transition-colors group cursor-pointer ${
                selectedObjectId === obj.id
                  ? 'bg-[#3d3d3f] text-white font-medium shadow-inner border-l-[3px] border-[#e87d0d]'
                  : 'hover:bg-[#282829] text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2 pl-4 truncate">
                {getIconForType(obj.type)}
                <span className="truncate text-[11px]">{obj.name}</span>
              </div>

              {/* Toggles (Eye, Selectable, Trash) */}
              <div className="flex items-center gap-2 mr-1">
                {/* Visibility indicator */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(obj.id);
                  }}
                  className="p-1 hover:bg-[#343435] rounded-sm transition-colors cursor-pointer text-gray-500 hover:text-white"
                  title="Toggle viewport visibility"
                >
                  {obj.visible ? <Eye className="w-3 h-3 text-[#aaaaaa]" /> : <EyeOff className="w-3 h-3 text-[red]" />}
                </button>

                {/* Selecatable lock */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelectable(obj.id);
                  }}
                  className="p-1 hover:bg-[#343435] rounded-sm transition-colors cursor-pointer text-gray-500 hover:text-white"
                  title="Toggle selectability"
                >
                  {obj.selectable ? <Unlock className="w-3 h-3 text-[#aaaaaa]" /> : <Lock className="w-3 h-3 text-orange-400" />}
                </button>

                {/* Delete button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteObject(obj.id);
                  }}
                  className="p-1 hover:bg-red-950 hover:text-red-400 rounded-sm cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete object"
                >
                  <Trash2 className="w-3 h-3 group-hover:text-red-400 text-gray-600" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
