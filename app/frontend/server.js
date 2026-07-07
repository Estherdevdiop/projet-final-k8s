const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

app.use(express.static(path.join(__dirname, 'public')));

// Le SERVEUR frontend appelle le backend (pas le navigateur)
app.get('/api/backend-hello', async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/hello`);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Frontend démarré sur le port ${PORT}, backend cible : ${BACKEND_URL}`);
});