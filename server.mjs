import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {receipt} from './public/engine.mjs';
import {samplePlans} from './public/fixture.mjs';

const reference = JSON.stringify(receipt(samplePlans, [4,3,2]), null, 2);

const pages = new Map([['/', ['index.html','text/html']], ['/app.mjs',['app.mjs','text/javascript']], ['/engine.mjs',['engine.mjs','text/javascript']], ['/fixture.mjs',['fixture.mjs','text/javascript']], ['/style.css',['style.css','text/css']]]);
const server = createServer(async (req,res) => {
  const path = req.url.split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  if (path === '/api/reference-receipt') {
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
    return res.end(req.method === 'HEAD' ? undefined : reference);
  }
  if (!pages.has(path)) return res.writeHead(404).end('Not found');
  const [file,type] = pages.get(path);
  try {
    const data = await readFile(new URL('./public/' + file,import.meta.url));
    res.writeHead(200, {'Content-Type': type + '; charset=utf-8', 'X-Content-Type-Options':'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(500).end('Could not open the local demo'); }
});
server.listen(Number(process.env.PORT || 4175), process.env.HOST || '127.0.0.1', () => console.log('Draft Receipt at http://' + server.address().address + ':' + server.address().port));
