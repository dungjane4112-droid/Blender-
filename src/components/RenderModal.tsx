import React from 'react';
import { Camera, Download, X, HelpCircle, FileImage, Cpu } from 'lucide-react';

interface RenderModalProps {
  onClose: () => void;
  renderedImage: string | null;
}

export function RenderModal({ onClose, renderedImage }: RenderModalProps) {
  
  // Fictional realistic render stats
  const renderTime = (Math.random() * 0.4 + 0.1).toFixed(3);
  const memoryUsage = (Math.random() * 5 + 12).toFixed(2);
  const dateStr = new Date().toLocaleTimeString();

  return (
    <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md flex items-center justify-center z-50 text-gray-300 font-sans p-6">
      <div className="w-full max-w-4xl bg-[#202021] border border-[#3e3e40] rounded-lg shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
        
        {/* Render Result Header bar */}
        <div className="bg-[#242426] border-b border-[#181819] px-4 py-2.5 flex items-center justify-between text-xs font-bold leading-none select-none">
          <div className="flex items-center gap-2 text-white uppercase tracking-wider">
            <Camera className="w-4 h-4 text-[#e87d0d]" />
            <span>Blender Render [Render Result]</span>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1 hover:bg-[#3d3d3f] text-gray-400 hover:text-white rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info stats bar */}
        <div className="bg-[#19191a] border-b border-[#2d2d2f] px-4 py-1.5 flex items-center justify-between text-[10px] text-gray-400 font-mono select-none">
          <div className="flex gap-4">
            <span>Render Time: <span className="text-emerald-400 font-bold">{renderTime}s</span></span>
            <span>Memory Peak: <span className="text-cyan-400 font-bold">{memoryUsage} MB</span></span>
            <span>Slices: <span className="text-white">128 samples (Cycles-OptiX)</span></span>
          </div>
          <div className="hidden sm:block">
            <span>Captured Time: {dateStr}</span>
          </div>
        </div>

        {/* Main body (Display Render Snapshot) */}
        <div className="flex-1 bg-[#151516] p-6 flex items-center justify-center overflow-auto relative min-h-[300px]">
          {renderedImage ? (
            <div className="relative border-4 border-[#3e3e40] rounded bg-[#1e1e1f] shadow-lg max-w-full max-h-[50vh] overflow-hidden group">
              <img 
                src={renderedImage} 
                alt="Render result window" 
                className="max-w-full max-h-[50vh] object-contain block" 
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 duration-150 flex items-center justify-center transition-all p-4">
                <p className="text-xs text-center text-gray-200">
                  Full HD camera view snapshot captured successfully.<br/>Use action below to export.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 max-w-sm flex flex-col items-center gap-3">
              <Cpu className="w-12 h-12 text-[#e87d0d] animate-pulse" />
              <div>
                <p className="font-bold text-gray-300">Rendering frame...</p>
                <p className="text-xs text-gray-600 mt-1 leading-normal font-mono">
                  Loading vertices shader pipelines. Compelling lighting passes on raytraced shadows buffers.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions bar */}
        <div className="bg-[#242426] border-t border-[#181819] px-6 py-3 flex items-center justify-between text-xs">
          <div className="flex gap-1 items-center text-gray-400">
            <FileImage className="w-4 h-4 text-gray-500" />
            <span className="font-mono text-[10px]">Format: RGBA Byte 8bit | PNG Image</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#2d2d2f] hover:bg-[#3a3a3c] text-white rounded transition-all cursor-pointer font-medium"
            >
              Close Window
            </button>
            {renderedImage && (
              <a
                href={renderedImage}
                download={`rendered_scene_${Date.now()}.png`}
                className="px-4 py-1.5 bg-[#e87d0d] hover:bg-[#ff8f1c] text-white rounded shadow-md font-medium transition-all flex items-center gap-1.5 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Image (Save As)</span>
              </a>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
