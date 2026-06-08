import React from 'react';
import { BlenderObject } from '../types';
import { Box, Code, Sparkles, FolderOpen, Heart, Landmark, HelpCircle } from 'lucide-react';

interface SplashProps {
  onClose: () => void;
  onResetScene: () => void;
}

export function Splash({ onClose, onResetScene }: SplashProps) {
  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 text-gray-200"
      onClick={onClose}
    >
      <div 
        className="w-[580px] bg-[#222222] border border-[#3d3d3d] rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner Artwork Area */}
        <div className="h-44 relative bg-gradient-to-tr from-[#e87d0d]/30 via-[#3a352d]/80 to-[#121213] flex items-end justify-between p-5 border-b border-[#303030]">
          <div className="flex items-center gap-3">
            {/* Custom SVG Orange Blender Logo */}
            <div className="w-12 h-12 rounded-full bg-[#f27c21] flex items-center justify-center shadow-lg relative shrink-0">
              <div className="w-8 h-8 rounded-full border-[3px] border-white flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full translate-x-1 -translate-y-0.5"></div>
              </div>
              <div className="absolute right-0 top-1 w-2.5 h-1.5 bg-white rounded-full rotate-45"></div>
              <div className="absolute right-1 top-2.5 w-2 h-1 bg-white rounded-full"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wider text-white font-sans flex items-center gap-2">
                Blender <span className="text-[#f27c21] font-mono font-medium text-lg leading-none bg-[#30261e] px-2 py-0.5 rounded-sm border border-[#e8 >7d0d]/20">Web 3D</span>
              </h1>
              <p className="text-xs text-gray-400 font-sans mt-0.5">v1.1.0 LTS • Powered by React & Three.js</p>
            </div>
          </div>
          <div className="text-right text-[10px] text-gray-400 font-mono hidden sm:block">
            <p>Artwork: "Procedural Workspace"</p>
            <p>Developer Edition</p>
          </div>
        </div>

        {/* Content Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 text-sm">
          {/* Left Column: Quick Actions */}
          <div className="p-5 border-r border-[#303030] flex flex-col gap-4">
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 font-mono">New File</h2>
              <div className="flex flex-col gap-1.5">
                <button 
                  onClick={() => { onResetScene(); onClose(); }}
                  className="w-full text-left bg-transparent hover:bg-[#3d3d3d] active:bg-[#444444] text-white px-3 py-1.5 rounded-sm transition-colors text-xs flex items-center gap-2"
                >
                  <Box className="w-4 h-4 text-[#e87d0d]" />
                  <span>General Starter Scene</span>
                </button>
                <button 
                  onClick={onClose}
                  className="w-full text-left bg-transparent hover:bg-[#3d3d3d] text-gray-300 px-3 py-1.5 rounded-sm transition-colors text-xs flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Minimal Canvas (Empty)</span>
                </button>
                <button 
                  onClick={onClose}
                  className="w-full text-left bg-transparent hover:bg-[#3d3d3d] text-gray-300 px-3 py-1.5 rounded-sm transition-colors text-xs flex items-center gap-2"
                >
                  <Code className="w-4 h-4 text-blue-400" />
                  <span>Scripting Sandbox</span>
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 font-mono">Open</h2>
              <button 
                onClick={onClose}
                className="w-full text-left bg-transparent hover:bg-[#3d3d3d] text-gray-300 px-3 py-1.5 rounded-sm transition-colors text-xs flex items-center gap-2"
              >
                <FolderOpen className="w-4 h-4 text-amber-500" />
                <span>Open Local Scene file (.blend)</span>
              </button>
            </div>
          </div>

          {/* Right Column: Recent Scenes & Support */}
          <div className="p-5 flex flex-col gap-4 justify-between bg-[#1e1e1e]">
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 font-mono">Recent Files</h2>
              <ul className="flex flex-col gap-1 text-xs">
                <li>
                  <button 
                    onClick={onClose}
                    className="w-full text-left py-1 px-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] duration-75 block overflow-hidden text-ellipsis whitespace-nowrap"
                  >
                    🏡 cozy_lowpoly_livingroom.blend
                  </button>
                </li>
                <li>
                  <button 
                    onClick={onClose}
                    className="w-full text-left py-1 px-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] duration-75 block overflow-hidden text-ellipsis whitespace-nowrap"
                  >
                    🍩 glass_donut_sculpt.blend
                  </button>
                </li>
                <li>
                  <button 
                    onClick={onClose}
                    className="w-full text-left py-1 px-1.5 rounded-sm text-gray-300 hover:text-white hover:bg-[#3d3d3d] duration-75 block overflow-hidden text-ellipsis whitespace-nowrap"
                  >
                    ⚔️ stylized_fantasy_sword.blend
                  </button>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-[#303030]">
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <a href="#github" className="hover:text-white flex items-center gap-1">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>Blender.org</span>
                </a>
                <a href="#manual" className="hover:text-white flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>User Manual</span>
                </a>
              </div>
              <p className="text-[10px] text-gray-500 leading-normal flex items-center gap-1">
                <Heart className="w-3 h-3 text-[#f27c21] fill-[#f27c21]" />
                <span>Web Clone for learning & prototyping</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer info press space to close */}
        <div className="bg-[#151515] px-5 py-2 text-center text-[10px] text-gray-500 border-t border-[#2a2a2a]">
          Click anywhere outside to start creations — Hãy nhấp chuột vào ngoài để bắt đầu biên tập
        </div>
      </div>
    </div>
  );
}
