// Runs the display on this computer only: node local.js, then open http://localhost:4321
const http = require('http'), fs = require('fs'), path = require('path');
const handlers = { '/api/sky': require('./api/sky.js'), '/api/route': require('./api/route.js') };
const port = Number(process.env.PORT) || 4321;
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };
  const handler = handlers[url.pathname];
  if (handler) {
    let text = '';
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 1000) return res.status(413).json({ error: 'Request too large' });
    }
    try { req.body = text ? JSON.parse(text) : {}; } catch (e) { return res.status(400).json({ error: 'Bad request' }); }
    return handler(req, res);
  }
  const type = { '/vendor/maplibre-gl.js': 'text/javascript', '/vendor/maplibre-gl.css': 'text/css' }[url.pathname];
  if (type) {
    res.setHeader('Content-Type', type);
    return res.end(fs.readFileSync(path.join(__dirname, url.pathname)));
  }
  if (url.pathname !== '/') return res.status(404).end();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));
