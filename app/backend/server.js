const express = require('express');
const os = require('os');
const cors = require('cors');

const app = express();
app.use(cors());

// Le port sera injecté via Kubernetes plus tard (ConfigMap), 3000 par défaut en local
const PORT = process.env.PORT || 3000;

// Endpoint métier
app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello depuis le backend !',
    hostname: os.hostname(),
    timestamp: new Date().toISOString()
  });
});

// Endpoint métier secondaire
app.get('/api/items', (req, res) => {
  res.json({
    items: ['item-1', 'item-2', 'item-3']
  });
});

// Endpoint de health check (utilisé par les probes Kubernetes)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend démarré sur le port ${PORT}`);
});