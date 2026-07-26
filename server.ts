import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import { initAI } from './src/services/ai.ts';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const adminApp = initializeApp({ projectId: firebaseConfig.projectId });
const firestoreDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

initAI(firestoreDb);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // AI Tutor / Coach Endpoint
  app.post('/api/tutor', async (req, res) => {
    try {
      const { message, history, context } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const systemInstruction = `You are a helpful AI Tutor and Career Coach for an administrative assistant curriculum platform. 
Provide context-aware help on the current course module content. Keep your answers concise, encouraging, and highly relevant.
Current Context: ${context || 'General Learning Dashboard'}`;

      let formattedHistory: any[] = [];
      if (Array.isArray(history)) {
        formattedHistory = history.map((msg: any) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));
      }
      formattedHistory.push({ role: 'user', parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedHistory,
        config: { systemInstruction },
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error('AI Tutor Error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate response' });
    }
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date() });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production-ready static files from dist/');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Admin Academy full-stack backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server boot error:', err);
});
