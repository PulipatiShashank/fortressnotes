
import React, { useState } from 'react';
import { Note, UserSession } from '../types';
import NoteEditor from './NoteEditor';
import NoteList from './NoteList';

interface DashboardProps {
  notes: Note[];
  onSaveNote: (note: Note) => Promise<void>;
  onDeleteNote: (id: string) => void;
  onLogout: () => void;
  user: UserSession;
}

const Dashboard: React.FC<DashboardProps> = ({ notes, onSaveNote, onDeleteNote, onLogout, user }) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateNew = () => {
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Untitled Note',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      encryptedContent: { ciphertext: '', iv: '', salt: '' }
    };
    setSelectedNote(newNote);
    setIsCreating(true);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center">
             <svg className="w-5 h-5 mr-2 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
             Vault
          </h2>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-white transition-colors"
            title="Logout and Lock Vault"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>

        <div className="p-4">
          <button 
            onClick={handleCreateNew}
            className="w-full flex items-center justify-center space-x-2 bg-indigo-600/10 border border-indigo-600/20 text-indigo-400 py-2.5 rounded-xl hover:bg-indigo-600/20 transition-all font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
            <span>New Secret Note</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <NoteList 
            notes={notes} 
            activeId={selectedNote?.id} 
            onSelect={(n) => { setSelectedNote(n); setIsCreating(false); }} 
          />
        </div>

        <div className="p-4 bg-slate-900/50 border-t border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
              {user.username.charAt(0)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">{user.username}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Session Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 bg-slate-950 flex flex-col">
        {selectedNote ? (
          <NoteEditor 
            note={selectedNote} 
            onSave={async (updated) => {
              await onSaveNote(updated);
              if (isCreating) setIsCreating(false);
            }}
            onDelete={() => {
              onDeleteNote(selectedNote.id);
              setSelectedNote(null);
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mb-2">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </div>
            <p className="text-lg font-medium">Select a note to view or edit</p>
            <p className="text-sm opacity-50 max-w-xs text-center">Your notes are stored in a local encrypted vault. They never leave this browser in unencrypted form.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
