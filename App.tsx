
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { STREAMERS, GENDER_MALE, GENDER_FEMALE, GENDER_UNKNOWN, KICK_EMOTES } from './constants';
import { Streamer, GeneratedChat, ChatMessage } from './types';
import StreamerSidebar from './components/StreamerSidebar';
import ChatInterface from './components/ChatInterface';
import LoginPage from './components/LoginPage';
import { generateStreamerChat, analyzeStreamerProfile, QuotaExceededError } from './services/geminiService';
import { Layout, AlertCircle, PlayCircle, Settings, X, Loader2, CheckCircle2, UserCheck, Users, Search, Globe, User, ChevronDown, Coffee, Heart, ExternalLink, GripVertical, Key, BrainCircuit, LogOut, Sparkles, BellRing, Settings2, Zap, Rocket } from 'lucide-react';

const STORAGE_KEY = 'kick_simulator_streamers';
const AUTH_KEY = 'kick_simulator_auth_nulvo';
const SIDEBAR_WIDTH_KEY = 'kick_simulator_sidebar_width';
const LANG_KEY = 'kick_simulator_lang';
const FALLBACK_AVATAR = "https://kick.com/favicon.ico";

// Standard fixed fallback parameters for export: 300s interval, 50s variation
const STANDARD_FALLBACK_PARAMS = '"300","50"';

const fetchStreamerMetadata = async (url: string): Promise<{ avatar?: string, valid: boolean }> => {
  try {
    const response = await fetch(`https://api.microlink.io?url=${encodeURIComponent(url)}&meta=true`);
    const data = await response.json();
    let avatar = undefined;
    if (data.status === 'success' && data.data) {
       avatar = data.data.image?.url || data.data.logo?.url;
    } 
    if (!avatar) avatar = FALLBACK_AVATAR;
    return { avatar, valid: true };
  } catch (e) {
    console.error("Meta fetch failed", e);
    return { avatar: FALLBACK_AVATAR, valid: true };
  }
};

