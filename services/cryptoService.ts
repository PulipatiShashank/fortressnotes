
import { EncryptedData } from '../types';

/**
 * Robust Zero-Knowledge Cryptography Service
 * Uses Web Crypto API for PBKDF2 key derivation and AES-256-GCM encryption.
 */

// 10k iterations is a balance for performance in web previews while maintaining high security.
const ITERATIONS = 10000; 
const KEY_LEN = 256;

export const cryptoService = {
  isSupported(): boolean {
    return !!(window.crypto && window.crypto.subtle);
  },

  // Convert ArrayBuffer to Base64
  bufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  },

  // Convert Base64 to ArrayBuffer
  base64ToBuffer(base64: string): ArrayBuffer {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  },

  // Derive a CryptoKey from a master password using PBKDF2
  async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    if (!this.isSupported()) {
      throw new Error("Web Cryptography API is not supported in this environment. This often happens in non-secure (HTTP) contexts.");
    }

    const encoder = new TextEncoder();
    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: ITERATIONS,
        hash: 'SHA-256',
      },
      baseKey,
      { name: 'AES-GCM', length: KEY_LEN },
      false,
      ['encrypt', 'decrypt']
    );
  },

  async encrypt(text: string, key: CryptoKey, salt: string): Promise<EncryptedData> {
    const encoder = new TextEncoder();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(text)
    );

    return {
      ciphertext: this.bufferToBase64(encryptedBuffer),
      iv: this.bufferToBase64(iv.buffer),
      salt,
    };
  },

  async decrypt(encryptedData: EncryptedData, key: CryptoKey): Promise<string> {
    const decoder = new TextDecoder();
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { 
        name: 'AES-GCM', 
        iv: this.base64ToBuffer(encryptedData.iv) 
      },
      key,
      this.base64ToBuffer(encryptedData.ciphertext)
    );

    return decoder.decode(decryptedBuffer);
  },

  generateSalt(): Uint8Array {
    return window.crypto.getRandomValues(new Uint8Array(16));
  }
};
