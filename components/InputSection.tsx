import React, { useState, useRef } from 'react';
import { Loader2, X, UploadCloud, Sparkles } from 'lucide-react';
import ModeToggle, { InputMode } from './ModeToggle';

interface InputSectionProps {
  onAnalyze: (text: string, image: string | null, mimeType: string | null) => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isLoading }) => {
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((text.trim() || selectedImage) && !isLoading) {
      onAnalyze(text, selectedImage, mimeType);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setMode('image');
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (ev) => setSelectedImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processFile(e.target.files[0]);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const switchMode = (newMode: InputMode) => {
    setMode(newMode);
    if (newMode === 'text') removeImage();
  };

  const hasContent = text.trim().length > 0 || selectedImage !== null;

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in space-y-5">

      <ModeToggle mode={mode} onChange={switchMode} />

      <div
        className={`bg-slate-900/60 backdrop-blur-xl shadow-2xl border border-slate-700/50 rounded-3xl transition-all duration-300 overflow-hidden ${
          isDragging ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-slate-900' : ''
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className={`h-1 ${mode === 'image' ? 'bg-linear-to-r from-violet-500 via-purple-500 to-fuchsia-500' : 'bg-linear-to-r from-blue-500 via-blue-600 to-cyan-500'}`} />

        <form onSubmit={handleSubmit}>
          {mode === 'image' ? (
            <div className="p-5 space-y-4">
              {selectedImage ? (
                <div className="relative w-full h-56 bg-slate-800/50 border border-slate-700/50 rounded-2xl flex items-center justify-center overflow-hidden group">
                  <img src={selectedImage} alt="Scan target" className="h-full object-contain" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                    <button
                      type="button"
                      onClick={removeImage}
                      className="bg-slate-800 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg hover:bg-slate-700 border border-slate-600 flex items-center gap-2"
                    >
                      <X size={15} /> Change Image
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full h-52 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all ${
                    isDragging
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-slate-700/50 bg-slate-800/30 hover:border-violet-500/50 hover:bg-violet-500/5'
                  }`}
                >
                  <div className="p-3.5 bg-slate-800 rounded-2xl shadow-sm border border-slate-700/50">
                    <UploadCloud size={28} className="text-violet-500" />
                  </div>
                  <div className="text-center px-4">
                    <p className="font-semibold text-slate-200 text-sm">Drop an image to scan for AI generation</p>
                    <p className="text-xs text-slate-400 mt-1">Deepfakes, synthetic faces & AI artifacts</p>
                  </div>
                  <span className="text-[11px] font-medium text-violet-300 bg-violet-500/20 px-2.5 py-0.5 rounded-full border border-violet-500/30">PNG · JPG · WEBP</span>
                </button>
              )}

              {selectedImage && (
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Add context (optional) — where you found this image..."
                  className="w-full px-4 py-3 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none bg-slate-800/50 rounded-xl border border-slate-700/50"
                  rows={2}
                  disabled={isLoading}
                />
              )}
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste suspicious article text, social media posts, or headlines here..."
              className="w-full px-6 text-[15px] text-slate-200 placeholder:text-slate-500 focus:outline-none resize-none bg-transparent font-normal leading-relaxed h-44 pt-6 pb-4"
              disabled={isLoading}
            />
          )}

          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

          <div className="px-5 py-3.5 flex items-center justify-between border-t border-slate-700/50">
            {mode === 'text' ? (
              <button
                type="button"
                onClick={() => { setMode('image'); fileInputRef.current?.click(); }}
                disabled={isLoading}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-violet-400 transition-colors"
              >
                <UploadCloud size={15} />
                <span>Or scan an image</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 font-medium">Multimodal AI vision</span>
            )}

            <button
              type="submit"
              disabled={!hasContent || isLoading}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                !hasContent || isLoading
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : mode === 'image'
                    ? 'bg-violet-600 text-white hover:bg-violet-700 shadow-md shadow-violet-200 hover:shadow-lg active:scale-[0.98]'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200 hover:shadow-lg active:scale-[0.98]'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>{mode === 'image' ? 'Scan for AI' : 'Scan Content'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/30 rounded-2xl p-4">
        <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3">Try a sample</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { switchMode('text'); setText("URGENT: New AI scan reveals doctors are lying! Share before deletion."); }}
            className="px-4 py-2 bg-slate-800/80 border border-orange-500/30 rounded-lg text-orange-400 text-xs font-semibold hover:border-orange-500/50 hover:bg-slate-700/80 transition-all"
            disabled={isLoading}
          >
            Health Scare
          </button>
          <button
            onClick={() => { switchMode('text'); setText("The President was seen signing a secret treaty in this leaked photo!"); }}
            className="px-4 py-2 bg-slate-800/80 border border-red-500/30 rounded-lg text-red-400 text-xs font-semibold hover:border-red-500/50 hover:bg-slate-700/80 transition-all"
            disabled={isLoading}
          >
            Political Conspiracy
          </button>
          <button
            onClick={() => switchMode('image')}
            className="px-4 py-2 bg-slate-800/80 border border-violet-500/30 rounded-lg text-violet-400 text-xs font-semibold hover:border-violet-500/50 hover:bg-slate-700/80 transition-all"
            disabled={isLoading}
          >
            AI Image Scan
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;
