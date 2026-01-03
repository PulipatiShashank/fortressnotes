
# FortressNotes: Zero-Knowledge Secure Vault

FortressNotes is a privacy-first, client-side encrypted notes application. It ensures that your sensitive information never leaves your device in an unencrypted state. This app is completely independent and does not rely on any external APIs.

## 🔐 Security Architecture

1.  **Zero-Knowledge**: The storage layer never sees your master password or unencrypted content.
2.  **Key Derivation**: We use **PBKDF2** with **SHA-256** and **10,000 iterations** (optimized for browser performance) to derive a strong 256-bit encryption key from your master password.
3.  **Encryption**: All content is encrypted using **AES-256-GCM** (Galois/Counter Mode), providing both high-speed confidentiality and data integrity.
4.  **In-Memory Only**: Decrypted data exists only in the volatile memory of your browser session. It is purged as soon as you logout or close the tab.

## ✨ Features

-   **Independent & Offline**: No external API calls. Everything happens locally on your machine.
-   **Auto-Save**: Changes are automatically encrypted and saved to your browser's local storage every 30 seconds or whenever you switch notes.
-   **Secure Deletion**: Remove notes permanently from the local vault.
-   **Fast Search**: Instant local indexing for searching through your decrypted notes.

## 🚀 Local Setup

To run this application on your computer:

1.  **Open your terminal** in the project folder.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Start the development server**:
    ```bash
    npm start
    ```
4.  **Access the app**:
    Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note**: For encryption to work, the browser requires a **Secure Context**. This app will work on `localhost`, but if hosting elsewhere, you **must** use `https://`.

## 🛠 Tech Stack

-   **Frontend**: React 19 + TypeScript
-   **Bundler**: Vite
-   **Styling**: Tailwind CSS
-   **Crypto**: Web Crypto API (Native browser support)

---

**Warning**: Since this is a Zero-Knowledge application, if you forget your master password, **your data cannot be recovered**. There are no "backdoor" accounts or password reset emails.
