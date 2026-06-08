import React from 'react';
import { FileText, ImageIcon } from 'lucide-react';

export type InputMode = 'text' | 'image';

interface ModeToggleProps {
  mode: InputMode;
  onChange: (mode: InputMode) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onChange }) => {
  return (
    <div className="flex justify-center w-full">
      <div
        role="tablist"
        aria-label="Analysis mode"
        className="relative grid grid-cols-2 w-full max-w-md bg-slate-100/80 rounded-2xl p-1.5 border border-slate-200/80 shadow-inner"
      >
        {/* Sliding indicator */}
        <div
          className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.06)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
          style={{
            transform: mode === 'text' ? 'translateX(6px)' : 'translateX(calc(100% + 6px))',
          }}
        />

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'text'}
          onClick={() => onChange('text')}
          className={`relative z-10 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-colors duration-200 ${
            mode === 'text' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText size={17} strokeWidth={2.25} className={mode === 'text' ? 'text-blue-600' : 'text-slate-400'} />
          <span>Text Analysis</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'image'}
          onClick={() => onChange('image')}
          className={`relative z-10 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-colors duration-200 ${
            mode === 'image' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ImageIcon size={17} strokeWidth={2.25} className={mode === 'image' ? 'text-violet-600' : 'text-slate-400'} />
          <span>AI Image Scan</span>
        </button>
      </div>
    </div>
  );
};

export default ModeToggle;
