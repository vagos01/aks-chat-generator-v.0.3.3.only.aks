
import React, { useState } from 'react';
import { ShieldAlert, ArrowRight, Cpu, Globe, Lock } from 'lucide-react';

type UILanguage = 'en' | 'es';

interface LoginPageProps {
  onLoginSuccess: (lang: UILanguage) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = code.trim().toUpperCase();
    
    if (input === 'AKSAD') {
      onLoginSuccess('en');
    } else if (input === 'AKSSP') {
      onLoginSuccess('es');
    } else {
      setError('System Override Denied: Invalid Key');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden font-mono select-none">
      {/* Dynamic Tactical Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Grid Overlay */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#53FC18_1px,transparent_1px),linear-gradient(to_bottom,#53FC18_1px,transparent_1px)] bg-[size:30px_30px]"></div>
        
        {/* Scanlines Effect */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]"></div>
        
        {/* Ambient Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-kick-green/5 blur-[120px] rounded-full"></div>
      </div>

      <div className={`relative z-10 w-full max-w-[360px] ${shake ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}>
        
        {/* System Version Indicator Centered */}
        <div className="flex justify-center items-center mb-4 px-2">
            <div className="flex items-center gap-1.5 text-kick-green/50 text-[10px] font-black uppercase tracking-[0.3em]">
                <Cpu size={11} className="drop-shadow-kick-neon" />
                <span>NULVO: v.0.3.3</span>
            </div>
        </div>

        <div className="bg-[#0E1012] border border-white/10 rounded-[2rem] shadow-[0_30px_80px_rgba(0,0,0,0.8)] p-8 backdrop-blur-3xl overflow-hidden relative">
          
          {/* Card Scanline Accent */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-kick-green/40 to-transparent shadow-[0_0_10px_#53FC18]"></div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-black border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 relative group transition-all duration-700">
              <div className="absolute inset-0 bg-kick-green/5 blur-lg group-hover:bg-kick-green/15 transition-all"></div>
              <Lock className={`w-7 h-7 transition-all duration-500 ${error ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'text-kick-green drop-shadow-kick-neon'}`} />
            </div>
            
            <h1 className="text-2xl font-black text-white mb-1 tracking-tight uppercase leading-none">
              RESTRICTED ACCESS
            </h1>
            <h2 className="text-[10px] font-black text-gray-400 mb-4 tracking-[0.4em] uppercase opacity-70">
              ACCESO RESTRINGIDO
            </h2>
            
            <div className="h-[1px] w-10 bg-white/20 mx-auto mb-5"></div>
            
            <p className="text-[#8A95A8] text-[11px] font-bold leading-relaxed px-2 uppercase tracking-widest">
              Please enter your unique system<br/>
              authorization key to log in.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] mb-4 ml-1 text-center">
                TERMINAL KEY ENTRY
              </label>
              <div className="relative group">
                <input
                  type="password"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••"
                  style={{ textIndent: '1em' }}
                  className={`w-full bg-black/80 border ${error ? 'border-red-500/60' : 'border-white/10'} group-hover:border-white/20 focus:border-kick-green/60 rounded-xl py-5 px-3 text-white placeholder-gray-800 focus:outline-none transition-all text-center tracking-[1em] text-2xl shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]`}
                  autoFocus
                />
                {/* Input Corner Accents */}
                <div className="absolute -top-[1px] -left-[1px] w-2 h-2 border-t border-l border-white/30"></div>
                <div className="absolute -top-[1px] -right-[1px] w-2 h-2 border-t border-r border-white/30"></div>
                <div className="absolute -bottom-[1px] -left-[1px] w-2 h-2 border-b border-l border-white/30"></div>
                <div className="absolute -bottom-[1px] -right-[1px] w-2 h-2 border-b border-r border-white/30"></div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-14 group relative bg-kick-green hover:bg-[#4be515] text-black font-black rounded-xl transition-all transform hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center gap-3 shadow-kick-neon-strong uppercase tracking-[0.3em] text-[12px]"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
              LOG IN
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="h-[20px] flex items-center justify-center">
              {error && (
                <div className="flex flex-col items-center gap-1 text-red-500 text-[10px] font-black uppercase tracking-[0.2em] text-center animate-pulse">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <ShieldAlert size={14} />
                    <span>AUTH OVERRIDE FAILURE</span>
                  </div>
                  <span className="opacity-60">ACCESO DENEGADO</span>
                </div>
              )}
            </div>
          </form>
          
          <div className="mt-4 text-center border-t border-white/5 pt-4">
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.6em] mr-[-0.6em] opacity-50">
                NULVO SECURE CORE
              </p>
          </div>
        </div>
        
        {/* Terminal Footnotes */}
        <div className="mt-5 flex justify-center gap-8 text-[9px] font-black text-gray-700 uppercase tracking-widest">
            <span className="hover:text-gray-500 cursor-help transition-colors">IP: LOGGED</span>
            <span className="hover:text-gray-500 cursor-help transition-colors">ENCRYPT: AES-256</span>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
      `}} />
    </div>
  );
};

export default LoginPage;
