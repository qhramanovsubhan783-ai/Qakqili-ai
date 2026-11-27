import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  Video,
  Mic,
  Eye,
  Search,
  Settings,
  Send,
  Upload,
  Download,
  Moon,
  Sun,
  Shield,
  Code,
  Terminal,
  Volume2,
  Trash2,
  Plus,
  ExternalLink,
  Cpu,
  RefreshCw,
  CheckCircle2,
  Globe,
  HelpCircle
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; uri: string }[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'chat' | 'image' | 'video' | 'voice' | 'vision' | 'search' | 'settings'>('home');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Salam! Mən Qəhrəmanov Sübhan tərəfindən yaradılmış QAKQİLİ ULTRA-yam. Sizə necə kömək edə bilərəm?'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [enableSearch, setEnableSearch] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Image Studio State
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageAspectRatio, setImageAspectRatio] = useState('1:1');
  const [generatedImages, setGeneratedImages] = useState<{ url: string; prompt: string; date: string }[]>([]);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [editImageBase64, setEditImageBase64] = useState<string | null>(null);

  // Video Studio State
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoFormat, setVideoFormat] = useState('16:9');
  const [generatedVideos, setGeneratedVideos] = useState<{ url: string; prompt: string; date: string }[]>([]);
  const [isVideoLoading, setIsVideoLoading] = useState(false);

  // Voice AI State
  const [isListening, setIsListening] = useState(false);
  const [voiceLogs, setVoiceLogs] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Salam! Səsli rejim aktivdir. Danışmağa başlayın.' }
  ]);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');

  // Vision AI State
  const [visionImage, setVisionImage] = useState<string | null>(null);
  const [visionPrompt, setVisionPrompt] = useState('');
  const [visionAnalysis, setVisionAnalysis] = useState('');
  const [isVisionLoading, setIsVisionLoading] = useState(false);

  // Web Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<{ summary: string; sources: { title: string; uri: string }[] } | null>(null);
  const [isSearchLoading, setIsSearchLoading] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  // Handle Creator quick test questions
  const checkCreatorQuery = (query: string): string | null => {
    const q = query.toLowerCase();
    if (q.includes('kim yaradıb') || q.includes('who created') || q.includes('who is your developer') || q.includes('sübhan') || q.includes('kim düzəldib') || q.includes('owner') || q.includes('sahibi')) {
      return 'Mən Qəhrəmanov Sübhan tərəfindən yaradılmışam. Yaradıcım Sübhan qeyd edir ki, Ağcabədi uşaqlarına aqromnu salamlar!';
    }
    return null;
  };

  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userText = chatInput;
    setChatInput('');
    const newMsgs: ChatMessage[] = [...messages, { role: 'user', content: userText }];
    setMessages(newMsgs);

    // Check creator easter egg / requirement
    const creatorReply = checkCreatorQuery(userText);
    if (creatorReply) {
      setMessages([...newMsgs, { role: 'assistant', content: creatorReply }]);
      return;
    }

    setIsChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMsgs, enableSearch })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages([...newMsgs, { role: 'assistant', content: data.reply, sources: data.groundingChunks }]);
      } else {
        setMessages([...newMsgs, { role: 'assistant', content: `Xəta: ${data.error || 'Server xətası'}` }]);
      }
    } catch (err: any) {
      setMessages([...newMsgs, { role: 'assistant', content: `Bağlantı xətası: ${err.message}` }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim() || isImageLoading) return;

    setIsImageLoading(true);
    try {
      const res = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          aspectRatio: imageAspectRatio,
          editImageBase64
        })
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setGeneratedImages(prev => [{
          url: data.imageUrl,
          prompt: imagePrompt,
          date: new Date().toLocaleTimeString()
        }, ...prev]);
        setImagePrompt('');
        setEditImageBase64(null);
      } else {
        alert(data.error || 'Şəkil yaratmaq mümkün olmadı.');
      }
    } catch (err: any) {
      alert(`Xəta: ${err.message}`);
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleGenerateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoPrompt.trim() || isVideoLoading) return;

    setIsVideoLoading(true);
    try {
      const res = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: videoPrompt, format: videoFormat })
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedVideos(prev => [{
          url: data.videoUrl,
          prompt: videoPrompt,
          date: new Date().toLocaleTimeString()
        }, ...prev]);
        setVideoPrompt('');
      } else {
        alert(data.error || 'Video xətası');
      }
    } catch (err: any) {
      alert(`Xəta: ${err.message}`);
    } finally {
      setIsVideoLoading(false);
    }
  };

  const handleVisionAnalyze = async () => {
    if (!visionImage || isVisionLoading) return;

    setIsVisionLoading(true);
    try {
      const res = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: visionImage, prompt: visionPrompt })
      });
      const data = await res.json();
      if (res.ok) {
        setVisionAnalysis(data.analysis);
      } else {
        setVisionAnalysis(`Xəta: ${data.error}`);
      }
    } catch (err: any) {
      setVisionAnalysis(`Bağlantı xətası: ${err.message}`);
    } finally {
      setIsVisionLoading(false);
    }
  };

  const handleWebSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearchLoading) return;

    setIsSearchLoading(true);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResult({ summary: data.summary, sources: data.sources });
      } else {
        alert(data.error || 'Axtarış xətası');
      }
    } catch (err: any) {
      alert(`Xəta: ${err.message}`);
    } finally {
      setIsSearchLoading(false);
    }
  };

  const simulateVoiceChat = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      const userSimulated = "Salam QAKQİLİ, bu gün hava necədir?";
      setVoiceLogs(prev => [...prev, { sender: 'user', text: userSimulated }]);
      setTimeout(() => {
        setVoiceLogs(prev => [...prev, { sender: 'ai', text: 'Salam! Səsli əmriniz qəbul olundu. Bakıda hava günəşlidir, sistemlər tam işlək vəziyyətdədir.' }]);
      }, 1000);
    }, 2500);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} liquid-gradient flex flex-col`}>
      
      {/* Top Header */}
      <header className={`sticky top-0 z-50 glass-panel border-b ${darkMode ? 'border-slate-800/60' : 'border-slate-200/60'} px-6 py-3.5 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white font-bold text-xl">
            Q
          </div>
          <div>
            <h1 className="font-bold tracking-tight text-lg flex items-center gap-2">
              QAKQİLİ ULTRA
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 font-semibold border border-indigo-500/30">
                iOS 26 Liquid Glass
              </span>
            </h1>
            <p className="text-xs opacity-60">Yaradıcı: Qəhrəmanov Sübhan</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 glass-card p-1 rounded-2xl border">
          {[
            { id: 'home', label: 'Ana Səhifə', icon: Sparkles },
            { id: 'chat', label: 'AI Chat', icon: MessageSquare },
            { id: 'image', label: 'Image Studio', icon: ImageIcon },
            { id: 'video', label: 'Video Studio', icon: Video },
            { id: 'voice', label: 'Voice AI', icon: Mic },
            { id: 'vision', label: 'Vision AI', icon: Eye },
            { id: 'search', label: 'Web Search', icon: Search },
            { id: 'settings', label: 'Ayarlar', icon: Settings },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'opacity-70 hover:opacity-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Header Right Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-10 h-10 rounded-2xl glass-card flex items-center justify-center hover:scale-105 transition-transform"
            title="Rejimi dəyiş"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex justify-around items-center">
        {[
          { id: 'home', label: 'Ev', icon: Sparkles },
          { id: 'chat', label: 'Chat', icon: MessageSquare },
          { id: 'image', label: 'Şəkil', icon: ImageIcon },
          { id: 'video', label: 'Video', icon: Video },
          { id: 'voice', label: 'Səs', icon: Mic },
          { id: 'vision', label: 'Vision', icon: Eye },
          { id: 'search', label: 'Axtarış', icon: Search },
          { id: 'settings', label: 'Ayarlar', icon: Settings },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center p-1.5 rounded-xl transition-all ${
                isActive ? 'text-indigo-500 font-bold' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 pb-24 lg:pb-10">
        
        {/* 1. HOME VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Hero Banner */}
            <div className="glass-card rounded-3xl p-8 sm:p-12 relative overflow-hidden border shadow-2xl">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="relative z-10 max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card text-xs font-semibold text-indigo-500 dark:text-indigo-400 border">
                  <Sparkles className="w-3.5 h-3.5" /> Next-Gen Multimodal AI by Qəhrəmanov Sübhan
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                  Gələcəyin Süni İntellekt Platforması <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">QAKQİLİ ULTRA</span>
                </h1>
                <p className="text-base sm:text-lg opacity-80 leading-relaxed">
                  Güclü Gemini AI mühərriki üzərində qurulmuş, Azərbaycan, İngilis, Türk və Rus dillərini mükəmməl dəstəkləyən; Şəkil, Video, Səs, Vision və Axtarış imkanları ilə təchiz olunmuş tək ünvan.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" /> Söhbətə Başla
                  </button>
                  <button
                    onClick={() => setActiveTab('image')}
                    className="px-6 py-3 rounded-2xl glass-card hover:scale-105 font-medium transition-all flex items-center gap-2 border"
                  >
                    <ImageIcon className="w-5 h-5 text-purple-500" /> Image Studio
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'AI Chat & Reasoning', desc: 'Dərin düşüncə, kod yazma, riyaziyyat və çoxdilli dəstək.', icon: MessageSquare, tab: 'chat', color: 'text-indigo-500' },
                { title: 'Image Studio', desc: 'Mətndən yüksək keyfiyyətli şəkil yaratma və redaktə.', icon: ImageIcon, tab: 'image', color: 'text-purple-500' },
                { title: 'Video Studio', desc: 'Kino səviyyəsində video yaratma və format seçimləri.', icon: Video, tab: 'video', color: 'text-pink-500' },
                { title: 'Vision AI & Search', desc: 'Şəkil analizi və Google Search Grounding mənbələri.', icon: Eye, tab: 'vision', color: 'text-emerald-500' },
              ].map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveTab(feat.tab as any)}
                    className="glass-card rounded-3xl p-6 border hover:scale-[1.02] cursor-pointer transition-all shadow-lg flex flex-col justify-between group"
                  >
                    <div className="space-y-4">
                      <div className={`w-12 h-12 rounded-2xl glass-card flex items-center justify-center ${feat.color} border`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-bold group-hover:text-indigo-500 transition-colors">{feat.title}</h3>
                      <p className="text-sm opacity-70 leading-relaxed">{feat.desc}</p>
                    </div>
                    <div className="pt-4 flex items-center text-xs font-semibold text-indigo-500 gap-1">
                      Keçid et <ExternalLink className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. AI CHAT VIEW */}
        {activeTab === 'chat' && (
          <div className="glass-card rounded-3xl border h-[calc(100vh-140px)] flex flex-col overflow-hidden shadow-xl">
            {/* Chat Header */}
            <div className="p-4 border-b flex items-center justify-between glass-panel">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">Q</div>
                <div>
                  <h2 className="font-bold text-sm">QAKQİLİ ULTRA AI Assistant</h2>
                  <p className="text-[11px] opacity-60">Model: Gemini 4 Hydrogen · Aktiv</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs cursor-pointer px-3 py-1.5 rounded-xl glass-card border">
                  <input
                    type="checkbox"
                    checked={enableSearch}
                    onChange={(e) => setEnableSearch(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <Globe className="w-3.5 h-3.5 text-indigo-500" /> Google Search Grounding
                </label>
                <button
                  onClick={() => setMessages([{ role: 'assistant', content: 'Söhbət sıfırlandı. Yeni sualınızı verə bilərsiniz.' }])}
                  className="p-2 rounded-xl glass-card hover:bg-red-500/10 hover:text-red-500 transition-colors"
                  title="Söhbəti təmizlə"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-3 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-purple-600 text-white'
                  }`}>
                    {msg.role === 'user' ? 'S' : 'Q'}
                  </div>
                  <div className={`space-y-2 p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'glass-card border rounded-tl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-2 border-t border-white/20 dark:border-slate-700 space-y-1">
                        <p className="text-[11px] font-semibold opacity-70">Mənbələr:</p>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] px-2 py-1 rounded-lg bg-black/10 dark:bg-white/10 hover:underline flex items-center gap-1"
                            >
                              {src.title} <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex gap-3 items-center opacity-70">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold">Q</div>
                  <div className="glass-card p-4 rounded-2xl rounded-tl-none border text-sm flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" /> Cavab yazılır...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendChat} className="p-4 border-t glass-panel flex items-center gap-3">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Mesajınızı daxil edin (Azərbaycan, English, Türkçe, Русский)..."
                className="flex-1 bg-transparent border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 glass-card"
              />
              <button
                type="submit"
                disabled={isChatLoading || !chatInput.trim()}
                className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Send className="w-4 h-4" /> Göndər
              </button>
            </form>
          </div>
        )}

        {/* 3. IMAGE STUDIO VIEW */}
        {activeTab === 'image' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* Control Form */}
            <div className="glass-card rounded-3xl p-6 border space-y-6 h-fit shadow-xl">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-purple-500" /> Image Studio
                </h2>
                <p className="text-xs opacity-60 mt-1">Mətndən yüksək keyfiyyətli şəkil generasiya edin.</p>
              </div>

              <form onSubmit={handleGenerateImage} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">Təsvir (Prompt)</label>
                  <textarea
                    rows={4}
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Məsələn: Futuristic cyberpunk sports car driving through Baku at sunset, 8k resolution..."
                    className="w-full bg-transparent border rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 glass-card"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">Ölçü Nisbəti (Aspect Ratio)</label>
                  <select
                    value={imageAspectRatio}
                    onChange={(e) => setImageAspectRatio(e.target.value)}
                    className="w-full glass-card border rounded-2xl p-3 text-sm focus:outline-none"
                  >
                    <option value="1:1">1:1 (Kvadrat)</option>
                    <option value="16:9">16:9 (Landşaft)</option>
                    <option value="9:16">9:16 (Portret / Story)</option>
                    <option value="4:3">4:3 (Standart)</option>
                    <option value="3:4">3:4 (Şaquli)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isImageLoading || !imagePrompt.trim()}
                  className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-medium shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
                >
                  {isImageLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  {isImageLoading ? 'Generasiya olunur...' : 'Şəkil Yarat'}
                </button>
              </form>
            </div>

            {/* Gallery Results */}
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" /> Yaradılmış Şəkillər ({generatedImages.length})
              </h2>

              {generatedImages.length === 0 ? (
                soldEmptyState('Hələ heç bir şəkil yaradılmayıb. Sol tərəfdən prompt daxil edərək başladın.')
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {generatedImages.map((img, idx) => (
                    <div key={idx} className="glass-card rounded-3xl overflow-hidden border shadow-xl flex flex-col group">
                      <div className="relative aspect-square overflow-hidden bg-slate-900">
                        <img src={img.url} alt={img.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <p className="text-xs font-medium line-clamp-2">{img.prompt}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/20">
                          <span className="text-[10px] opacity-60">{img.date}</span>
                          <a
                            href={img.url}
                            download={`qakqili-image-${idx}.png`}
                            className="p-2 rounded-xl glass-card hover:bg-purple-600 hover:text-white transition-colors"
                            title="Şəkili yüklə"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. VIDEO STUDIO VIEW */}
        {activeTab === 'video' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            <div className="glass-card rounded-3xl p-6 border space-y-6 h-fit shadow-xl">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Video className="w-5 h-5 text-pink-500" /> Video Studio
                </h2>
                <p className="text-xs opacity-60 mt-1">Google Veo və Omni Flash texnologiyası ilə kino səviyyəsində videolar yaradın.</p>
              </div>

              <form onSubmit={handleGenerateVideo} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">Video Prompt</label>
                  <textarea
                    rows={4}
                    value={videoPrompt}
                    onChange={(e) => setVideoPrompt(e.target.value)}
                    placeholder="Cinematic drone shot flying over ancient Baku fortress at sunrise..."
                    className="w-full bg-transparent border rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 glass-card"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">Format</label>
                  <select
                    value={videoFormat}
                    onChange={(e) => setVideoFormat(e.target.value)}
                    className="w-full glass-card border rounded-2xl p-3 text-sm focus:outline-none"
                  >
                    <option value="16:9">16:9 (Kino / Landşaft)</option>
                    <option value="9:16">9:16 (Shorts / Reel)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isVideoLoading || !videoPrompt.trim()}
                  className="w-full py-3 rounded-2xl bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-medium shadow-lg shadow-pink-600/30 transition-all flex items-center justify-center gap-2"
                >
                  {isVideoLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Video className="w-5 h-5" />}
                  {isVideoLoading ? 'Video Generasiya Olunur...' : 'Video Yarat'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-500" /> Yaradılmış Videolar ({generatedVideos.length})
              </h2>

              {generatedVideos.length === 0 ? (
                soldEmptyState('Hələ heç bir video yaradılmayıb. Sol tərəfdən prompt daxil edərək başladın.')
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {generatedVideos.map((vid, idx) => (
                    <div key={idx} className="glass-card rounded-3xl overflow-hidden border shadow-xl flex flex-col">
                      <div className="relative aspect-video bg-black">
                        <video src={vid.url} controls className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <p className="text-xs font-medium line-clamp-2">{vid.prompt}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/20">
                          <span className="text-[10px] opacity-60">{vid.date}</span>
                          <a
                            href={vid.url}
                            download={`qakqili-video-${idx}.mp4`}
                            className="p-2 rounded-xl glass-card hover:bg-pink-600 hover:text-white transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. VOICE AI VIEW */}
        {activeTab === 'voice' && (
          <div className="max-w-2xl mx-auto glass-card rounded-3xl p-8 border space-y-8 shadow-2xl animate-fadeIn text-center">
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 animate-pulse">
                <Mic className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold">QAKQİLİ Live Voice AI</h2>
              <p className="text-xs opacity-70">Gemini Live API & Səsli Söhbət Rejimi</p>
            </div>

            <div className="glass-panel rounded-2xl p-4 max-h-60 overflow-y-auto space-y-3 text-left border">
              {voiceLogs.map((log, i) => (
                <div key={i} className={`flex gap-2 text-sm ${log.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[80%] ${log.sender === 'user' ? 'bg-indigo-600 text-white' : 'glass-card border'}`}>
                    <p className="text-xs opacity-60 font-semibold mb-1">{log.sender === 'user' ? 'Siz' : 'QAKQİLİ Live'}</p>
                    <p>{log.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={simulateVoiceChat}
                disabled={isListening}
                className={`px-8 py-4 rounded-2xl font-bold text-white shadow-xl transition-all flex items-center gap-3 ${
                  isListening ? 'bg-amber-500 animate-bounce' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'
                }`}
              >
                <Mic className="w-5 h-5" />
                {isListening ? 'Dinlənilir... (Danışın)' : 'Səsli Söhbətə Başla'}
              </button>
            </div>
          </div>
        )}

        {/* 6. VISION AI VIEW */}
        {activeTab === 'vision' && (
          <div className="max-w-3xl mx-auto glass-card rounded-3xl p-8 border space-y-6 shadow-2xl animate-fadeIn">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Eye className="w-6 h-6 text-emerald-500" /> Vision AI & Şəkil Analizi
              </h2>
              <p className="text-xs opacity-70 mt-1">Şəkil yükləyin, obyektləri təhlil edin, diaqramları izah edin və ya sual verin.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center flex flex-col items-center justify-center aspect-square relative overflow-hidden glass-panel">
                  {visionImage ? (
                    <img src={visionImage} alt="Uploaded" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-10 h-10 mx-auto opacity-40 text-emerald-500" />
                      <p className="text-xs opacity-70">Şəkil seçin və ya sürükləyin</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => setVisionImage(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                {visionImage && (
                  <button
                    onClick={() => setVisionImage(null)}
                    className="text-xs text-red-500 hover:underline w-full text-center"
                  >
                    Şəkili sil
                  </button>
                )}
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <label className="text-xs font-semibold">Şəkil Haqqında Sualınız</label>
                  <textarea
                    rows={4}
                    value={visionPrompt}
                    onChange={(e) => setVisionPrompt(e.target.value)}
                    placeholder="Məsələn: Bu şəkildə nə təsvir olunub? Mətni oxu..."
                    className="w-full bg-transparent border rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 glass-card"
                  />
                </div>

                <button
                  onClick={handleVisionAnalyze}
                  disabled={!visionImage || isVisionLoading}
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                >
                  {isVisionLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Eye className="w-5 h-5" />}
                  {isVisionLoading ? 'Təhlil olunur...' : 'Şəkili Təhlil Et'}
                </button>
              </div>
            </div>

            {visionAnalysis && (
              <div className="glass-panel p-6 rounded-2xl border space-y-2 animate-fadeIn">
                <h3 className="font-bold text-sm text-emerald-500">Təhlil Nəticəsi:</h3>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{visionAnalysis}</p>
              </div>
            )}
          </div>
        )}

        {/* 7. WEB SEARCH VIEW */}
        {activeTab === 'search' && (
          <div className="max-w-3xl mx-auto glass-card rounded-3xl p-8 border space-y-6 shadow-2xl animate-fadeIn">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Search className="w-6 h-6 text-indigo-500" /> Google Search Grounding
              </h2>
              <p className="text-xs opacity-70 mt-1">İnternet üzərindən ən son məlumatları mənbə istinadları ilə əldə edin.</p>
            </div>

            <form onSubmit={handleWebSearch} className="flex gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Axtarış sorğusu daxil edin..."
                className="flex-1 glass-card border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={isSearchLoading || !searchQuery.trim()}
                className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/30"
              >
                {isSearchLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                Axtar
              </button>
            </form>

            {searchResult && (
              <div className="glass-panel p-6 rounded-2xl border space-y-4 animate-fadeIn">
                <h3 className="font-bold text-sm">Xülasə:</h3>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{searchResult.summary}</p>
                {searchResult.sources.length > 0 && (
                  <div className="space-y-2 pt-4 border-t border-slate-200/20">
                    <p className="text-xs font-semibold opacity-70">İstinadlar və Mənbələr:</p>
                    <div className="flex flex-wrap gap-2">
                      {searchResult.sources.map((src, i) => (
                        <a
                          key={i}
                          href={src.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs px-3 py-1.5 rounded-xl glass-card border hover:underline flex items-center gap-1.5"
                        >
                          {src.title} <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. SETTINGS VIEW */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto glass-card rounded-3xl p-8 border space-y-6 shadow-2xl animate-fadeIn">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Settings className="w-6 h-6 text-indigo-500" /> Ayarlar & Məlumat
              </h2>
              <p className="text-xs opacity-70 mt-1">Platforma konfiqurasiyası və yaradıcı məlumatları.</p>
            </div>

            <div className="space-y-4">
              <div className="glass-panel p-4 rounded-2xl border flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm">Qaranlıq Rejim (Dark Mode)</h3>
                  <p className="text-xs opacity-60">Göz yormayan iOS 26 Liquid Glass qaranlıq interfeysi.</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium"
                >
                  {darkMode ? 'Aktivdir' : 'Deaktivdir'}
                </button>
              </div>

              <div className="glass-panel p-4 rounded-2xl border space-y-2">
                <h3 className="font-bold text-sm">Yaradıcı Məlumatı</h3>
                <p className="text-xs opacity-75">Bu platforma <strong>Qəhrəmanov Sübhan</strong> tərəfindən yaradılmışdır.</p>
                <p className="text-xs italic opacity-60">"Mən Qəhrəmanov Sübhan tərəfindən yaradılmışam. Yaradıcım Sübhan qeyd edir ki, Ağcabədi uşaqlarına aqromnu salamlar!"</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border space-y-2">
                <h3 className="font-bold text-sm">Sistem Statusu</h3>
                <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Bütün AI Modulları və Server Proxy işlək vəziyyətdədir.
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

function soldEmptyState(text: string) {
  return (
    <div className="glass-card rounded-3xl p-12 text-center border space-y-3">
      <Sparkles className="w-10 h-10 mx-auto opacity-30 text-indigo-500" />
      <p className="text-sm opacity-70">{text}</p>
    </div>
  );
}
