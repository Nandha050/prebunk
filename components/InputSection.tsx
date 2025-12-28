import React, { useState, useRef } from 'react';
import { Search, Loader2, Image as ImageIcon, X, UploadCloud, ScanSearch, Sparkles } from 'lucide-react';

interface InputSectionProps {
  onAnalyze: (text: string, image: string | null, mimeType: string | null) => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isLoading }) => {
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const hasContent = text.trim().length > 0 || selectedImage !== null;

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in space-y-6">
      {/* Main Input Card */}
      <div 
        className={`bg-white rounded-3xl border-2 transition-all duration-300 overflow-hidden ${
          isDragging 
            ? 'border-primary-500 ring-4 ring-primary-200 shadow-2xl' 
            : 'border-slate-200 shadow-lg hover:shadow-xl'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Gradient Header Bar */}
        <div className="h-2 bg-linear-to-r from-primary-600 via-primary-500 to-primary-400"></div>

        <form onSubmit={handleSubmit} className="space-y-0">
            
          {/* Image Preview Area */}
          {selectedImage && (
            <div className="relative w-full h-56 bg-linear-to-br from-slate-50 to-slate-100 border-b-2 border-slate-200 flex items-center justify-center overflow-hidden group">
                <img src={selectedImage} alt="Analysis Target" className="h-full object-contain" />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                    <button 
                        type="button" 
                        onClick={removeImage}
                        className="bg-white text-primary-600 px-6 py-2.5 rounded-full font-bold shadow-xl hover:bg-primary-50 flex items-center gap-2 hover:shadow-2xl transform hover:scale-105 transition-all"
                    >
                        <X size={18} /> Remove Image
                    </button>
                </div>
            </div>
          )}

          {/* Text Area */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={selectedImage ? "Add more context about this image (optional)..." : "Paste suspicious article text, social media posts, or headlines here..."}
            className={`w-full px-8 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none bg-transparent font-medium leading-relaxed ${selectedImage ? 'h-28 pt-6 pb-4' : 'h-48 pt-8 pb-6'}`}
            disabled={isLoading}
          />

          {/* Action Bar */}
          <div className="px-8 py-5 flex items-center justify-between bg-slate-50 border-t-2 border-slate-200">
            
            {/* Upload Button */}
            <div className="flex items-center gap-3">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || !!selectedImage}
                    className={`flex items-center space-x-2 text-sm font-bold transition-all duration-300 px-5 py-2.5 rounded-xl ${
                      selectedImage 
                        ? 'text-slate-400 cursor-not-allowed bg-slate-100' 
                        : 'text-slate-700 hover:text-primary-600 hover:bg-primary-50 border-2 border-slate-300 hover:border-primary-400 shadow-sm hover:shadow-md'
                    }`}
                >
                    <UploadCloud size={18} />
                    <span>{selectedImage ? '✓ Image attached' : 'Add Image'}</span>
                </button>
                {!selectedImage && <span className="text-xs text-slate-500 font-semibold hidden sm:inline">or drag & drop</span>}
            </div>

            {/* Analyze Button */}
            <button
              type="submit"
              disabled={!hasContent || isLoading}
              className={`
                flex items-center space-x-2 px-10 py-3.5 rounded-2xl font-black text-base transition-all transform duration-300 shadow-xl
                ${!hasContent || isLoading 
                    ? 'bg-slate-700 hover:bg-slate-400 text-slate-200 cursor-not-allowed shadow-md' 
                    : 'bg-linear-to-r from-blue-600 via-blue-500 to-cyan-500 text-white hover:shadow-2xl hover:shadow-blue-400/50 hover:-translate-y-2 active:scale-95 active:translate-y-0.5 border-3 border-blue-400 hover:border-cyan-300 uppercase tracking-wide'}
              `}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={22} />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={22} className="animate-pulse" />
                  <span>Scan Content</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Examples Section */}
      <div className="flex flex-col items-center gap-5 bg-linear-to-br from-slate-50 to-white p-8 rounded-3xl border-2 border-slate-200">
        <div className="text-center space-y-2">
          <p className="text-slate-700 text-sm font-bold uppercase tracking-widest">Try a Sample to Get Started</p>
          <p className="text-slate-500 text-xs">See how PreBunk AI detects manipulation patterns</p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 w-full">
            <button 
                onClick={() => setText("URGENT: New AI scan reveals doctors are lying! Share before deletion.")}
                className="flex-1 min-w-fit px-6 py-3.5 bg-linear-to-br from-orange-50 to-orange-100 border-2 border-orange-300 rounded-xl text-orange-800 text-sm font-bold hover:border-orange-500 hover:shadow-lg hover:shadow-orange-300/30 transition-all duration-300 transform hover:scale-105 active:scale-95"
                disabled={isLoading}
            >
                <span className="text-lg mr-2">📰</span>Health Scare Pattern
            </button>
            <button 
                onClick={() => setText("The President was seen signing a secret treaty in this leaked photo!")}
                className="flex-1 min-w-fit px-6 py-3.5 bg-linear-to-br from-red-50 to-red-100 border-2 border-red-300 rounded-xl text-red-800 text-sm font-bold hover:border-red-500 hover:shadow-lg hover:shadow-red-300/30 transition-all duration-300 transform hover:scale-105 active:scale-95"
                disabled={isLoading}
            >
                <span className="text-lg mr-2">🎭</span>Political Conspiracy
            </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;
