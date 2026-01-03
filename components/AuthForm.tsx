
import React, { useState } from 'react';

interface AuthFormProps {
  onLogin: (password: string) => void;
  loading: boolean;
}

const AuthForm: React.FC<AuthFormProps> = ({ onLogin, loading }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 4) {
      alert("Password must be at least 4 characters.");
      return;
    }
    onLogin(password);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 px-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700 shadow-2xl">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-indigo-500/10 mb-6 border border-indigo-500/20">
            <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">FortressNotes</h1>
          <p className="text-slate-400">Zero-Knowledge Secure Vault</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300 ml-1">Master Password</label>
            <input
              type="password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full px-4 py-3.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-600 text-white"
              placeholder="••••••••"
            />
            <p className="text-xs text-slate-500 leading-relaxed text-center italic">
              All data is encrypted client-side. We never store your password or unencrypted notes.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Unlocking Vault...
              </span>
            ) : "Unlock Secure Vault"}
          </button>
        </form>

        <div className="pt-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-xs text-slate-500">
            <span className="px-2 py-0.5 rounded-full bg-slate-700/50 border border-slate-600 uppercase tracking-wider font-bold">AES-256</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-700/50 border border-slate-600 uppercase tracking-wider font-bold">GCM</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-700/50 border border-slate-600 uppercase tracking-wider font-bold">PBKDF2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
