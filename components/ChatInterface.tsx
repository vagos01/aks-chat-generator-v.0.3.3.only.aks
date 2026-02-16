
import React, { useRef, useEffect } from 'react';
import { Streamer, ChatMessage, GroundingSource } from '../types';
import { Download, Play, RefreshCw, ExternalLink, RotateCcw, Link as LinkIcon, BrainCircuit, Globe } from 'lucide-react';

type UILanguage = 'en' | 'es';

interface ChatInterfaceProps {
  streamer: Streamer;
  chatMessages: ChatMessage[];
  sources?: GroundingSource[];
  isGenerating: boolean;
  onGenerate: () => void;
  onForceRegenerate?: () => void;
  uiLanguage: UILanguage;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ streamer, chatMessages, sources = [], isGenerating, onGenerate, onForceRegenerate, uiLanguage }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [chatMessages]);

  const t = {
    en: {
      extractionActive: "DE BASE Neural Extraction Active",
      stable: "Neural Base Stable",
      standby: "Standby Mode",
      refresh: "Reset Buffer",
      processing: "Grounding...",
      execute: "Initiate",
      csv: "Export DE BASE",
      coreOnline: "GAME DE BASE Online",
      neuralAwait: "System awaiting target selection for grounded neural extraction.",
      simVersion: "Grounded Environment v1.02",
      grounding: "Knowledge Base Sources",
      synthesizing: "Grounding Neural Frames...",
      engineActive: "GAME DE BASE Engine Active",
      modelInfo: "Grounded Neural Extraction Unit",
      units: "Segments Extracted"
    },
    es: {
      extractionActive: "Extracción DE BASE Activa",
      stable: "Base Neuronal Estable",
      standby: "Modo de Espera",
      refresh: "Reiniciar Búfer",
      processing: "Sincronizando...",
      execute: "Iniciar",
      csv: "Exportar DE BASE",
      coreOnline: "GAME DE BASE Online",
      neuralAwait: "Sistema esperando selección de objetivo para extracción neuronal.",
      simVersion: "Entorno Grounded v1.02",
      grounding: "Fuentes de Base de Conocimiento",
      synthesizing: "Sincronizando Marcos Neuronales...",
      engineActive: "Motor GAME DE BASE Activo",
      modelInfo: "Unidad de Extracción Neuronal Grounded",
      units: "Segmentos Extraídos"
    }
  }[uiLanguage];

  const sanitizeTextForExport = (text: string) => {
    let cleanText = text;
    cleanText = cleanText.replace(/[{}]/g, '');
    cleanText = cleanText
      .replace(/gaming/gi, '')
      .replace(/2025/g, '')
      .replace(/\bwp\b/gi, '');
    cleanText = cleanText.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '');
    cleanText = cleanText.replace(/[_-]/g, ' ');
    cleanText = cleanText.replace(/\n/g, ' ');
    cleanText = cleanText.replace(/\s+/g, ' ');
    return cleanText.trim();
  };

  const renderMessageContent = (text: string) => {
    const isCommand = text.startsWith('!');
    const cleanText = text.trim();
    if (!cleanText && !isCommand) return null;
    return (
      <span className={`${isCommand ? "text-kick-green font-black" : "text-white/90"} whitespace-pre-wrap`}>
        {cleanText}
      </span>
    );
  };

  const handleExport = () => {
    if (chatMessages.length === 0) return;
    const link = streamer.url;
    const joinedChats = chatMessages.map(msg => {
        const text = msg.text.replace(/"/g, '""');
        return msg.text.startsWith('!') ? text : sanitizeTextForExport(text);
    }).join(" |");
    
    const header = `URL,MESSAGES,TIME INTERVAL (SEC),RANDOM VARIATION (SEC),IS ACTIVE,MESSAGE COUNT`;
    
    // Auto-detect individual preset from streamer object or fallback
    const p = streamer.exportParams || '"300","50"';
    const rowData = `"${link}","${joinedChats}",${p},"true","0"`;
    const csvContent = `${header}\n${rowData}`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const downloadLink = document.createElement('a');
    const url = URL.createObjectURL(blob);
    downloadLink.setAttribute('href', url);
    downloadLink.setAttribute('download', `${streamer.username.toUpperCase()}_GAME_DE_BASE_LOG.csv`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="flex flex-col h-full bg-kick-dark shadow-inner">
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-kick-gray/40 backdrop-blur-3xl shrink-0 z-40 shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-kick-green/10 to-transparent"></div>
        <div className="flex items-center gap-4 group">
            <div className={`w-10 h-10 rounded-full border bg-kick-green flex items-center justify-center text-black font-black text-lg overflow-hidden transition-all duration-300 ${isGenerating ? 'border-kick-green shadow-kick-neon' : 'border-white/10'}`}>
                {streamer.avatar ? <img src={streamer.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-kick-green flex items-center justify-center uppercase">{streamer.username.charAt(0)}</div>}
            </div>
            <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                    <h1 className="text-[16px] font-black text-white tracking-tight uppercase leading-none">{streamer.username}</h1>
                    <a href={streamer.url} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-kick-green transition-all"><ExternalLink size={12} /></a>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                    <div className={`w-1.5 h-1.5 rounded-full shadow-kick-neon ${isGenerating ? 'bg-yellow-500' : chatMessages.length > 0 ? 'bg-kick-green' : 'bg-gray-800'}`}></div>
                    <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${isGenerating ? 'text-yellow-600' : chatMessages.length > 0 ? 'text-kick-green/40' : 'text-gray-600'}`}>
                        {isGenerating ? t.extractionActive : chatMessages.length > 0 ? t.stable : t.standby}
                    </span>
                </div>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
             {chatMessages.length > 0 && onForceRegenerate && (
                <button onClick={onForceRegenerate} disabled={isGenerating} className="h-10 flex items-center gap-2 px-4 bg-white/5 text-gray-500 font-black rounded-xl hover:bg-white/10 hover:text-white transition-all border border-white/5 text-[11px] uppercase tracking-widest active:scale-95 shadow-xl">
                    <RotateCcw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                    {t.refresh}
                </button>
             )}
             {chatMessages.length === 0 && (
                <button onClick={onGenerate} disabled={isGenerating} className="h-10 flex items-center gap-2.5 px-6 bg-kick-green text-black font-black rounded-xl hover:bg-[#4be515] disabled:opacity-50 transition-all shadow-kick-neon text-[12px] uppercase tracking-[0.15em] active:scale-95">
                    {isGenerating ? <><RefreshCw className="w-4 h-4 animate-spin" />{t.processing}</> : <><Play className="w-3.5 h-3.5 fill-black" />{t.execute}</>}
                </button>
             )}
            <button onClick={handleExport} disabled={chatMessages.length === 0} className="h-10 flex items-center gap-2 px-5 bg-white/5 text-gray-600 font-black rounded-xl hover:bg-white/10 hover:text-white disabled:opacity-20 transition-all border border-white/5 text-[11px] uppercase tracking-widest active:scale-95 shadow-xl">
                <Download className="w-3.5 h-3.5 text-kick-green" />
                {t.csv}
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative flex flex-col bg-kick-dark/30">
        {chatMessages.length === 0 && !isGenerating ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-700 gap-6">
            <div className="relative"><BrainCircuit className="w-14 h-14 opacity-10 drop-shadow-2xl" /><div className="absolute inset-0 bg-kick-green/5 blur-3xl rounded-full opacity-30"></div></div>
            <div className="text-center space-y-2 px-10">
                <p className="text-[15px] font-black text-gray-700 uppercase tracking-[0.3em]">{t.coreOnline}</p>
                <p className="text-[11px] max-w-[300px] text-gray-600 leading-relaxed font-black tracking-widest uppercase opacity-40">{t.neuralAwait}</p>
            </div>
          </div>
        ) : (
          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth">
             <div className="space-y-5 mb-10 max-w-[95%] mx-auto mt-6">
                <div className="bg-white/[0.02] border border-white/5 rounded-xl py-2 px-6 text-[10px] text-gray-600 text-center uppercase tracking-[0.4em] font-black shadow-inner">{t.simVersion}</div>
                {sources.length > 0 && (
                    <div className="bg-kick-green/[0.01] border border-white/5 rounded-xl p-5 shadow-2xl backdrop-blur-md">
                        <div className="flex items-center gap-2.5 text-kick-green/30 font-black mb-3.5 uppercase tracking-[0.25em] text-[10px]"><LinkIcon size={12} className="text-kick-green/20" /> {t.grounding}</div>
                        <div className="flex flex-wrap gap-2.5">
                            {sources.map((source, i) => (
                                <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="px-3.5 py-1.5 bg-black/40 border border-white/5 rounded-lg text-[10px] text-gray-600 hover:text-kick-green transition-all font-black tracking-widest uppercase flex items-center gap-2 shadow-xl"><Globe size={11} className="opacity-20" />{source.title.toLowerCase()}</a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-col max-w-[95%] mx-auto pb-20 mt-4">
                {chatMessages.map((msg) => {
                    const content = renderMessageContent(msg.text);
                    if (!content) return null;
                    return (
                        <div key={msg.id} className="group flex items-start gap-3 hover:bg-white/[0.01] py-2 px-6 rounded-xl transition-all relative">
                            <div className="text-[14px] leading-relaxed break-words font-medium tracking-tight transition-colors">
                              {content}
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {isGenerating && (
                <div className="flex flex-col items-center justify-center p-10 gap-4 max-w-xs mx-auto">
                     <div className="flex gap-1.5"><span className="w-1.5 h-1.5 bg-kick-green rounded-full shadow-kick-neon animate-bounce"></span><span className="w-1.5 h-1.5 bg-kick-green rounded-full shadow-kick-neon animate-bounce [animation-delay:0.2s]"></span><span className="w-1.5 h-1.5 bg-kick-green rounded-full shadow-kick-neon animate-bounce [animation-delay:0.4s]"></span></div>
                     <p className="text-[9px] text-gray-700 font-black uppercase tracking-[0.4em] text-center leading-relaxed">{t.synthesizing}<br/><span className="opacity-30">{t.engineActive}</span></p>
                </div>
            )}
          </div>
        )}
      </div>
      
       <div className="h-10 border-t border-white/5 bg-kick-dark flex items-center justify-between px-10 text-[9px] text-gray-600 shrink-0 font-black uppercase tracking-[0.3em] relative shadow-2xl">
            <span className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity cursor-default group"><BrainCircuit size={12} className="text-kick-green/20 group-hover:text-kick-green transition-colors" /> {t.modelInfo}</span>
            <a href="https://kick.com/nulvo" target="_blank" rel="noopener noreferrer" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-700/80 hover:text-kick-green/60 transition-colors tracking-[0.5em] select-none z-50 cursor-pointer">©by nulvo</a>
            <span className="bg-white/[0.02] px-3 py-1 rounded-full border border-white/5 shadow-xl">{chatMessages.length} {t.units}</span>
      </div>
    </div>
  );
};

export default ChatInterface;
