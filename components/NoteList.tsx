
import React, { useState } from 'react';
import { Note } from '../types';

interface NoteListProps {
  notes: Note[];
  activeId?: string;
  onSelect: (note: Note) => void;
}

const NoteList: React.FC<NoteListProps> = ({ notes, activeId, onSelect }) => {
  const [search, setSearch] = useState('');

  const filteredNotes = notes
    .filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </span>
          <input
            type="text"
            placeholder="Search vault..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 p-2 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xs text-slate-600 font-medium">No secret notes found</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <button
              key={note.id}
              onClick={() => onSelect(note)}
              className={`w-full text-left p-3 rounded-xl transition-all group ${
                activeId === note.id 
                  ? 'bg-indigo-600/10 border border-indigo-600/20 shadow-lg' 
                  : 'hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className={`text-sm font-semibold truncate flex-1 ${activeId === note.id ? 'text-indigo-300' : 'text-slate-200'}`}>
                  {note.title || 'Untitled Note'}
                </h3>
                <span className="text-[10px] text-slate-500 ml-2 whitespace-nowrap">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {note.content || 'No content...'}
              </p>
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {note.tags.map(tag => (
                    <span key={tag} className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] text-slate-400">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default NoteList;
