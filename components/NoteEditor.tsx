
import React, { useState, useEffect, useRef } from 'react';
import { Note } from '../types';

interface NoteEditorProps {
  note: Note;
  onSave: (note: Note) => Promise<void>;
  onDelete: () => void;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ note, onSave, onDelete }) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [tags, setTags] = useState<string[]>(note.tags);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSaved, setLastSaved] = useState<number | null>(null);

  // Refs to handle auto-save without closure staleness
  const stateRef = useRef({ title, content, tags, id: note.id });
  stateRef.current = { title, content, tags, id: note.id };

  const handleSave = async (isAuto = false) => {
    const current = stateRef.current;
    
    // Don't save if nothing changed
    if (isAuto && current.title === note.title && current.content === note.content && JSON.stringify(current.tags) === JSON.stringify(note.tags)) {
      return;
    }

    setAutoSaveStatus('saving');
    await onSave({
      ...note,
      title: current.title,
      content: current.content,
      tags: current.tags,
      updatedAt: Date.now()
    });
    setLastSaved(Date.now());
    setAutoSaveStatus('saved');
    setTimeout(() => setAutoSaveStatus('idle'), 3000);
  };

  // 1. Handle Auto-save Interval (30s)
  useEffect(() => {
    const interval = setInterval(() => {
      handleSave(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [note.id]);

  // 2. Handle Unmount (Navigating away within SPA)
  useEffect(() => {
    return () => {
      handleSave(true);
    };
  }, [note.id]);

  // 3. Handle Browser Exit (Closing tab)
  useEffect(() => {
    const handleBeforeUnload = () => {
      handleSave(true);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags);
    setAutoSaveStatus('idle');
    setLastSaved(note.updatedAt);
  }, [note.id]);

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Toolbar */}
      <div className="px-8 py-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2 text-xs font-mono">
            <div className={`w-2 h-2 rounded-full transition-colors duration-500 ${
              autoSaveStatus === 'saved' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 
              autoSaveStatus === 'saving' ? 'bg-amber-500 animate-pulse' : 
              'bg-slate-700'
            }`}></div>
            <span className="text-slate-400 uppercase tracking-widest font-bold">
              {autoSaveStatus === 'saved' ? 'ENCRYPTED' : autoSaveStatus === 'saving' ? 'SECURING...' : 'READY'}
            </span>
          </div>
          {lastSaved && (
            <span className="text-[10px] text-slate-600 font-medium">
              LAST SECURED: {new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => handleSave()}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 border border-indigo-500 text-white text-xs font-semibold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/10"
          >
            SAVE NOW
          </button>
          <button 
            onClick={onDelete}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Delete Note"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Editor Area */}
        <div className="flex-1 flex flex-col p-8 md:px-12 lg:px-32 xl:px-48 overflow-y-auto custom-scrollbar">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent border-none text-4xl font-bold text-white placeholder-slate-800 focus:outline-none focus:ring-0 mb-6"
          />
          
          <div className="flex flex-wrap gap-2 mb-8">
            {tags.map(tag => (
              <span key={tag} className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-indigo-400 group">
                <span>#{tag}</span>
                <button onClick={() => setTags(tags.filter(t => t !== tag))} className="opacity-0 group-hover:opacity-100 transition-opacity">
                   <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                </button>
              </span>
            ))}
            <input 
              placeholder="+ Add tag"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = e.currentTarget.value.trim().replace(/^#/, '');
                  if (val && !tags.includes(val)) setTags([...tags, val]);
                  e.currentTarget.value = '';
                }
              }}
              className="bg-transparent border-none text-xs text-slate-500 w-24 focus:outline-none"
            />
          </div>

          <textarea
            placeholder="Write your secret thoughts here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 w-full bg-transparent border-none text-slate-300 placeholder-slate-800 focus:outline-none focus:ring-0 resize-none text-lg leading-relaxed mono min-h-[500px]"
          />
        </div>
      </div>
    </div>
  );
};

export default NoteEditor;
