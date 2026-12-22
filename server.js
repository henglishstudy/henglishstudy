'use strict';

const path = require('node:path');
const express = require('express');
const classroomHandler = require('./api/classroom.js');
const ttsHandler = require('./api/tts.js');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

app.all('/api/classroom', (req, res) => classroomHandler(req, res));
app.all('/api/tts', (req, res) => ttsHandler(req, res));

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.get('/data.json', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.type('application/json');
  res.sendFile(path.join(ROOT_DIR, 'data.json'));
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`HENGLISH STUDY server listening on http://${HOST}:${PORT}`);
});
