
import React, { useMemo, useState } from 'react';
import { Streamer } from '../types';
import { GENDER_MALE, GENDER_FEMALE, GENDER_UNKNOWN } from '../constants';
import { Search, User, Plus, X, Trash2, Edit2, Loader2, Wand2, Archive, PlayCircle, Settings, MessageSquare, BadgeCheck, RefreshCw, Filter, Layers, Globe, Zap, LogOut } from 'lucide-react';

type UILanguage = 'en' | 'es';

interface StreamerSidebarProps {
  streamers: Streamer[];
  selectedStreamerId: string | null;
  onSelect: (streamer: Streamer) => void;
  onAddStreamer: (url: string) => void;
  onDeleteStreamer: (id: string) => void;
  onEditStreamer: (id: string, updates: Partial<Streamer>) => void;
  onSyncStreamer: (id: string) => Promise<void>;
  onAutoDetectAll: () => void;
  onExportAll: () => void;
  onOpenBulkModal: () => void;
  onGenerateAll: () => void;
  onLogout: () => void;
  isDetectingAll: boolean;
  isBulkGenerating: boolean;
  completedStreamerIds: Set<string>;
  width?: number;
  uiLanguage: UILanguage;
}

type GroupByOption = 'none' | 'gender' | 'region';

const StreamerSidebar: React.FC<StreamerSidebarProps> = ({ 
  streamers, selectedStreamerId, onSelect, onAddStreamer, onDeleteStreamer, onEditStreamer, onSyncStreamer, onAutoDetectAll, onExportAll, onOpenBulkModal, onGenerateAll, onLogout, isDetectingAll, isBulkGenerating, completedStreamerIds, width = 310, uiLanguage
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newStreamerUrl, setNewStreamerUrl] = useState('');
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const [editingStreamer, setEditingStreamer] = useState<Streamer | null>(null);
  const [editForm, setEditForm] = useState<Partial<Streamer>>({});
  const [groupBy, setGroupBy] = useState<GroupByOption>('none');

  const t = {
    en: {
      core: "Streamer Core",
      targets: "Targets",
      search: "Search",
      all: "All",
      add: "Add",
      close: "Close",
      properties: "Properties",
      region: "Region",
      dialect: "Dialect",
      identity: "Identity",
      niche: "Niche",
      endpoint: "Endpoint",
      purge: "Purge Channel",
      abort: "Abort",
      apply: "Apply Changes",
      noTargets: "No Targets",
      bulkMission: "Bulk Mission",
      exportSegment: "Export Segment",
      autoSync: "Auto Sync",
      addTarget: "Add Target",
      male: "Male",
      female: "Female",
      unknown: "Unknown",
      execute: "Execute",
      oneClickAll: "One Click For All",
      logout: "Logout"
    },
    es: {
      core: "Núcleo de Streamers",
      targets: "Objetivos",
      search: "Buscar",
      all: "Todos",
      add: "Añadir",
      close: "Cerrar",
      properties: "Propiedades",
      region: "Región",
      dialect: "Dialecto",
      identity: "Identidad",
      niche: "Nicho",
      endpoint: "Enlace",
      purge: "Eliminar Canal",
      abort: "Abortar",
      apply: "Aplicar Cambios",
      noTargets: "Sin Objetivos",
      bulkMission: "Misión Masiva",
      exportSegment: "Exportar Segmento",
      autoSync: "Sincronización Auto",
      addTarget: "Añadir Objetivo",
      male: "Hombre",
      female: "Mujer",
      unknown: "Desconocido",
      execute: "Ejecutar",
      oneClickAll: "Un Clic Para Todos",
      logout: "Cerrar Sesión"
    }
  }[uiLanguage];

  const translateGender = (gender: string | undefined) => {
    if (gender === GENDER_MALE) return t.male;
    if (gender === GENDER_FEMALE) return t.female;
    return t.unknown;
  };

  const groupedStreamers = useMemo<Record<string, Streamer[]>>(() => {
    let baseList = [...streamers];
    const getOriginalIndex = (id: string) => id.startsWith('s-') ? parseInt(id.split('-')[1]) : 999999;
    const sortFn = (a: Streamer, b: Streamer) => getOriginalIndex(a.id) - getOriginalIndex(b.id);
    
    // Sort baseList by original index first
    baseList.sort(sortFn);

    if (searchQuery) baseList = baseList.filter(s => s.username.toLowerCase().includes(searchQuery.toLowerCase()));

    const groups: Record<string, Streamer[]> = {};
    if (groupBy === 'none') {
      baseList.forEach(s => {
        const genderPart = s.gender === GENDER_MALE ? 'MALE' : (s.gender === GENDER_FEMALE ? 'FEMALE' : 'UNKNOWN');
        const key = `${genderPart} - ${s.region?.toUpperCase()}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(s);
      });
      return groups;
    }

    baseList.forEach(s => {
      let key = 'International';
      if (groupBy === 'gender') {
        key = translateGender(s.gender);
      } else {
        key = s.region || 'International';
      }
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });
    return groups;
  }, [streamers, searchQuery, groupBy, uiLanguage]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStreamerUrl.trim()) {
      onAddStreamer(newStreamerUrl);
      setNewStreamerUrl('');
      setIsAdding(false);
    }
  };

  const startEditing = (e: React.MouseEvent, streamer: Streamer) => {
    e.stopPropagation();
    setEditingStreamer(streamer);
    setEditForm({ ...streamer });
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStreamer) {
      onEditStreamer(editingStreamer.id, editForm);
      setEditingStreamer(null);
    }
  };

  const handleSyncClick = async (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (syncingIds.has(id)) return;
      setSyncingIds(prev => new Set(prev).add(id));
      try { await onSyncStreamer(id); } finally {
          setSyncingIds(prev => { const next = new Set(prev); next.delete(id); return next; });
      }
  };

  return (
    <div style={{ width: `${width}px` }} className="flex flex-col h-full bg-kick-dark border-r border-white/5 relative z-20 shadow-2xl shrink-0">
      <div className="p-6 bg-kick-dark z-50 border-b border-white/5">
        <div className="flex items-start justify-between mb-6">
          <div className="flex flex-col min-w-0">
            <h2 className="text-[10px] font-black text-[#4A5568] tracking-[0.2em] uppercase mb-1 truncate">{t.core}</h2>
            <p className="text-[20px] font-black text-white uppercase tracking-tight leading-none truncate">{streamers.length} {t.targets}</p>
          </div>
          <div className="flex gap-2 shrink-0 items-center">
             <button onClick={onOpenBulkModal} title={t.bulkMission} disabled={isBulkGenerating} className="p-1 text-[#4A5568] hover:text-kick-green transition-all"><PlayCircle size={20} /></button>
             <button onClick={onExportAll} title={t.exportSegment} disabled={completedStreamerIds.size === 0} className="p-1 text-[#4A5568] hover:text-kick-green transition-all disabled:opacity-20"><Archive size={20} /></button>
             <button onClick={onAutoDetectAll} title={t.autoSync} className="p-1 text-[#4A5568] hover:text-white transition-all">{isDetectingAll ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} />}</button>
             <button onClick={onLogout} title={t.logout} className="p-1 text-[#4A5568] hover:text-red-500 transition-all border-l border-white/5 pl-2 ml-1"><LogOut size={18} /></button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 w-4 h-4 group-focus-within:text-kick-green transition-colors" />
            <input type="text" placeholder={t.search} className="w-full bg-black/50 border border-white/5 rounded-2xl h-14 pl-12 pr-4 text-[13px] text-white focus:outline-none focus:border-kick-green/30 transition-all shadow-inner" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          
          <div className="grid grid-cols-1 gap-3 mt-1">
             <button 
               onClick={() => setIsAdding(!isAdding)} 
               className={`w-full py-3.5 rounded-xl text-[11px] font-black uppercase tracking-[0.25em] transition-all duration-300 border ${isAdding ? 'bg-white/5 border-white/10 text-white shadow-xl' : 'bg-kick-green border-kick-green text-black shadow-kick-neon-strong scale-[1.01]'}`}
             >
               {isAdding ? t.close : t.add}
             </button>

             {/* "One Click For All" Button */}
             {!isAdding && streamers.length > 0 && (
               <button 
                 onClick={onGenerateAll}
                 disabled={isBulkGenerating}
                 className="w-full py-3.5 rounded-xl text-[11px] font-black uppercase tracking-[0.25em] transition-all duration-300 bg-black/40 border border-kick-green/40 text-kick-green shadow-xl hover:bg-kick-green/10 hover:border-kick-green flex items-center justify-center gap-2 group/oneclick disabled:opacity-20 active:scale-95"
               >
                 <Zap size={14} className="group-hover/oneclick:animate-pulse" />
                 {t.oneClickAll}
               </button>
             )}
          </div>
        </div>

        {isAdding && (
          <form onSubmit={handleAddSubmit} className="mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex flex-col gap-2">
              <input 
                type="text" 
                placeholder="kick.com/username" 
                className="w-full bg-black/40 border border-white/10 rounded-xl h-12 px-4 text-[13px] text-white focus:outline-none focus:border-kick-green/40 transition-all shadow-inner" 
                value={newStreamerUrl} 
                onChange={(e) => setNewStreamerUrl(e.target.value)} 
                autoFocus
              />
              <button 
                type="submit" 
                disabled={!newStreamerUrl.trim()} 
                className="w-full bg-kick-green text-black font-black text-[11px] h-12 rounded-xl uppercase tracking-widest shadow-kick-neon-strong disabled:opacity-20 transition-all active:scale-95"
              >
                {t.execute}
              </button>
            </div>
          </form>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pt-4">
        {Object.keys(groupedStreamers).length === 0 ? (
          <div className="p-12 text-center text-gray-800 flex flex-col items-center gap-4 opacity-30"><User className="w-10 h-10" /><p className="text-[12px] font-black uppercase tracking-widest">{t.noTargets}</p></div>
        ) : (
          <div className="pb-12">
            {Object.entries(groupedStreamers).map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-6">
                <div className="px-4 py-2.5 flex items-center justify-between sticky top-0 bg-kick-dark/95 backdrop-blur-sm z-40 border-b border-white/5 mb-3 rounded-lg">
                  <span className="text-[11px] font-black text-[#4A5568] uppercase tracking-[0.2em] truncate mr-2">{groupName}</span>
                  <span className="text-[10px] font-black text-kick-green/80 bg-kick-green/10 px-2.5 py-0.5 rounded-full border border-kick-green/10 shrink-0">{(groupItems as Streamer[]).length}</span>
                </div>
                <div className="space-y-2.5">
                  {(groupItems as Streamer[]).map((streamer) => (
                    <div key={streamer.id} className={`group w-full flex items-center transition-all duration-300 rounded-2xl relative border overflow-hidden ${selectedStreamerId === streamer.id ? 'bg-white/[0.04] border-white/10 shadow-kick-neon scale-[1.01] z-10' : 'hover:bg-white/[0.02] border-transparent hover:border-white/5'} ${completedStreamerIds.has(streamer.id) && selectedStreamerId !== streamer.id ? 'bg-kick-green/[0.01]' : ''}`}>
                          <div className={`absolute left-0 top-2 bottom-2 w-[4px] rounded-r-full transition-all duration-300 ${selectedStreamerId === streamer.id ? 'bg-kick-green shadow-kick-neon-strong' : 'bg-transparent group-hover:bg-kick-green/20'}`}></div>
                          <button type="button" onClick={() => onSelect(streamer)} className={`flex-1 flex items-center px-5 py-4 text-left min-w-0 outline-none transition-all ${selectedStreamerId === streamer.id ? 'pl-7' : ''}`}>
                              <div className={`w-12 h-12 rounded-full bg-black/50 flex items-center justify-center mr-4 shrink-0 overflow-hidden border-2 transition-all duration-300 ${selectedStreamerId === streamer.id ? 'border-kick-green shadow-kick-neon' : 'border-white/10'}`}>
                                  {streamer.avatar && streamer.avatar !== 'https://kick.com/favicon.ico' ? <img src={streamer.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-black"><img src="https://kick.com/favicon.ico" className="w-8 h-8 object-contain" /></div>}
                              </div>
                              <div className="overflow-hidden flex-1">
                                  <div className="flex items-center gap-2">
                                      <p className={`text-[15px] font-black truncate leading-tight uppercase tracking-tight ${selectedStreamerId === streamer.id ? 'text-white' : 'text-gray-200 group-hover:text-white'}`}>{streamer.username}</p>
                                      {streamer.verified && <BadgeCheck size={14} className="text-black fill-kick-green shrink-0 shadow-kick-neon" />}
                                      {completedStreamerIds.has(streamer.id) && <MessageSquare size={12} className="text-kick-green/50 shrink-0" />}
                                  </div>
                                  <div className="flex items-center gap-3 mt-2">
                                     <div className="text-[10px] text-[#4A5568] truncate font-black uppercase tracking-widest max-w-[80px]">{streamer.category || 'JUST CH...'}</div>
                                     <div className="text-[9px] text-[#2D3748] font-black px-2.5 py-1 bg-white/[0.03] rounded-lg border border-white/5 uppercase tracking-[0.15em] shadow-inner truncate">{streamer.region || 'INTERNATIONAL'}</div>
                                  </div>
                              </div>
                          </button>
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all duration-200 mr-3 gap-1">
                               <button onClick={(e) => handleSyncClick(e, streamer.id)} className="p-2 text-[#4A5568] hover:text-kick-green hover:bg-kick-green/10 rounded-xl transition-all"><RefreshCw size={16} className={syncingIds.has(streamer.id) ? "animate-spin" : ""} /></button>
                               <button onClick={(e) => startEditing(e, streamer)} className="p-2 text-[#4A5568] hover:text-white hover:bg-white/10 rounded-xl transition-all"><Settings size={16} /></button>
                          </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingStreamer && (
          <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-6 backdrop-blur-md">
              <div className="bg-[#15181C] border border-white/5 rounded-[2.5rem] p-10 w-full max-w-[560px] shadow-2xl relative">
                  <div className="flex justify-between items-center mb-12">
                      <div className="flex items-center gap-4">
                        <Edit2 size={28} className="text-kick-green drop-shadow-kick-neon" />
                        <h3 className="text-3xl font-black text-white tracking-tighter uppercase">{t.properties}</h3>
                      </div>
                      <button onClick={() => setEditingStreamer(null)} className="text-gray-400 hover:text-white transition-all bg-white/[0.04] p-3 rounded-xl shadow-xl hover:bg-white/10"><X size={24} /></button>
                  </div>
                  <form onSubmit={saveEdit} className="space-y-10">
                      <div className="space-y-8">
                          <div className="grid grid-cols-2 gap-8">
                              <div className="space-y-3">
                                  <label className="block text-[10px] font-black text-[#4A5568] uppercase tracking-[0.2em] ml-1">{t.region}</label>
                                  <div className="relative">
                                    <select className="w-full bg-[#0E1012] border border-white/5 rounded-[1.25rem] h-14 px-6 text-sm text-white focus:border-kick-green/50 outline-none transition-all appearance-none cursor-pointer shadow-inner" value={editForm.region} onChange={e => setEditForm({...editForm, region: e.target.value})}>
                                        <option value="International">International</option>
                                        <option value="United States">United States</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Morocco">Morocco</option>
                                        <option value="Algeria">Algeria</option>
                                        <option value="Tunisia">Tunisia</option>
                                        <option value="France">France</option>
                                        <option value="Spain">Spain</option>
                                    </select>
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600"><Globe size={18} /></div>
                                  </div>
                              </div>
                              <div className="space-y-3">
                                  <label className="block text-[10px] font-black text-[#4A5568] uppercase tracking-[0.2em] ml-1">{t.dialect}</label>
                                  <select className="w-full bg-[#0E1012] border border-white/5 rounded-[1.25rem] h-14 px-6 text-sm text-white focus:border-kick-green/50 outline-none appearance-none cursor-pointer shadow-inner" value={editForm.language} onChange={e => setEditForm({...editForm, language: e.target.value})}>
                                      <option value="International">International</option>
                                      <option value="English">English</option>
                                      <option value="Moroccan Darija">Moroccan Darija</option>
                                      <option value="Algerian">Algerian</option>
                                      <option value="Tunisian">Tunisian</option>
                                      <option value="French">French</option>
                                      <option value="Spain">Spain</option>
                                      <option value="Arabic (Standard)">Arabic (Standard)</option>
                                  </select>
                              </div>
                          </div>
                          <div className="grid grid-cols-2 gap-8">
                              <div className="space-y-3">
                                  <label className="block text-[10px] font-black text-[#4A5568] uppercase tracking-[0.2em] ml-1">{t.identity}</label>
                                  <select className="w-full bg-[#0E1012] border border-white/5 rounded-[1.25rem] h-14 px-6 text-sm text-white focus:border-kick-green/50 outline-none appearance-none cursor-pointer shadow-inner" value={editForm.gender} onChange={e => setEditForm({...editForm, gender: e.target.value as any})}>
                                      <option value={GENDER_UNKNOWN}>{t.unknown}</option>
                                      <option value={GENDER_MALE}>{t.male}</option>
                                      <option value={GENDER_FEMALE}>{t.female}</option>
                                  </select>
                              </div>
                              <div className="space-y-3">
                                  <label className="block text-[10px] font-black text-[#4A5568] uppercase tracking-[0.2em] ml-1">{t.niche}</label>
                                  <select className="w-full bg-[#0E1012] border border-white/5 rounded-[1.25rem] h-14 px-6 text-sm text-white focus:border-kick-green/50 outline-none appearance-none cursor-pointer shadow-inner" value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})}>
                                      <option value="Just Chatting">Just Chatting</option>
                                      <option value="General Chat">General Chat</option>
                                      <option value="IRL">IRL</option>
                                      <option value="Gaming">Gaming</option>
                                  </select>
                              </div>
                          </div>
                          <div className="space-y-3">
                              <label className="block text-[10px] font-black text-[#4A5568] uppercase tracking-[0.2em] ml-1">{t.endpoint}</label>
                              <input type="text" className="w-full bg-[#0E1012] border border-white/5 rounded-[1.25rem] h-16 px-6 text-sm text-white focus:border-kick-green/50 outline-none transition-all shadow-inner font-bold" value={editForm.url || ''} onChange={e => setEditForm({...editForm, url: e.target.value})} />
                          </div>
                      </div>
                      <div className="flex justify-between items-center pt-10 border-t border-white/5">
                          <button type="button" onClick={() => { if (editingStreamer) { onDeleteStreamer(editingStreamer.id); setEditingStreamer(null); } }} className="h-14 px-8 bg-[#1A0D0D] border border-[#3A1C1C] text-[#E53E3E] font-black text-[11px] rounded-[1.25rem] hover:bg-red-500 hover:text-white transition-all uppercase tracking-[0.15em] active:scale-95">{t.purge}</button>
                          <div className="flex items-center gap-10">
                            <button type="button" onClick={() => setEditingStreamer(null)} className="text-[#4A5568] hover:text-white font-black text-[12px] transition-all uppercase tracking-[0.2em]">{t.abort}</button>
                            <button type="submit" className="h-16 px-12 bg-kick-green hover:bg-[#4be515] text-black font-black text-[13px] rounded-[2rem] transition-all shadow-kick-neon-strong uppercase tracking-[0.15em] active:scale-95">{t.apply}</button>
                          </div>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default StreamerSidebar;
