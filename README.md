## Features

- **Dynamic Game Management**: Add, update, and delete games through REST API or web UI
- **Proxy Multiple Games**: Route traffic to different game servers based on path
- **Easy Configuration**: Simple JSON-based configuration file
- **Web Interface**: Beautiful UI to manage your games
- **CORS Enabled**: Cross-origin requests supported
- **Hot Reload**: Add games without restarting the server

## Installation

```bash
npm install
```

## Usage

Start the server:

```bash
npm start
```

For development with auto-restart:

```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in `PORT` environment variable).

## Web Interface

Open your browser and navigate to:
```
http://localhost:3000
```

You'll see the Game Proxy Manager interface where you can:
- View all configured games
- Add new games with proxy paths
- Delete existing games
- Visit proxied games directly

## API Endpoints

### Get All Games
```
GET /api/games
```

### Add New Game
```
POST /api/games
Content-Type: application/json

{
  "name": "My Game",
  "targetUrl": "https://game-server.com",
  "path": "/mygame",
  "enabled": true
}
```

### Update Game
```
PUT /api/games/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "enabled": false
}
```

### Delete Game
```
DELETE /api/games/:id
```

## How It Works

1. **Add a Game**: Specify a name, target URL, and proxy path
2. **Proxy Setup**: The server creates a proxy middleware for that path
3. **Access Game**: Visit `http://localhost:3000/your-game-path`
4. **Traffic Routing**: Requests are forwarded to the target game server

## Example Configuration

```json
[
  {
    "id": "game_1234567890",
    "name": "Chess Game",
    "targetUrl": "https://chess-server.com",
    "path": "/chess",
    "enabled": true
  },
  {
    "id": "game_0987654321",
    "name": "Tic Tac Toe",
    "targetUrl": "https://tictactoe-server.com",
    "path": "/tictactoe",
    "enabled": true
  }
]
```

## Configuration File

Games are stored in `games-config.json` in the project root. This file is automatically created on first run.

## Environment Variables

- `PORT`: Server port (default: 3000)

## Notes

- All proxy paths must start with `/`
- Target URLs should include the protocol (http:// or https://)
- Game configurations persist across server restarts
- CORS is enabled for all origins by default
