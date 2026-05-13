"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Sparkles, Image as ImageIcon, Video, Layers, Compass, 
  Settings2, RefreshCcw, Lock, ChevronDown, ChevronUp, Wand2, X, Loader2, HelpCircle, Search, FolderPlus, ExternalLink
} from 'lucide-react';

export default function Home() {
  // Logic States
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState(true);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [steps, setSteps] = useState(30);

  // UI States
  const [activeTab, setActiveTab] = useState('Video');
  const [genMode, setGenMode] = useState('Fast 480p');
  const [dimension, setDimension] = useState('16:9');
  const [duration, setDuration] = useState('5s');
  const [privateMode, setPrivateMode] = useState(true);
  
  // Accordion States
  const [advSettingsOpen, setAdvSettingsOpen] = useState(true);
  const [collectionOpen, setCollectionOpen] = useState(true);
  
  // Advanced Settings Toggles
  const [smoothVideo, setSmoothVideo] = useState(false);
  const [hasNegativePrompt, setHasNegativePrompt] = useState(false);
  const [fixedSeed, setFixedSeed] = useState(false);

  const dimensions = ['2:3', '4:5', '16:9', '9:16'];

  // Websocket for progress tracking
  useEffect(() => {
    const ws = new WebSocket('ws://127.0.0.1:8000/ws');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'progress' && jobId && data.data[jobId]) {
        setProgress(data.data[jobId].progress);
        if (data.data[jobId].status === 'completed') {
          setLoading(false);
          if (data.data[jobId].video_url) {
            setVideoUrl(data.data[jobId].video_url);
          }
        }
      }
    };
    return () => ws.close();
  }, [jobId]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setProgress(0);
    setVideoUrl(null);
    try {
      // Convert genMode to resolution and dimension to ratio for backend
      const res = genMode.includes('720p') ? '720p' : '480p';
      let baseLen = 120; // 5s * 24fps
      if (duration === '8s') baseLen = 192;
      if (duration === '10s') baseLen = 240;

      // Auto-balance length theo độ nặng để tránh job quá lâu trên máy local.
      const stepScale = Math.max(0.5, Math.min(1, 20 / Math.max(steps, 1)));
      const resScale = res === '720p' ? 0.7 : 1;
      const ratioScale = (dimension === '9:16' || dimension === '2:3' || dimension === '4:5') ? 0.85 : 1;
      const lenParam = Math.max(24, Math.round(baseLen * stepScale * resScale * ratioScale));
      
      const response = await axios.post(`http://127.0.0.1:8000/api/generate?prompt=${encodeURIComponent(prompt)}&resolution=${res}&ratio=${dimension}&steps=${steps}&length=${lenParam}`);
      setJobId(response.data.job_id);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleUsePrompt = (text: string) => {
    setPrompt(text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Switch component
  const Switch = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={`w-9 h-5 rounded-full relative transition-colors ${checked ? 'bg-white' : 'bg-[#2a2a30]'}`}
    >
      <div className={`w-4 h-4 rounded-full absolute top-0.5 transition-all ${checked ? 'bg-black left-4' : 'bg-slate-400 left-0.5'}`}></div>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#0e0e11] text-slate-200 font-sans overflow-hidden">
      
      {/* LEFT SIDEBAR */}
      <aside className="w-[320px] bg-[#141418] border-r border-[#2a2a30] flex flex-col h-full overflow-y-auto hidden md:flex custom-scrollbar">
        <div className="p-5 space-y-6">
          
          {/* Elements Select */}
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between bg-[#1f1f26] border border-[#2a2a30] rounded-lg p-3 text-sm hover:bg-[#25252d] transition">
              <span>Motion Elements</span>
              <div className="flex flex-col gap-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-400">Steps ({steps})</span>
                  <span className="text-xs text-gray-500">More steps = Higher quality</span>
                </div>
                <input 
                  type="range" 
                  min="1" max="50" 
                  value={steps} 
                  onChange={(e) => setSteps(Number(e.target.value))}
                  className="w-full accent-[#6b5cd8] cursor-pointer" 
                />
              </div>
            </button>
            <button className="w-full flex items-center justify-between bg-[#1f1f26] border border-[#2a2a30] rounded-lg p-3 text-sm hover:bg-[#25252d] transition">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-slate-400" />
                <div className="text-left">
                  <div className="text-xs text-slate-400">Prompt Enhance</div>
                  <div>Auto</div>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Styles */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-slate-300">Styles</h3>
              <button className="text-xs text-slate-500 flex items-center gap-1 hover:text-slate-300"><X className="w-3 h-3"/> Clear all</button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3 bg-[#1f1f26] border border-[#2a2a30] rounded-lg p-3 text-sm cursor-pointer hover:bg-[#25252d]">
                <Layers className="w-5 h-5 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-400">Vibe</div>
                  <div>Randomize</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#1f1f26] border border-[#2a2a30] rounded-lg p-3 text-sm cursor-pointer hover:bg-[#25252d]">
                <Sparkles className="w-5 h-5 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-400">Lighting</div>
                  <div>Randomize</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#1f1f26] border border-[#2a2a30] rounded-lg p-3 text-sm cursor-pointer hover:bg-[#25252d]">
                <Settings2 className="w-5 h-5 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-400">Color</div>
                  <div>Randomize</div>
                </div>
              </div>
            </div>
          </div>

          {/* Generation Mode */}
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-1">Generation Mode <HelpCircle className="w-3 h-3 text-slate-500" /></h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setGenMode('Fast 480p')}
                className={`flex-1 py-2 text-sm rounded-lg border ${genMode === 'Fast 480p' ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
              >
                Fast<br/><span className="text-xs">480p</span>
              </button>
              <button 
                onClick={() => setGenMode('Quality 720p')}
                className={`flex-1 py-2 text-sm rounded-lg border ${genMode === 'Quality 720p' ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
              >
                Quality<br/><span className="text-xs">720p</span>
              </button>
            </div>
          </div>

          {/* Video Dimensions */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1">Video Dimensions <HelpCircle className="w-3 h-3 text-slate-500" /></h3>
              <button className="text-xs text-slate-500 flex items-center gap-1"><Wand2 className="w-3 h-3"/> Auto</button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {dimensions.map(dim => (
                <button 
                  key={dim}
                  onClick={() => setDimension(dim)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border h-16 ${dimension === dim ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
                >
                  <div className={`border-2 rounded-sm mb-1 ${dimension === dim ? 'border-purple-400' : 'border-slate-500'} ${dim === '16:9' ? 'w-6 h-3' : dim === '9:16' ? 'w-3 h-6' : dim === '4:5' ? 'w-4 h-5' : 'w-4 h-6'}`}></div>
                  <span className="text-[10px]">{dim}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Video Duration */}
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3 mt-4 flex items-center gap-1">Video Duration <HelpCircle className="w-3 h-3 text-slate-500" /></h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setDuration('5s')}
                className={`flex-1 py-2 text-sm rounded-lg border ${duration === '5s' ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
              >
                5s<br/><span className="text-[10px]">120 frames</span>
              </button>
              <button 
                onClick={() => setDuration('8s')}
                className={`flex-1 py-2 text-sm rounded-lg border ${duration === '8s' ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
              >
                8s<br/><span className="text-[10px]">192 frames</span>
              </button>
              <button 
                onClick={() => setDuration('10s')}
                className={`flex-1 py-2 text-sm rounded-lg border ${duration === '10s' ? 'border-purple-500 bg-[#251f30] text-purple-300' : 'border-[#2a2a30] bg-[#1f1f26] text-slate-400'}`}
              >
                10s<br/><span className="text-[10px]">240 frames</span>
              </button>
            </div>
            <p className="text-[10px] text-yellow-500/80 mt-2">
              Lưu ý: Thời lượng 5s+ tốn rất nhiều VRAM trên RTX 3060. Có thể gặp lỗi OOM.
            </p>
          </div>

          {/* Private Mode */}
          <div className="flex items-center justify-between text-sm font-semibold text-slate-300 pt-2">
            <span className="flex items-center gap-1">Private Mode <HelpCircle className="w-3 h-3 text-slate-500" /></span>
            <button 
              onClick={() => setPrivateMode(!privateMode)}
              className={`w-10 h-5 rounded-full relative transition-colors ${privateMode ? 'bg-green-500' : 'bg-[#2a2a30]'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all ${privateMode ? 'left-5' : 'left-0.5'}`}></div>
            </button>
          </div>

          <hr className="border-[#2a2a30]" />

          {/* Advanced Settings */}
          <div className="space-y-4">
            <div 
              className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-300"
              onClick={() => setAdvSettingsOpen(!advSettingsOpen)}
            >
              <span>Advanced Settings</span>
              {advSettingsOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
            
            {advSettingsOpen && (
              <div className="space-y-4 bg-[#1f1f26] p-4 rounded-xl border border-[#2a2a30]">
                <div className="flex justify-between items-center text-sm font-medium text-slate-300">
                  <span className="flex items-center gap-1">Smooth Video <HelpCircle className="w-3 h-3 text-slate-500" /></span>
                  <Switch checked={smoothVideo} onChange={() => setSmoothVideo(!smoothVideo)} />
                </div>
                <div className="flex justify-between items-center text-sm font-medium text-slate-300">
                  <span className="flex items-center gap-1">Negative Prompt <HelpCircle className="w-3 h-3 text-slate-500" /></span>
                  <Switch checked={hasNegativePrompt} onChange={() => setHasNegativePrompt(!hasNegativePrompt)} />
                </div>
                <div className="flex justify-between items-center text-sm font-medium text-slate-300">
                  <span className="flex items-center gap-1">Use Fixed Seed <HelpCircle className="w-3 h-3 text-slate-500" /></span>
                  <Switch checked={fixedSeed} onChange={() => setFixedSeed(!fixedSeed)} />
                </div>
              </div>
            )}
          </div>

          {/* Add to Collection */}
          <div className="space-y-4">
            <div 
              className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-300"
              onClick={() => setCollectionOpen(!collectionOpen)}
            >
              <span className="flex items-center gap-1">Add to Collection <HelpCircle className="w-3 h-3 text-slate-500" /></span>
              {collectionOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
            
            {collectionOpen && (
              <div className="bg-[#1f1f26] p-4 rounded-xl border border-[#2a2a30] space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search collections" 
                    className="w-full bg-[#141418] border border-[#2a2a30] rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <button className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors py-1">
                  <FolderPlus className="w-4 h-4 border border-slate-600 border-dashed rounded" /> New
                </button>
                <div className="border-t border-[#2a2a30] pt-3 mt-1">
                  <button className="flex items-center justify-between w-full text-sm text-slate-400 hover:text-white transition-colors">
                    <span>View all</span>
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
        
        <div className="mt-auto p-5 border-t border-[#2a2a30]">
          <button className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white w-full justify-center transition-colors">
            <RefreshCcw className="w-4 h-4" /> Reset to Defaults
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full bg-[#0e0e11] relative">
        
        {/* Top Prompt Area */}
        <div className="p-6 pb-2">
          <div className="flex items-start gap-4">
            
            {/* Input Wrapper */}
            <div className="flex-1 bg-[#141418] border border-[#2a2a30] rounded-xl flex items-start p-2 focus-within:border-slate-500 transition-colors shadow-lg relative z-10">
              <button className="p-3 text-slate-400 hover:text-white">
                <ImagePlusIcon className="w-5 h-5" />
              </button>
              <textarea 
                rows={1}
                className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder:text-slate-500 p-3 resize-none"
                placeholder="Type a prompt..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button className="p-3 text-slate-400 hover:text-white">
                <Sparkles className="w-5 h-5" />
              </button>
            </div>

            {/* Generate Button (Credits removed for local!) */}
            <button 
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="h-14 px-8 bg-[#25252d] hover:bg-[#32323a] disabled:opacity-50 disabled:cursor-not-allowed border border-[#2a2a30] text-slate-300 font-medium rounded-xl flex items-center gap-2 whitespace-nowrap transition-colors relative z-10"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-white" />} 
              {loading ? 'Generating...' : 'Generate (Local)'} 
            </button>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center gap-2 mt-4 text-sm font-medium">
            <button 
              onClick={() => setActiveTab('Image')}
              className={`px-4 py-2 flex items-center gap-2 rounded-lg transition-colors ${activeTab === 'Image' ? 'bg-[#251f30] text-purple-300 border border-purple-500/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <ImageIcon className="w-4 h-4" /> Image
            </button>
            <button 
              onClick={() => setActiveTab('Video')}
              className={`px-4 py-2 flex items-center gap-2 rounded-lg transition-colors ${activeTab === 'Video' ? 'bg-[#251f30] text-purple-300 border border-purple-500/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Video className="w-4 h-4" /> Video
            </button>
            <button 
              onClick={() => setActiveTab('Flow State')}
              className={`px-4 py-2 flex items-center gap-2 rounded-lg transition-colors ${activeTab === 'Flow State' ? 'bg-[#251f30] text-purple-300 border border-purple-500/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Compass className="w-4 h-4" /> Flow State
            </button>
            <button 
              onClick={() => setActiveTab('Blueprints')}
              className={`px-4 py-2 flex items-center gap-2 rounded-lg transition-colors ${activeTab === 'Blueprints' ? 'bg-[#251f30] text-purple-300 border border-purple-500/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Layers className="w-4 h-4" /> Blueprints
            </button>
          </div>
        </div>

        {/* Dynamic Main View */}
        <div className="flex-1 overflow-y-auto p-8 pt-4 flex flex-col">
          
          {loading || progress > 0 ? (
            /* RENDERING VIEW WITH VIDEO PLAYER (Mock MVP) */
            <div className="flex flex-col items-center justify-center flex-1 w-full max-w-4xl mx-auto space-y-8 animate-in fade-in">
              <h2 className="text-2xl font-bold text-slate-300">{progress === 100 ? 'Generation Complete' : 'Rendering Video...'}</h2>
              <div className="w-full bg-[#141418] border border-[#2a2a30] rounded-2xl p-8 shadow-2xl flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
                
                {progress < 100 && (
                  <>
                    <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-6" />
                    <div className="w-full max-w-md space-y-3">
                      <div className="flex justify-between text-sm text-slate-400 font-medium">
                        <span>ComfyUI Processing</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 ease-out"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </>
                )}

                {progress === 100 && !loading && videoUrl && (
                   <div className="absolute inset-0 bg-[#0e0e11] flex flex-col items-center justify-center animate-in fade-in zoom-in">
                      <video 
                        src={videoUrl} 
                        controls 
                        autoPlay 
                        loop 
                        className="w-full h-full object-contain bg-black"
                      />
                   </div>
                )}
              </div>
              
              {progress === 100 && !loading && (
                <button 
                  onClick={() => { setProgress(0); setPrompt(''); setVideoUrl(null); }}
                  className="px-6 py-2 bg-[#2a2a30] hover:bg-[#32323a] rounded-lg transition-colors"
                >
                  Create Another
                </button>
              )}
            </div>
          ) : (
            /* INSPIRATION GALLERY (DEFAULT) */
            <>
              <h2 className="text-3xl font-black uppercase text-center mb-8 tracking-wide">Looking For Inspiration?</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-max">
                
                {/* Gallery Item 1 */}
                <div className="bg-[#141418] rounded-xl overflow-hidden border border-[#2a2a30] group cursor-pointer hover:border-slate-500 transition-colors">
                  <div className="aspect-[4/5] bg-slate-800 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Model in water" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                       <p className="text-sm line-clamp-3 text-slate-200">A female model with blonde wet hair, blue eyes and light freckle floating serenely in a shallow koi pond...</p>
                       <button 
                        onClick={(e) => { e.stopPropagation(); handleUsePrompt("A female model with blonde wet hair, blue eyes and light freckle floating serenely in a shallow koi pond"); }}
                        className="mt-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-medium py-2 px-4 rounded-lg text-sm self-end border border-white/10"
                       >
                         Use Prompt
                       </button>
                    </div>
                  </div>
                </div>

                {/* Gallery Item 2 */}
                <div className="bg-[#141418] rounded-xl overflow-hidden border border-[#2a2a30] group cursor-pointer hover:border-slate-500 transition-colors">
                  <div className="aspect-[4/5] bg-slate-800 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="White flower" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                       <p className="text-sm line-clamp-3 text-slate-200">A slow timelapse video of a single white poppy flower blooming gracefully, starting from a tight bud...</p>
                       <button 
                        onClick={(e) => { e.stopPropagation(); handleUsePrompt("A slow timelapse video of a single white poppy flower blooming gracefully, starting from a tight bud"); }}
                        className="mt-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-medium py-2 px-4 rounded-lg text-sm self-end border border-white/10"
                       >
                         Use Prompt
                       </button>
                    </div>
                  </div>
                </div>

                {/* Gallery Item 3 */}
                <div className="bg-[#141418] rounded-xl overflow-hidden border border-[#2a2a30] group cursor-pointer hover:border-slate-500 transition-colors">
                  <div className="aspect-[4/5] bg-slate-800 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Horse POV" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                       <p className="text-sm line-clamp-3 text-slate-200">A first person POV shot of riding a brown horse galloping through a vast golden green meadow...</p>
                       <button 
                        onClick={(e) => { e.stopPropagation(); handleUsePrompt("A first person POV shot of riding a brown horse galloping through a vast golden green meadow"); }}
                        className="mt-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-medium py-2 px-4 rounded-lg text-sm self-end border border-white/10"
                       >
                         Use Prompt
                       </button>
                    </div>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>

        {/* Floating Tooltip "Start here" */}
        {showTooltip && (
          <div className="absolute top-20 right-6 w-72 bg-gradient-to-br from-[#1b1924] to-[#141418] border border-purple-500/30 rounded-xl p-4 shadow-2xl shadow-purple-900/20 z-50">
             <div className="flex justify-between items-start mb-2">
               <h4 className="text-purple-400 font-semibold text-sm">Start here</h4>
               <button 
                onClick={() => setShowTooltip(false)}
                className="text-slate-500 hover:text-slate-300"
               >
                 <X className="w-4 h-4" />
               </button>
             </div>
             <p className="text-xs text-slate-300 leading-relaxed">Type a prompt above, then click Generate to create your first image. Try something simple, like 'a car'.</p>
          </div>
        )}

      </main>
      
      {/* Global CSS adjustments for scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #2a2a30;
          border-radius: 20px;
        }
      `}} />
    </div>
  );
}

// Simple wrapper for an icon not in standard lucide import list directly
function ImagePlusIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      <path d="M16 5h6" />
      <path d="M19 2v6" />
    </svg>
  );
}
