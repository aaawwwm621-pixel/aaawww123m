import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Terminal, 
  Layout, 
  Code2, 
  ChevronRight, 
  Loader2, 
  Copy, 
  Check,
  Cpu,
  Zap,
  Box,
  Image as ImageIcon,
  Globe,
  BrainCircuit,
  LogIn,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateUniversal, suggestIdea, UniversalResponse } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<UniversalResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'data'>('content');
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Check auth status on mount
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => setUser(data.user))
      .catch(err => console.error('Auth check failed', err));

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setUser(event.data.user);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleLogin = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      const { url } = await res.json();
      window.open(url, 'google_login', 'width=500,height=600');
    } catch (err) {
      console.error('Login failed', err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const result = await generateUniversal(prompt);
      setResponse(result);
      setActiveTab('content');
    } catch (error) {
      console.error('Failed to generate:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggest = async () => {
    setLoading(true);
    try {
      const suggestion = await suggestIdea();
      setPrompt(suggestion);
    } catch (error) {
      console.error('Failed to suggest idea:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyData = () => {
    if (response?.data && typeof response.data === 'string') {
      navigator.clipboard.writeText(response.data);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans selection:bg-[#F27D26] selection:text-white">
      {/* Animated Background Globe/Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#F27D26]/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full animate-pulse delay-700" />
        
        {/* Decorative Globe Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-5">
          <Globe className="w-full h-full animate-[spin_60s_linear_infinite]" />
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 p-6 backdrop-blur-md bg-black/20 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-[#F27D26] p-2 rounded-lg shadow-[0_0_20px_rgba(242,125,38,0.3)]">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tighter uppercase italic font-serif bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent">RTY8</h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#F27D26] font-mono font-bold">Universal Intelligence Core</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 text-[10px] font-mono opacity-60">
            <div className="flex flex-col items-end">
              <span className="text-[#F27D26]">MODEL: GEMINI 3.1 PRO</span>
              <span>LATENCY: 24ms</span>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
          </div>

          {user ? (
            <div className="flex items-center gap-4 bg-white/5 p-2 pr-4 rounded-full border border-white/10">
              <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full border border-white/20" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider">{user.name}</span>
                <button onClick={handleLogout} className="text-[8px] uppercase tracking-widest text-[#F27D26] hover:underline text-left">Logout</button>
              </div>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
            >
              <LogIn className="w-3 h-3 text-[#F27D26]" />
              Login with Google
            </button>
          )}
        </div>
      </header>

      {/* Flag Marquee */}
      <div className="relative z-10 border-b border-white/5 bg-white/5 backdrop-blur-sm overflow-hidden py-2">
        <div className="flex whitespace-nowrap animate-[marquee_60s_linear_infinite] hover:[animation-play-state:paused]">
          {[
            'us', 'gb', 'sa', 'ae', 'eg', 'fr', 'de', 'jp', 'cn', 'kr', 'br', 'ca', 'au', 'in', 'ru', 'it', 'es', 'mx', 'tr', 'id',
            'kw', 'qa', 'om', 'bh', 'jo', 'lb', 'ma', 'dz', 'tn', 'ly', 'sd', 'iq', 'ye', 'sy', 'ps', 'ch', 'se', 'no', 'fi', 'dk',
            'us', 'gb', 'sa', 'ae', 'eg', 'fr', 'de', 'jp', 'cn', 'kr', 'br', 'ca', 'au', 'in', 'ru', 'it', 'es', 'mx', 'tr', 'id',
            'kw', 'qa', 'om', 'bh', 'jo', 'lb', 'ma', 'dz', 'tn', 'ly', 'sd', 'iq', 'ye', 'sy', 'ps', 'ch', 'se', 'no', 'fi', 'dk'
          ].map((code, i) => (
            <div key={i} className="inline-flex items-center gap-2 px-6 border-r border-white/10">
              <img 
                src={`https://flagcdn.com/w40/${code}.png`} 
                alt={code} 
                className="w-5 h-auto rounded-sm grayscale hover:grayscale-0 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{code}</span>
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-xl shadow-2xl">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] font-mono">Neural Command</h2>
            </div>
            
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="relative group">
                <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-3 font-mono">Objective Input</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask anything... 'Create a Roblox economy system' or 'A cyberpunk city at night'..."
                  className="w-full h-40 bg-black/40 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-[#F27D26] transition-all resize-none placeholder:text-white/20"
                />
                <div className="absolute inset-0 rounded-xl bg-[#F27D26]/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={handleSuggest}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 border border-white/10 rounded-xl py-3 text-[11px] font-bold uppercase tracking-wider hover:bg-white/5 transition-all disabled:opacity-50"
                >
                  <Sparkles className="w-3 h-3 text-[#F27D26]" />
                  Suggest
                </button>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="flex items-center justify-center gap-2 bg-[#F27D26] text-white rounded-xl py-3 text-[11px] font-bold uppercase tracking-wider hover:shadow-[0_0_25px_rgba(242,125,38,0.4)] transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <ChevronRight className="w-3 h-3" />}
                  Execute
                </button>
              </div>
            </form>
          </section>

          <section className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-center group hover:border-[#F27D26]/50 transition-all">
              <ImageIcon className="w-5 h-5 mx-auto mb-2 text-blue-400" />
              <span className="text-[9px] uppercase tracking-widest opacity-60">Visuals</span>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-center group hover:border-[#F27D26]/50 transition-all">
              <Code2 className="w-5 h-5 mx-auto mb-2 text-emerald-400" />
              <span className="text-[9px] uppercase tracking-widest opacity-60">Systems</span>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-center group hover:border-[#F27D26]/50 transition-all">
              <Globe className="w-5 h-5 mx-auto mb-2 text-purple-400" />
              <span className="text-[9px] uppercase tracking-widest opacity-60">Global</span>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-center group hover:border-[#F27D26]/50 transition-all">
              <Zap className="w-5 h-5 mx-auto mb-2 text-yellow-400" />
              <span className="text-[9px] uppercase tracking-widest opacity-60">Logic</span>
            </div>
          </section>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!response && !loading ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full min-h-[500px] border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-8 animate-pulse">
                  <BrainCircuit className="w-10 h-10 text-white/20" />
                </div>
                <h3 className="text-2xl font-serif italic mb-4 text-white/80">The Core is Idle</h3>
                <p className="text-sm max-w-sm font-mono opacity-40 leading-relaxed">
                  RTY8 is ready to process your request. Provide an objective to initiate neural synthesis.
                </p>
              </motion.div>
            ) : loading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[500px] bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center justify-center p-12 backdrop-blur-xl"
              >
                <div className="relative mb-8">
                  <div className="w-16 h-16 border-4 border-[#F27D26]/20 rounded-full" />
                  <div className="absolute inset-0 w-16 h-16 border-4 border-[#F27D26] border-t-transparent rounded-full animate-spin" />
                </div>
                <h3 className="text-xl font-serif italic mb-2">Neural Synthesis in Progress</h3>
                <p className="text-xs font-mono text-[#F27D26] animate-pulse tracking-[0.2em]">
                  ACCESSING GLOBAL KNOWLEDGE NODES...
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl overflow-hidden"
              >
                {/* Tabs for System responses */}
                {response?.type === 'system' && (
                  <div className="flex border-b border-white/10">
                    <button
                      onClick={() => setActiveTab('content')}
                      className={cn(
                        "flex-1 py-5 text-[11px] font-bold uppercase tracking-[0.2em] transition-all",
                        activeTab === 'content' ? "bg-white/10 text-[#F27D26]" : "text-white/40 hover:text-white"
                      )}
                    >
                      Architecture
                    </button>
                    <button
                      onClick={() => setActiveTab('data')}
                      className={cn(
                        "flex-1 py-5 text-[11px] font-bold uppercase tracking-[0.2em] transition-all",
                        activeTab === 'data' ? "bg-white/10 text-[#F27D26]" : "text-white/40 hover:text-white"
                      )}
                    >
                      Implementation
                    </button>
                  </div>
                )}

                <div className="p-10">
                  {response?.type === 'image' ? (
                    <div className="space-y-8">
                      <div className="flex justify-between items-end">
                        <h2 className="text-3xl font-serif italic">{response.title}</h2>
                        <span className="text-[10px] font-mono text-[#F27D26]">RENDER_COMPLETE</span>
                      </div>
                      <div className="relative group rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                        <img 
                          src={response.data} 
                          alt="Generated" 
                          className="w-full h-auto object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                          <p className="text-xs font-mono text-white/80">{response.content}</p>
                        </div>
                      </div>
                    </div>
                  ) : response?.type === 'system' ? (
                    activeTab === 'content' ? (
                      <div className="space-y-8">
                        <div>
                          <h2 className="text-4xl font-serif italic mb-4">{response.title}</h2>
                          <div className="flex flex-wrap gap-2 mb-8">
                            {response.metadata?.features?.map((f, i) => (
                              <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] uppercase tracking-widest font-mono text-white/60">
                                {f}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="prose prose-invert max-w-none prose-headings:font-serif prose-headings:italic prose-p:text-sm prose-p:leading-relaxed prose-p:text-white/70">
                          <Markdown>{response.content}</Markdown>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="text-[10px] font-bold uppercase tracking-widest font-mono">Source: {response.metadata?.language}</span>
                          </div>
                          <button
                            onClick={copyData}
                            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest font-mono text-[#F27D26] hover:opacity-60 transition-opacity"
                          >
                            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copied ? 'Copied' : 'Copy Code'}
                          </button>
                        </div>
                        <div className="bg-black/60 p-8 rounded-xl border border-white/5 overflow-x-auto shadow-inner">
                          <pre className="text-emerald-400/90 text-xs font-mono leading-relaxed">
                            <code>{response.data}</code>
                          </pre>
                        </div>
                        <div className="bg-white/5 border-l-4 border-[#F27D26] p-6 rounded-r-xl">
                          <h4 className="text-[10px] uppercase tracking-widest font-bold mb-3 font-mono text-[#F27D26]">Architect's Note</h4>
                          <p className="text-xs text-white/60 leading-relaxed">{response.metadata?.explanation}</p>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="space-y-8">
                      <h2 className="text-4xl font-serif italic mb-6">{response?.title}</h2>
                      <div className="prose prose-invert max-w-none prose-p:text-lg prose-p:leading-relaxed prose-p:text-white/80 prose-p:font-light">
                        <Markdown>{response?.content || ''}</Markdown>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/10 p-8 text-center bg-black/40 backdrop-blur-md">
        <p className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-mono">
          GLOBAL INTELLIGENCE NETWORK // POWERED BY GEMINI 3.1 PRO // &copy; 2026 RTY8
        </p>
      </footer>
    </div>
  );
}
