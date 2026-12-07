// Minimal static file server for previewing the site. Usage: node serve.js <dir> <port>
const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2]), port = +process.argv[3] || 5173;
const types = { '.html': 'text/html', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.js': 'text/javascript' };
http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(dir)) { res.statusCode = 403; return res.end(); }
  fs.readFile(p, (e, b) => { if (e) { res.statusCode = 404; return res.end('not found'); } res.setHeader('Content-Type', types[path.extname(p)] || 'application/octet-stream'); res.end(b); });
}).listen(port, '127.0.0.1', () => console.log('serving on ' + port));
