
import React, { useState, useEffect, useCallback } from 'react';
import { AuthState, Note, UserSession } from './types';
import { cryptoService } from './services/cryptoService';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';

const STORAGE_KEY = 'fortress_notes_v1';
const USER_KEY = 'fortress_user_meta';

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>(AuthState.LOCKED);
  const [session, setSession] = useState<UserSession | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);

  // Check if crypto is available on mount
  useEffect(() => {
    if (!cryptoService.isSupported()) {
      console.error("Encryption not supported. Check if you are in a secure context (HTTPS/localhost).");
    }
  }, []);

  // Load existing notes (ciphertext)
  const loadEncryptedNotes = useCallback(async (key: CryptoKey) => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setNotes([]);
      return;
    }

    try {
      const encryptedNotes: Note[] = JSON.parse(raw);
      // Decrypt each note into memory
      const decryptedNotes = await Promise.all(
        encryptedNotes.map(async (n) => {
          try {
            const content = await cryptoService.decrypt(n.encryptedContent, key);
            return { ...n, content };
          } catch (e) {
            console.error(`Failed to decrypt note ${n.id}`, e);
            return { ...n, content: '[DECRYPTION ERROR]' };
          }
        })
      );
      setNotes(decryptedNotes);
    } catch (e) {
      console.error("Corruption in local storage", e);
      setNotes([]);
    }
  }, []);

  const handleLogin = async (password: string) => {
    if (!cryptoService.isSupported()) {
      alert("Encryption is not supported in this browser context. Please use a secure connection (HTTPS) or a modern browser.");
      return;
    }

    setLoading(true);
    try {
      const userMeta = localStorage.getItem(USER_KEY);
      let saltStr: string;
      
      if (!userMeta) {
        // New user setup
        const salt = cryptoService.generateSalt();
        saltStr = cryptoService.bufferToBase64(salt.buffer);
        localStorage.setItem(USER_KEY, JSON.stringify({ salt: saltStr, username: 'User' }));
      } else {
        saltStr = JSON.parse(userMeta).salt;
      }

      const saltBuf = cryptoService.base64ToBuffer(saltStr);
      const masterKey = await cryptoService.deriveKey(password, new Uint8Array(saltBuf));
      
      setSession({
        userId: 'local-user',
        isLoggedIn: true,
        masterKey,
        username: userMeta ? JSON.parse(userMeta).username : 'User'
      });

      await loadEncryptedNotes(masterKey);
      setAuthState(AuthState.UNLOCKED);
    } catch (e: any) {
      console.error("Login failed:", e);
      alert(e.message || "Invalid password or cryptographic error.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setNotes([]);
    setAuthState(AuthState.LOCKED);
  };

  const saveNote = async (note: Note) => {
    if (!session?.masterKey) return;
    
    const userMeta = localStorage.getItem(USER_KEY);
    const salt = JSON.parse(userMeta!).salt;

    // Encrypt content before saving
    const encrypted = await cryptoService.encrypt(note.content, session.masterKey, salt);
    const newNote = { ...note, encryptedContent: encrypted, updatedAt: Date.now() };

    const updatedNotes = notes.some(n => n.id === note.id)
      ? notes.map(n => n.id === note.id ? { ...newNote, content: note.content } : n)
      : [...notes, { ...newNote, content: note.content }];

    setNotes(updatedNotes);

    // Persist only ciphertext
    const persistable = updatedNotes.map(({ content, ...rest }) => rest);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  };

  const deleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    const persistable = updated.map(({ content, ...rest }) => rest);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  };

  if (authState === AuthState.LOCKED) {
    return <AuthForm onLogin={handleLogin} loading={loading} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Dashboard 
        notes={notes} 
        onSaveNote={saveNote} 
        onDeleteNote={deleteNote}
        onLogout={handleLogout}
        user={session!}
      />
    </div>
  );
};

export default App;