type GroupByOption = 'none' | 'gender' | 'region';
type UILanguage = 'en' | 'es';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [uiLanguage, setUiLanguage] = useState<UILanguage>(() => {
    return (localStorage.getItem(LANG_KEY) as UILanguage) || 'en';
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showKeyHint, setShowKeyHint] = useState(false);
  const [showUpdateNotice, setShowUpdateNotice] = useState(true);
  
  const [finishedStreamersCount, setFinishedStreamersCount] = useState(0);
  const [showGenerationNotif, setShowGenerationNotif] = useState(false);

  const [isOneClickModalOpen, setIsOneClickModalOpen] = useState(false);

  useEffect(() => {
    if (showUpdateNotice && isAuthenticated) {
      const timer = setTimeout(() => {
        setShowUpdateNotice(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showUpdateNotice, isAuthenticated]);

  const t = {
    en: {
      awaitingSelection: "Awaiting Selection",
      processingQueue: "Processing Queue",
      active: "Active",
      abort: "Abort",
      batchExtraction: "Batch Extraction",
      massDeployment: "Mass Deployment Module",
      standardizeParams: "Select targets for generation. Each will use its own metadata (Region, Identity, Dialect) set in GAME DE BASE.",
      region: "Region",
      dialect: "Dialect",
      identity: "Identity",
      category: "Category",
      unit: "Messages",
      queue: "Target Selection",
      filterQueue: "Search",
      all: "All",
      none: "None",
      selected: "Selected",
      selectAll: "Select All",
      abortMission: "Cancel",
      executeDeployments: "Execute {n} Extractions",
      limitReached: "API quota exhausted. Connect a paid API key to continue.",
      syncLimit: "Daily sync limit reached or rate limit hit.",
      buyCoffee: "If you wanna buy me a coffee ☕",
      male: "Male",
      female: "Female",
      unknown: "Unknown",
      usePaidKey: "Use Paid API Key",
      billingDoc: "Billing Info",
      oneClickAll: "One Click For All",
      logout: "Log Out",
      updateCongrats: "SYSTEM READY: GAME DE BASE V.0.3.3",
      updateTag: "NEURAL EXTRACTION OPTIMIZED",
      genFinished: "Session Summary",
      genDetails: "{n} Grounded logs successfully extracted.",
      oneClickTitle: "Mission Control: DE BASE",
      oneClickDesc: "Initiate automated global extraction based on grounded neural databases.",
      startExtraction: "Start Extraction Mission"
    },
    es: {
      awaitingSelection: "Esperando Selección",
      processingQueue: "Procesando Cola",
      active: "Active",
      abort: "Abortar",
      batchExtraction: "Extracción por Lotes",
      massDeployment: "Módulo de Despliegue Masivo",
      standardizeParams: "Seleccione objetivos. Se usarán sus metadatos individuales (Región, Identidad, Dialecto) de GAME DE BASE.",
      region: "Región",
      dialect: "Dialecto",
      identity: "Identidad",
      category: "Categoría",
      unit: "Mensajes",
      queue: "Selección de Objetivos",
      filterQueue: "Buscar",
      all: "Todos",
      none: "Ninguno",
      selected: "Seleccionado",
      selectAll: "Sel. Todo",
      abortMission: "Cancelar",
      executeDeployments: "Ejecutar {n} Extracciones",
      limitReached: "Cuota de API agotada. Conecta una clave de pago para continuar.",
      syncLimit: "Límite de sincronización diario alcanzado o error de tasa.",
      buyCoffee: "Si quieres invitarme a un café ☕",
      male: "Hombres",
      female: "Mujeres",
      unknown: "Desconocido",
      usePaidKey: "Usar Llave de Pago",
      billingDoc: "Info de Facturación",
      oneClickAll: "Un Clic Para Todos",
      logout: "Cerrar Sesión",
      updateCongrats: "SISTEMA LISTO: GAME DE BASE V.0.3.3",
      updateTag: "EXTRACCIÓN NEURONAL OPTIMIZADA",
      genFinished: "Resumen de Sesión",
      genDetails: "{n} Registros extraídos con éxito.",
      oneClickTitle: "Control de Misión DE BASE",
      oneClickDesc: "Inicie la extracción global automatizada basada en bases de datos neuronales.",
      startExtraction: "Iniciar Misión de Extracción"
    }
  }[uiLanguage];

  const handleSelectKey = async () => {
    try {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        setErrorMessage(null);
        setShowKeyHint(false);
      }
    } catch (e) {
      console.error("Failed to open key selector", e);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
  };

  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved) : 310;
  });
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing) {
      const newWidth = e.clientX;
      if (newWidth >= 200 && newWidth <= 600) {
        setSidebarWidth(newWidth);
        localStorage.setItem(SIDEBAR_WIDTH_KEY, newWidth.toString());
      }
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize]);

  const [popupPos, setPopupPos] = useState({ 
    x: typeof window !== 'undefined' ? window.innerWidth - 200 : 0, 
    y: typeof window !== 'undefined' ? window.innerHeight - 320 : 0 
  });
  const [isDraggingPopup, setIsDraggingPopup] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const hasMovedSignificant = useRef(false);

  useEffect(() => {
    const handleResize = () => {
      setPopupPos(prev => ({
        x: Math.min(prev.x, window.innerWidth - 180),
        y: Math.min(prev.y, window.innerHeight - 300)
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePopupMouseDown = (e: React.MouseEvent) => {
    setIsDraggingPopup(true);
    hasMovedSignificant.current = false;
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    dragOffset.current = {
      x: e.clientX - popupPos.x,
      y: e.clientY - popupPos.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingPopup) return;
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        hasMovedSignificant.current = true;
      }
      setPopupPos({
        x: Math.max(10, Math.min(e.clientX - dragOffset.current.x, window.innerWidth - 180)),
        y: Math.max(10, Math.min(e.clientY - dragOffset.current.y, window.innerHeight - 300))
      });
    };
    const handleMouseUp = () => setIsDraggingPopup(false);
    if (isDraggingPopup) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingPopup]);

  const handlePopupClick = (e: React.MouseEvent) => {
    if (hasMovedSignificant.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkConfig, setBulkConfig] = useState<any>({
    messageCount: 300
  });
  const [selectedBulkIds, setSelectedBulkIds] = useState<Set<string>>(new Set());
  const [bulkProgress, setBulkProgress] = useState<{ current: number, total: number, currentName: string } | null>(null);
  const [bulkSearchQuery, setBulkSearchQuery] = useState('');
  const [bulkGroupBy, setBulkGroupBy] = useState<GroupByOption>('none');
  const stopBulkRef = useRef(false);

  useEffect(() => {
    const auth = localStorage.getItem(AUTH_KEY);
    if (auth === 'true') setIsAuthenticated(true);
    setIsAuthChecking(false);
  }, []);

  const handleLoginSuccess = (lang: UILanguage) => {
    localStorage.setItem(AUTH_KEY, 'true');
    localStorage.setItem(LANG_KEY, lang);
    setUiLanguage(lang);
    setIsAuthenticated(true);
  };

  const [streamers, setStreamers] = useState<Streamer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed
          .filter((s: Streamer) => s.url && s.url.toLowerCase().startsWith('http'))
          .map((s: Streamer) => ({
            ...s,
            avatar: s.avatar || FALLBACK_AVATAR,
            status: s.status === 'invalid' ? 'unknown' : s.status,
            category: s.category || 'Just Chatting',
            exportParams: s.exportParams || STANDARD_FALLBACK_PARAMS
        }));
      }
    } catch (e) {}
    return STREAMERS
      .filter(s => s.url && s.url.toLowerCase().startsWith('http'))
      .map(s => ({ ...s, category: 'Just Chatting' }));
  });

  const [selectedStreamer, setSelectedStreamer] = useState<Streamer | null>(null);
  const [generatedChats, setGeneratedChats] = useState<Record<string, GeneratedChat>>(() => {
    try {
        const saved = localStorage.getItem('kick_simulator_chats');
        if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDetectingAll, setIsDetectingAll] = useState(false);
  const stopDetectRef = useRef(false);

  useEffect(() => {
    if (streamers.length > 0 && !selectedStreamer) {
        try {
            const savedId = localStorage.getItem('kick_simulator_selected_id');
            if (savedId) {
                const found = streamers.find(s => s.id === savedId);
                if (found) {
                    setSelectedStreamer(found);
                    return;
                }
            }
        } catch (e) {}
        setSelectedStreamer(streamers[0]);
    }
  }, [streamers, selectedStreamer]);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(streamers)); }, [streamers]);
  useEffect(() => { localStorage.setItem('kick_simulator_chats', JSON.stringify(generatedChats)); }, [generatedChats]);
  useEffect(() => {
    if (selectedStreamer) localStorage.setItem('kick_simulator_selected_id', selectedStreamer.id);
  }, [selectedStreamer]);

  const handleStreamerSelect = (streamer: Streamer) => {
    setSelectedStreamer(streamer);
    setErrorMessage(null);
  };

  const handleAddStreamer = async (urlInput: string) => {
    let input = urlInput.trim();
    if (!input) return;
    
    // Auto-parse suffix params: https://kick.com/user "300","50"
    const parts = input.split(' ');
    let url = parts[0];
    const exportParams = parts.length > 1 ? parts.slice(1).join(' ') : STANDARD_FALLBACK_PARAMS;

    if (!url.startsWith('http')) url = `https://${url}`;
    
    let username = 'Unknown';
    try {
      const urlObj = new URL(url);
      const urlParts = urlObj.pathname.split('/').filter(Boolean);
      username = urlParts[urlParts.length - 1] || 'Unknown';
    } catch (e) {
      username = url.split('/').pop() || 'Unknown';
    }
    
    try {
        const profile = await analyzeStreamerProfile(username);
        const newStreamer: Streamer = {
          id: `custom-${Date.now()}`,
          username,
          url,
          avatar: FALLBACK_AVATAR,
          status: 'unknown',
          exportParams,
          ...profile
        };
        setStreamers(prev => [newStreamer, ...prev]);
        setSelectedStreamer(newStreamer);
    } catch (error) {
        if (error instanceof QuotaExceededError) {
            setErrorMessage(t.limitReached);
            setShowKeyHint(true);
        } else {
            console.error(error);
        }
    }
  };

  const handleEditStreamer = (id: string, updates: Partial<Streamer>) => {
    setStreamers(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    if (selectedStreamer?.id === id) setSelectedStreamer(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleSyncStreamer = async (id: string) => {
    const streamer = streamers.find(s => s.id === id);
    if (!streamer) return;
    try {
        const meta = await fetchStreamerMetadata(streamer.url);
        const profile = await analyzeStreamerProfile(streamer.username);
        handleEditStreamer(id, { ...meta, ...profile, status: meta.valid ? 'valid' : 'invalid' });
    } catch (error) {
        if (error instanceof QuotaExceededError) {
            setErrorMessage(t.limitReached);
            setShowKeyHint(true);
        }
    }
  };

  const handleDeleteStreamer = (id: string) => {
    setStreamers(prev => prev.filter(s => s.id !== id));
    setGeneratedChats(prev => { const next = { ...prev }; delete next[id]; return next; });
    if (selectedStreamer?.id === id) setSelectedStreamer(null);
  };

  const handleAutoDetectAllAvatars = async () => {
    if (isDetectingAll) { stopDetectRef.current = true; setIsDetectingAll(false); return; }
    stopDetectRef.current = false;
    let targets = streamers.filter(s => s.avatar === FALLBACK_AVATAR || s.status === 'unknown');
    if (targets.length === 0) targets = [...streamers];
    setIsDetectingAll(true);
    for (const streamer of targets) {
      if (stopDetectRef.current) break;
      await handleSyncStreamer(streamer.id);
      await new Promise(r => setTimeout(r, 3000));
    }
    setIsDetectingAll(false);
  };

  const sanitizeText = (text: string) => {
    let result = text;
    if (result.startsWith('!')) return result.trim();
    result = result.replace(/gaming/gi, '').replace(/2025/g, '').replace(/\bwp\b/gi, '');
    result = result.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '');
    result = result.replace(/[_-]/g, ' ');
    result = result.replace(/\n/g, ' ');
    result = result.replace(/\s+/g, ' ');
    return result.trim();
  };

  const handleExportAll = () => {
    const completedIds = Object.keys(generatedChats).filter(id => generatedChats[id]?.messages?.length > 0);
    if (completedIds.length === 0) return;

    const header = `URL,MESSAGES,TIME INTERVAL (SEC),RANDOM VARIATION (SEC),IS ACTIVE,MESSAGE COUNT`;
    const csvLines = completedIds.map(id => {
      const chatData = generatedChats[id];
      const streamer = streamers.find(s => s.id === id);
      if (!streamer) return null;

      const link = streamer.url;
      const joinedChats = chatData.messages
        .map(msg => sanitizeText(msg.text).replace(/"/g, '""'))
        .join(" |");
      
      const p = streamer.exportParams || STANDARD_FALLBACK_PARAMS;
      return `"${link}","${joinedChats}",${p},"true","0"`;
    }).filter(Boolean);

    const csvContent = [header, ...csvLines].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const downloadLink = document.createElement('a');
    const url = URL.createObjectURL(blob);
    downloadLink.setAttribute('href', url);
    downloadLink.setAttribute('download', `BULK_GAME_DE_BASE_LOGS_${new Date().getTime()}.csv`);
    downloadLink.style.visibility = 'hidden';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleGenerateChat = async (streamer: Streamer, force: boolean = false, messageCount: number = 200) => {
    const existingChat = generatedChats[streamer.id];
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    if (!force && existingChat && (Date.now() - existingChat.lastUpdated < SEVEN_DAYS_MS)) {
        return; 
    }

    try {
      const { messages, sources } = await generateStreamerChat(streamer, messageCount);
      const shuffledAImessages = shuffleArray(messages);
      const processedMessages: ChatMessage[] = [];
      
      // Updated set of permitted commands
      const commands = ['!slots 66', '!roulette black 6', '!roulette red 10', '!discord', '!points', '!watchtime'];
      
      let nextCommandGap = Math.floor(Math.random() * 25) + 15;
      let countSinceLastCommand = 0;

      for (let i = 0; i < shuffledAImessages.length; i++) {
        let currentMsg = shuffledAImessages[i];
        processedMessages.push(currentMsg);
        countSinceLastCommand++;
        if (countSinceLastCommand >= nextCommandGap) {
            const command = commands[Math.floor(Math.random() * commands.length)];
            processedMessages.push({
                id: `cmd-${streamer.id}-${i}-${Date.now()}-${Math.random()}`,
                text: command,
                timestamp: new Date().toISOString()
            });
            nextCommandGap = Math.floor(Math.random() * 25) + 15;
            countSinceLastCommand = 0;
        }
      }
      
      setGeneratedChats(prev => ({
        ...prev,
        [streamer.id]: {
          streamerId: streamer.id,
          messages: processedMessages,
          sources,
          lastUpdated: Date.now()
        }
      }));
      setStreamers(prev => prev.map(s => s.id === streamer.id ? { ...s, lastGeneratedDate: Date.now() } : s));
      
      setFinishedStreamersCount(prev => prev + 1);
      setShowGenerationNotif(true);
      
    } catch (error: any) {
        if (error instanceof QuotaExceededError) {
          setErrorMessage(t.limitReached);
          setShowKeyHint(true);
        }
        throw error;
    }
  };

  const startBulkGeneration = async () => {
    setIsBulkModalOpen(false);
    stopBulkRef.current = false;
    const targets = (streamers as Streamer[]).filter((s: Streamer) => selectedBulkIds.has(s.id));
    if (targets.length === 0) return;
    setBulkProgress({ current: 0, total: targets.length, currentName: '' });
    for (let i = 0; i < targets.length; i++) {
        if (stopBulkRef.current) break;
        const target = targets[i];
        setBulkProgress(prev => prev ? { ...prev, current: i, currentName: target.username } : null);
        try {
            await handleGenerateChat(target, true, bulkConfig.messageCount || 300);
        } catch (e: any) {
            if (e instanceof QuotaExceededError) {
                setErrorMessage(t.limitReached);
                setShowKeyHint(true);
                break;
            }
        }
        await new Promise(r => setTimeout(r, 4500));
    }
    setBulkProgress(null);
  };

  const handleGenerateAll = () => {
    setIsOneClickModalOpen(true);
  };

  const executeOneClickMission = async () => {
    setIsOneClickModalOpen(false);
    stopBulkRef.current = false;
    const targets = streamers;
    if (targets.length === 0) return;
    setBulkProgress({ current: 0, total: targets.length, currentName: '' });
    for (let i = 0; i < targets.length; i++) {
        if (stopBulkRef.current) break;
        const target = targets[i];
        setBulkProgress(prev => prev ? { ...prev, current: i, currentName: target.username } : null);
        try {
            await handleGenerateChat(target, true, 200);
        } catch (e: any) {
            if (e instanceof QuotaExceededError) {
                setErrorMessage(t.limitReached);
                setShowKeyHint(true);
                break;
            }
        }
        await new Promise(r => setTimeout(r, 4500));
    }
    setBulkProgress(null);
    if (!stopBulkRef.current) {
      handleExportAll();
    }
  };

  const toggleBulkSelection = (id: string) => {
    setSelectedBulkIds(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
    });
  };

  const toggleGroupSelection = (groupItems: Streamer[]) => {
    const allSelected = groupItems.every(s => selectedBulkIds.has(s.id));
    setSelectedBulkIds(prev => {
      const next = new Set(prev);
      if (allSelected) groupItems.forEach(s => next.delete(s.id));
      else groupItems.forEach(s => next.add(s.id));
      return next;
    });
  };

  const selectAllFiltered = () => (Object.values(groupedBulkStreamers).flat() as Streamer[]).forEach(s => setSelectedBulkIds(prev => new Set(prev).add(s.id)));
  const deselectAllFiltered = () => (Object.values(groupedBulkStreamers).flat() as Streamer[]).forEach(s => setSelectedBulkIds(prev => {
      const next = new Set(prev);
      next.delete(s.id);
      return next;
  }));

  const groupedBulkStreamers = useMemo<Record<string, Streamer[]>>(() => {
    let baseList = streamers.filter(s => s.username.toLowerCase().includes(bulkSearchQuery.toLowerCase()));
    const getOriginalIndex = (id: string) => id.startsWith('s-') ? parseInt(id.split('-')[1]) : 999999;
    const sortFn = (a: Streamer, b: Streamer) => getOriginalIndex(a.id) - getOriginalIndex(b.id);
    
    const groups: Record<string, Streamer[]> = {};
    baseList.forEach(s => {
      let key = "";
      if (bulkGroupBy === 'none') {
        const genderPart = s.gender === GENDER_MALE ? 'MALE' : (s.gender === GENDER_FEMALE ? 'FEMALE' : 'UNKNOWN');
        key = `${genderPart} - ${s.region?.toUpperCase()}`;
      } else if (bulkGroupBy === 'gender') {
        key = s.gender || GENDER_UNKNOWN;
      } else {
        key = s.region || 'International';
      }
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });
    
    const sortedGroups: Record<string, Streamer[]> = {};
    Object.keys(groups).forEach(k => {
      sortedGroups[k] = groups[k].sort(sortFn);
    });
    return sortedGroups;
  }, [streamers, bulkSearchQuery, bulkGroupBy]);

  const completedStreamerIds = new Set(Object.keys(generatedChats).filter(id => generatedChats[id]?.messages?.length > 0));

  if (isAuthChecking) return <div className="h-screen w-full bg-black flex items-center justify-center text-kick-green font-mono uppercase tracking-[0.5em]">Initializing...</div>;
  if (!isAuthenticated) return <LoginPage onLoginSuccess={handleLoginSuccess} />;

  return (
    <div className={`flex h-screen w-full bg-[#0E1012] text-white font-sans overflow-hidden relative ${isResizing ? 'cursor-col-resize select-none' : ''}`}>
      <StreamerSidebar
        streamers={streamers}
        selectedStreamerId={selectedStreamer?.id || null}
        onSelect={handleStreamerSelect}
        onAddStreamer={handleAddStreamer}
        onDeleteStreamer={handleDeleteStreamer}
        onEditStreamer={handleEditStreamer}
        onSyncStreamer={handleSyncStreamer}
        onAutoDetectAll={handleAutoDetectAllAvatars}
        onExportAll={handleExportAll}
        onOpenBulkModal={() => setIsBulkModalOpen(true)}
        onGenerateAll={handleGenerateAll}
        onLogout={handleLogout}
        isDetectingAll={isDetectingAll}
        isBulkGenerating={!!bulkProgress}
        completedStreamerIds={completedStreamerIds}
        width={sidebarWidth}
        uiLanguage={uiLanguage}
      />
      
      <div 
        onMouseDown={startResizing} 
        className={`w-[4px] -ml-[2px] h-full cursor-col-resize z-50 transition-all duration-300 relative group
          ${isResizing ? 'bg-kick-green shadow-kick-neon-strong w-[2px] ml-0' : 'bg-transparent hover:bg-kick-green/10'}`}
      >
        {isResizing && <div className="absolute inset-0 bg-kick-green shadow-kick-neon"></div>}
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0E1012] relative">
        {showUpdateNotice && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center pointer-events-none p-6 animate-in zoom-in-95 fade-in duration-500">
            <div className="bg-[#0E1012]/95 backdrop-blur-3xl border-2 border-kick-green/40 rounded-[3rem] p-12 max-w-2xl w-full shadow-[0_0_100px_rgba(83,252,24,0.3)] flex flex-col items-center text-center group overflow-hidden relative pointer-events-auto">
              <div className="absolute inset-0 bg-kick-green/[0.03] animate-pulse pointer-events-none"></div>
              
              <div className="p-8 bg-kick-green/10 rounded-full text-kick-green border-4 border-kick-green/20 shadow-[0_0_30px_rgba(83,252,24,0.5)] mb-10 group-hover:scale-110 transition-transform duration-700">
                <Sparkles size={64} className="animate-spin-slow" />
              </div>

              <div className="space-y-4">
                <h1 className="text-white text-4xl font-black uppercase tracking-[0.05em] leading-tight drop-shadow-lg">
                  {t.updateCongrats}
                </h1>
                <p className="text-kick-green text-xl font-black uppercase tracking-[0.4em] opacity-90">
                  {t.updateTag}
                </p>
              </div>

              <div className="mt-12 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-kick-green animate-[progress_3s_linear_forwards]"></div>
              </div>
            </div>
          </div>
        )}

        {showGenerationNotif && (
          <div className="fixed bottom-24 right-8 z-[200] max-w-sm animate-in slide-in-from-right-8 duration-500">
            <div className="bg-[#15181C]/90 backdrop-blur-3xl border border-kick-green/30 rounded-2xl p-6 shadow-2xl relative group overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-kick-green/40"></div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-kick-green/10 rounded-xl text-kick-green border border-kick-green/20">
                  <BellRing size={24} className="animate-pulse" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">{t.genFinished}</h3>
                    <button onClick={() => setShowGenerationNotif(false)} className="text-gray-500 hover:text-white transition-colors"><X size={16} /></button>
                  </div>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
                    {t.genDetails.replace('{n}', finishedStreamersCount.toString())}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
            <div className="bg-red-950/40 border-b border-red-500/40 px-6 py-4 flex items-center justify-between relative z-[200] backdrop-blur-2xl">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-red-500/10 rounded-lg text-red-400">
                      <AlertCircle size={20} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-red-400 text-xs font-black uppercase tracking-widest leading-tight">
                        {errorMessage}
                      </span>
                      {showKeyHint && (
                        <div className="flex gap-4 mt-2">
                          <button onClick={handleSelectKey} className="text-[9px] font-black text-white hover:text-kick-green flex items-center gap-1.5 uppercase tracking-widest transition-all">
                            <Key size={10} /> {t.usePaidKey}
                          </button>
                        </div>
                      )}
                    </div>
                </div>
                <button onClick={() => { setErrorMessage(null); setShowKeyHint(false); }} className="text-red-400/60 hover:text-red-400 transition-colors p-2"><X size={18} /></button>
            </div>
        )}

        {!selectedStreamer ? (
           <div className="flex-1 flex items-center justify-center text-gray-500 flex-col gap-3">
             <BrainCircuit className="w-12 h-12 opacity-10" />
             <p className="text-[10px] font-black tracking-[0.4em] text-gray-700 uppercase">{t.awaitingSelection}</p>
           </div>
        ) : (
          <div className="flex flex-col h-full">
              <ChatInterface
                streamer={selectedStreamer}
                chatMessages={generatedChats[selectedStreamer.id]?.messages || []}
                sources={generatedChats[selectedStreamer.id]?.sources || []}
                isGenerating={isGenerating}
                uiLanguage={uiLanguage}
                onGenerate={() => {
                    setIsGenerating(true);
                    handleGenerateChat(selectedStreamer, false, 200).finally(() => setIsGenerating(false));
                }}
                onForceRegenerate={() => {
                    setIsGenerating(true);
                    handleGenerateChat(selectedStreamer, true, 200).finally(() => setIsGenerating(false));
                }}
              />
          </div>
        )}
      </div>

      {bulkProgress && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[380px] z-[100]">
              <div className="bg-[#1A1D23] border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                          <Loader2 size={14} className="animate-spin text-kick-green" />
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">{t.processingQueue}</span>
                      </div>
                      <span className="text-[9px] font-black text-kick-green bg-kick-green/5 px-2 py-0.5 rounded-full">{bulkProgress.current + 1} / {bulkProgress.total}</span>
                  </div>
                  <div className="space-y-2">
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-kick-green transition-all" style={{ width: `${((bulkProgress.current + 1) / bulkProgress.total) * 100}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[9px] uppercase font-black tracking-widest">
                          <span className="text-gray-500">{t.active}: <span className="text-white ml-1">{bulkProgress.currentName}</span></span>
                          <button onClick={() => stopBulkRef.current = true} className="text-red-500 hover:text-white transition-colors">{t.abort}</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {isOneClickModalOpen && (
        <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-[#15181C] border border-kick-green/30 rounded-[3rem] p-12 w-full max-w-[500px] shadow-[0_0_100px_rgba(83,252,24,0.15)] relative flex flex-col group overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-kick-green to-transparent opacity-40"></div>
              
              <div className="flex justify-between items-center mb-8 shrink-0">
                  <div className="flex items-center gap-5">
                    <div className="p-3 rounded-2xl bg-kick-green/10 border border-kick-green/20 shadow-kick-neon">
                      <Zap size={28} className="text-kick-green animate-pulse" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-white tracking-tighter uppercase leading-none">{t.oneClickTitle}</h3>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-2">{t.oneClickDesc}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setIsOneClickModalOpen(false)} className="bg-white/[0.03] hover:bg-white/10 text-gray-500 hover:text-white transition-all p-3 rounded-2xl border border-white/5"><X size={24} /></button>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 mb-10 text-center">
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-[0.1em] leading-relaxed">
                    All grounded streamers in current terminal list will be extracted using their individual timing parameters.
                  </p>
              </div>

              <button 
                onClick={executeOneClickMission}
                className="w-full h-16 bg-kick-green hover:bg-[#4be515] text-black font-black text-[14px] rounded-2xl transition-all shadow-kick-neon-strong flex items-center justify-center gap-4 uppercase tracking-[0.2em] group/start"
              >
                  <Rocket size={18} className="group-hover/start:-translate-y-1 group-hover/start:translate-x-1 transition-transform" />
                  {t.startExtraction}
              </button>
           </div>
        </div>
      )}

      {isBulkModalOpen && (
          <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
              <div className="bg-[#15181C] border border-white/5 rounded-[3rem] p-10 w-full max-w-[700px] shadow-2xl relative flex flex-col max-h-[90vh]">
                  <div className="flex justify-between items-center mb-8 shrink-0">
                      <div className="flex items-center gap-5">
                        <div className="p-1 rounded-full border-2 border-kick-green shadow-kick-neon"><PlayCircle size={28} className="text-kick-green" /></div>
                        <div>
                           <h3 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">{t.batchExtraction}</h3>
                        </div>
                      </div>
                      <button type="button" onClick={() => setIsBulkModalOpen(false)} className="bg-white/[0.03] hover:bg-white/10 text-gray-500 hover:text-white transition-all p-3 rounded-2xl border border-white/5"><X size={28} /></button>
                  </div>

                  <div className="flex flex-col flex-1 min-h-0 bg-black/40 border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-md">
                      <div className="p-6 border-b border-white/5 space-y-4 bg-white/[0.01] shrink-0">
                          <div className="flex items-center justify-between">
                              <h4 className="text-[11px] font-black text-[#4A5568] uppercase tracking-[0.25em] flex items-center gap-3"><Users size={18} className="opacity-40" />{t.queue} ({selectedBulkIds.size})</h4>
                              <div className="flex gap-6">
                                  <button onClick={selectAllFiltered} className="text-[11px] text-kick-green hover:text-white transition-colors font-black uppercase tracking-widest">{t.all}</button>
                                  <button onClick={deselectAllFiltered} className="text-[11px] text-[#2D3748] hover:text-white transition-colors font-black uppercase tracking-widest">{t.none}</button>
                              </div>
                          </div>
                          <div className="relative group">
                              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-700 w-4 h-4 transition-colors group-focus-within:text-kick-green" />
                              <input type="text" placeholder={t.filterQueue} className="w-full bg-[#0E1012] border border-white/10 rounded-2xl h-14 pl-12 pr-6 text-[14px] font-bold text-white focus:outline-none focus:border-kick-green/30 transition-all shadow-inner" value={bulkSearchQuery} onChange={e => setBulkSearchQuery(e.target.value)} />
                          </div>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6 bg-black/10">
                          {Object.entries(groupedBulkStreamers).map(([groupName, groupItems]) => {
                              const allInGroupSelected = (groupItems as Streamer[]).every(s => selectedBulkIds.has(s.id));
                              return (
                                <div key={groupName} className="space-y-3">
                                    <div className="px-4 py-3 flex items-center justify-between sticky top-0 bg-[#15181C] z-40 border-b border-white/5 rounded-xl shadow-lg">
                                        <span className="text-[10px] font-black text-[#4A5568] uppercase tracking-widest">{groupName}</span>
                                        <button onClick={() => toggleGroupSelection(groupItems as Streamer[])} className="flex items-center gap-2 group/btn">
                                            <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${allInGroupSelected ? 'text-kick-green' : 'text-gray-600 group-hover/btn:text-gray-300'}`}>{allInGroupSelected ? t.selected : t.selectAll}</span>
                                            <div className={`w-4 h-4 rounded border transition-all flex items-center justify-center ${allInGroupSelected ? 'bg-kick-green border-kick-green shadow-kick-neon' : 'bg-black/40 border-white/10 group-hover/btn:border-white/20'}`}>{allInGroupSelected && <CheckCircle2 size={10} className="text-black" />}</div>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {(groupItems as Streamer[]).map(streamer => (
                                            <label key={streamer.id} className={`flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all border ${selectedBulkIds.has(streamer.id) ? 'bg-white/[0.05] border-kick-green/20 shadow-kick-neon' : 'hover:bg-white/5 border-transparent'}`}>
                                                <input type="checkbox" className="w-5 h-5 appearance-none border-2 border-white/10 rounded-md checked:bg-kick-green checked:border-kick-green transition-all shadow-inner cursor-pointer" checked={selectedBulkIds.has(streamer.id)} onChange={() => toggleBulkSelection(streamer.id)} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-[13px] font-black truncate uppercase tracking-tight ${selectedBulkIds.has(streamer.id) ? 'text-white' : 'text-[#4A5568]'}`}>{streamer.username}</span>
                                                        {completedStreamerIds.has(streamer.id) && <UserCheck size={12} className="text-kick-green/30" />}
                                                    </div>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                              );
                          })}
                      </div>
                  </div>

                  <div className="mt-8 flex gap-6 shrink-0 items-center">
                      <button onClick={() => setIsBulkModalOpen(false)} className="h-[60px] px-10 bg-[#1A0D0D] text-[#E53E3E] font-black text-[13px] rounded-2xl hover:bg-red-900 transition-all uppercase tracking-[0.25em]">{t.abortMission}</button>
                      <button onClick={startBulkGeneration} disabled={selectedBulkIds.size === 0} className="flex-1 h-[60px] bg-kick-green hover:bg-[#4be515] text-black font-black text-[14px] rounded-2xl transition-all shadow-kick-neon-strong flex items-center justify-center gap-4 uppercase tracking-[0.25em] disabled:opacity-20">{t.executeDeployments.replace('{n}', selectedBulkIds.size.toString())}</button>
                  </div>
              </div>
          </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
        .animate-spin-slow {
          animation: spin 6s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
};

export default App;
