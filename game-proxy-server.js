const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// File to store game configurations
const GAMES_CONFIG_FILE = path.join(__dirname, 'games-config.json');

// Initialize games configuration
let gamesConfig = [];
if (fs.existsSync(GAMES_CONFIG_FILE)) {
  gamesConfig = JSON.parse(fs.readFileSync(GAMES_CONFIG_FILE, 'utf8'));
} else {
  // Default games
  gamesConfig = [
    {
      id: 'game1',
      name: 'Example Game 1',
      targetUrl: 'https://example-game1.com',
      path: '/game1',
      enabled: true
    }
  ];
  saveGamesConfig();
}

function saveGamesConfig() {
  fs.writeFileSync(GAMES_CONFIG_FILE, JSON.stringify(gamesConfig, null, 2));
}

// API Routes

// Get all games
app.get('/api/games', (req, res) => {
  res.json(gamesConfig);
});

// Add a new game
app.post('/api/games', (req, res) => {
  const { name, targetUrl, path: gamePath, enabled = true } = req.body;

  if (!name || !targetUrl || !gamePath) {
    return res.status(400).json({ error: 'Missing required fields: name, targetUrl, path' });
  }

  // Check if path already exists
  if (gamesConfig.some(game => game.path === gamePath)) {
    return res.status(400).json({ error: 'Game path already exists' });
  }

  const newGame = {
    id: `game_${Date.now()}`,
    name,
    targetUrl,
    path: gamePath,
    enabled
  };

  gamesConfig.push(newGame);
  saveGamesConfig();
  setupGameProxy(newGame);

  res.status(201).json({ message: 'Game added successfully', game: newGame });
});

// Update a game
app.put('/api/games/:id', (req, res) => {
  const { id } = req.params;
  const { name, targetUrl, path: gamePath, enabled } = req.body;

  const gameIndex = gamesConfig.findIndex(game => game.id === id);
  if (gameIndex === -1) {
    return res.status(404).json({ error: 'Game not found' });
  }

  if (name) gamesConfig[gameIndex].name = name;
  if (targetUrl) gamesConfig[gameIndex].targetUrl = targetUrl;
  if (gamePath) gamesConfig[gameIndex].path = gamePath;
  if (enabled !== undefined) gamesConfig[gameIndex].enabled = enabled;

  saveGamesConfig();
  res.json({ message: 'Game updated successfully', game: gamesConfig[gameIndex] });
});

// Delete a game
app.delete('/api/games/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = gamesConfig.length;

  gamesConfig = gamesConfig.filter(game => game.id !== id);

  if (gamesConfig.length === initialLength) {
    return res.status(404).json({ error: 'Game not found' });
  }

  saveGamesConfig();
  res.json({ message: 'Game deleted successfully' });
});

// Setup proxy for a game
function setupGameProxy(game) {
  if (!game.enabled) return;

  app.use(game.path, createProxyMiddleware({
    target: game.targetUrl,
    changeOrigin: true,
    pathRewrite: {
      [`^${game.path}`]: ''
    },
    onProxyReq: (proxyReq, req, res) => {
      console.log(`[Proxy] ${req.method} ${game.path} -> ${game.targetUrl}${req.url}`);
    },
    onError: (err, req, res) => {
      console.error(`[Proxy Error] ${game.path}:`, err.message);
      res.status(500).json({ error: 'Proxy error', message: err.message });
    }
  }));
}

// Initialize proxies for all enabled games
gamesConfig.filter(game => game.enabled).forEach(setupGameProxy);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', gamesCount: gamesConfig.length });
});

// Start server
app.listen(PORT, () => {
  console.log(`Game Proxy Server running on http://localhost:${PORT}`);
  console.log(`Loaded ${gamesConfig.length} game(s)`);
  console.log('API Endpoints:');
  console.log('  GET    /api/games       - List all games');
  console.log('  POST   /api/games       - Add new game');
  console.log('  PUT    /api/games/:id   - Update game');
  console.log('  DELETE /api/games/:id   - Delete game');
});
