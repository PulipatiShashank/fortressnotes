
export interface EncryptedData {
  ciphertext: string; // Base64
  iv: string;        // Base64
  salt: string;      // Base64
}

export interface Note {
  id: string;
  title: string;     // Not encrypted (for fast listing) or encrypted (harder)
  content: string;   // Decrypted content (only in memory)
  encryptedContent: EncryptedData;
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

export interface UserSession {
  userId: string;
  isLoggedIn: boolean;
  masterKey: CryptoKey | null; // The derived key (only in memory)
  username: string;
}

export enum AuthState {
  LOCKED = 'LOCKED',
  UNLOCKED = 'UNLOCKED',
}
