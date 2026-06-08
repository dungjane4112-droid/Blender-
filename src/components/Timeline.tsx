import React from 'react';
import { BlenderObject, Keyframe } from '../types';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Key, 
  Trash2,
  ListRestart
} from 'lucide-react';

interface TimelineProps {
  currentFrame: number;
  onFrameChange: (frame: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  selectedObject: BlenderObject | null;
  onInsertKeyframe: () => void;
  onDeleteKeyframe: () => void;
}

export function Timeline({
  currentFrame,
  onFrameChange,
  isPlaying,
  onTogglePlay,
  selectedObject,
  onInsertKeyframe,
  onDeleteKeyframe,
}: TimelineProps) {
  
  const startFrame = 1;
  const endFrame = 250;

  // Render tiny tickmarks for the Blender timeline track
  const renderFrameTicks = () => {
    const ticks = [];
    const step = 5; // Label every 10 frames
    
    // Keyframes mapping
    const keyframedFrames = new Set(selectedObject?.keyframes.map(k => k.frame) || []);

    for (let f = startFrame; f <= endFrame; f++) {
      const hasKeyframe = keyframedFrames.has(f);
      const isLabeled = f % 10 === 0 || f === 1 || f === 250;

      ticks.push(
        <div 
          key={f} 
          onClick={() => onFrameChange(f)}
          className="flex flex-col items-center cursor-pointer min-w-[12px] group relative select-none"
        >
          {/* Diamond keyframe representation */}
          <div className="h-2 flex items-center justify-center">
            {hasKeyframe && (
              <div 
                className={`w-1.5 h-1.5 rotate-45 border ${
                  currentFrame === f 
                    ? 'bg-[#f4be18] border-[#fff]' 
                    : 'bg-[#e87d0d] border-[#30261e]'
                } shadow-sm animate-pulse`} 
                title={`Keyframe at Frame ${f}`}
              />
            )}
          </div>

          {/* Tick mark line */}
          <div className={`w-0.5 rounded-full ${
            currentFrame === f 
              ? 'h-3 bg-[#e87d0d]' 
              : hasKeyframe 
                ? 'h-2 bg-[#f4be18]' 
                : isLabeled 
                  ? 'h-2 bg-gray-500' 
                  : 'h-1 bg-[#444444] group-hover:bg-slate-500'
          }`} />

          {/* Label under */}
          <span className={`text-[8px] mt-1 font-mono leading-none ${
            currentFrame === f 
              ? 'text-[#e87d0d] font-bold' 
              : isLabeled 
                ? 'text-gray-400' 
                : 'text-transparent group-hover:text-gray-500'
          }`}>
            {f}
          </span>
        </div>
      );
    }
    return ticks;
  };

  const handleTimelineTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = e.currentTarget;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const frame = Math.round(startFrame + percentage * (endFrame - startFrame));
    onFrameChange(Math.max(startFrame, Math.min(endFrame, frame)));
  };

  return (
    <div className="h-16 bg-[#212122] border-t border-[#181819] flex items-center justify-between text-xs text-gray-300 font-sans px-4 select-none z-20 shrink-0">
      
      {/* 1. Left side: Timeline Controls bar */}
      <div className="flex items-center gap-1">
        
        {/* Playback Controls */}
        <button 
          onClick={() => onFrameChange(startFrame)}
          className="p-1.5 rounded-sm hover:bg-[#323233] text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Jump to Start Frame (Shift+Left)"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>

        <button 
          onClick={onTogglePlay}
          className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
            isPlaying 
              ? 'bg-[#e87d0d]/90 text-white hover:bg-[#e87d0d]' 
              : 'hover:bg-[#323233] text-gray-400 hover:text-[#e87d0d]'
          }`}
          title={isPlaying ? "Pause Animation" : "Play Animation (Spacebar)"}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-[#c1c1c1] hover:fill-[#e87d0d]" />}
        </button>

        <button 
          onClick={() => onFrameChange(endFrame)}
          className="p-1.5 rounded-sm hover:bg-[#323233] text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Jump to End Frame (Shift+Right)"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-[#3a3a3b] mx-1"></div>

        {/* Dynamic Keyframing Panel */}
        {selectedObject ? (
          <div className="flex items-center gap-1 bg-[#1a1a1b] border border-[#2e2e2f] p-0.5 rounded-md">
            <button
              onClick={onInsertKeyframe}
              className="px-2 py-1 bg-amber-500/10 hover:bg-[#e87d0d] border border-amber-500/20 hover:border-amber-500 text-amber-400 hover:text-white rounded-sm text-[10px] uppercase font-mono font-bold flex items-center gap-1 transition-all"
              title="Insert Keyframe (Transformations key at active frame)"
            >
              <Key className="w-3 h-3" />
              <span>Insert (I)</span>
            </button>
            
            {selectedObject.keyframes.some(k => k.frame === currentFrame) && (
              <button
                onClick={onDeleteKeyframe}
                className="p-1 bg-red-950/25 hover:bg-red-800 text-red-400 hover:text-white border border-red-500/15 rounded-sm transition-all cursor-pointer"
                title="Wipe keyframe at this position index"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <span className="text-[10px] text-gray-600 font-mono italic select-none pl-1">Select mesh to animate</span>
        )}
      </div>

      {/* 2. Middle side: Visual Timeline Scrubber and tickmarks */}
      <div className="flex-1 mx-4 relative h-full flex flex-col justify-center overflow-x-hidden p-1 select-none">
        {/* Scrubber slider track overlay */}
        <div 
          onClick={handleTimelineTrackClick}
          className="absolute inset-0 z-10 cursor-pointer" 
        />
        
        {/* Track runner */}
        <div className="h-6 w-full relative flex justify-between select-none">
          {renderFrameTicks()}

          {/* Highlight Red line indicator showing active frame */}
          <div 
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 pointer-events-none transition-all duration-75 z-20 shadow shadow-red-500/50"
            style={{
              left: `calc(${(currentFrame - startFrame) / (endFrame - startFrame) * 100}% - 1px)`
            }}
          >
            <div className="w-4 h-4 bg-red-500 text-[8px] font-mono font-bold text-white flex items-center justify-center rounded-sm absolute -top-[16px] -left-[7px] uppercase select-none">
              {currentFrame}
            </div>
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full absolute top-[22px] -left-[2px]" />
          </div>
        </div>
      </div>

      {/* 3. Right side: Time indices inputs values */}
      <div className="flex items-center gap-2 bg-[#1b1c1d] px-2 py-1 rounded-md border border-[#2b2b2d] font-mono text-[10px] text-gray-400 select-none">
        <span>Start: <span className="text-white">1</span></span>
        <span className="text-[#3c3c3d]">|</span>
        <span>End: <span className="text-white">250</span></span>
        <span className="text-[#3c3c3d]">|</span>
        <span>Frame rate: <span className="text-emerald-400 font-bold">24 FPS</span></span>
      </div>
    </div>
  );
}
