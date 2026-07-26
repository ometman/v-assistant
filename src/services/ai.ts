import { GoogleGenAI } from '@google/genai';

let firestoreDb: any;
export function initAI(db: any) {
  firestoreDb = db;
}

// Minimal placeholder service for custom educational AI queries if needed.
// Main tutor logic resides in the Express server.ts endpoint.
