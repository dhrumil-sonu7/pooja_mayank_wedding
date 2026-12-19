import fs from 'node:fs';
import path from 'node:path';

const MAX_BODY_BYTES = 55 * 1024 * 1024; // 55 MB

function getMimeExtension(mimeType = '', type = 'audio') {
  const clean = mimeType.split(';')[0].trim().toLowerCase();
  if (clean === 'video/mp4') return 'mp4';
  if (clean === 'audio/mp4' || clean === 'audio/x-m4a') return 'm4a';
  if (clean === 'video/quicktime') return 'mov';
  if (clean === 'audio/mpeg' || clean === 'audio/mp3') return 'mp3';
  if (clean === 'audio/ogg' || clean === 'video/ogg') return 'ogg';
  if (clean === 'audio/wav' || clean === 'audio/x-wav') return 'wav';
  if (clean === 'audio/aac') return 'aac';
  if (clean === 'video/webm' || clean === 'audio/webm') return 'webm';
  return type === 'video' ? 'mp4' : 'mp3';
}

function getMimeFromFilename(filename = '') {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.mp4':
      return 'video/mp4';
    case '.m4a':
      return 'audio/mp4';
    case '.mov':
      return 'video/quicktime';
    case '.mp3':
      return 'audio/mpeg';
    case '.ogg':
      return 'audio/ogg';
    case '.wav':
      return 'audio/wav';
    case '.aac':
      return 'audio/aac';
    case '.txt':
      return 'text/plain; charset=utf-8';
    default:
      return 'video/webm';
  }
}

function sanitizeSegment(str = 'guest') {
  return String(str).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'guest';
}

function getSubfolderName(type) {
  if (type === 'audio') return 'Audio';
  if (type === 'video') return 'Video';
  return 'Text';
}

function ensureStorage(rootDir) {
  const dataDir = path.join(rootDir, 'collected-blessings');
  const audioDir = path.join(dataDir, 'Audio');
  const videoDir = path.join(dataDir, 'Video');
  const textDir = path.join(dataDir, 'Text');
  const jsonFile = path.join(dataDir, 'blessings.json');
  fs.mkdirSync(audioDir, { recursive: true });
  fs.mkdirSync(videoDir, { recursive: true });
  fs.mkdirSync(textDir, { recursive: true });
  if (!fs.existsSync(jsonFile)) {
    fs.writeFileSync(jsonFile, '[]', 'utf8');
  }
  return { dataDir, audioDir, videoDir, textDir, jsonFile };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(text || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data, null, 2);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(body);
}

export function createBlessingsMiddleware(rootDir = process.cwd()) {
  return async function blessingsMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = reqUrl.pathname;

    if (!pathname.startsWith('/api/blessings')) {
      return next();
    }

    const { dataDir, jsonFile } = ensureStorage(rootDir);

    // Serve saved files from Audio / Video / Text subfolders with byte-range support
    if (req.method === 'GET' && pathname.startsWith('/api/blessings/media/')) {
      const rel = pathname.replace('/api/blessings/media/', '');
      const parts = rel.split('/').filter(Boolean);
      let fullPath = '';
      if (parts.length === 2 && ['Audio', 'Video', 'Text'].includes(parts[0])) {
        const safeName = path.basename(parts[1]).replace(/[^a-zA-Z0-9._-]/g, '');
        fullPath = path.join(dataDir, parts[0], safeName);
      } else if (parts.length === 1) {
        const safeName = path.basename(parts[0]).replace(/[^a-zA-Z0-9._-]/g, '');
        fullPath = path.join(dataDir, 'media', safeName);
      }

      if (!fullPath || !fs.existsSync(fullPath)) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      const stat = fs.statSync(fullPath);
      const mime = getMimeFromFilename(fullPath);
      const range = req.headers.range;

      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', mime);

      if (range) {
        const rangeParts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(rangeParts[0], 10);
        const end = rangeParts[1] ? parseInt(rangeParts[1], 10) : stat.size - 1;
        if (Number.isNaN(start) || start >= stat.size) {
          res.statusCode = 416;
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Content-Length', end - start + 1);
        fs.createReadStream(fullPath, { start, end }).pipe(res);
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Length', stat.size);
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    // List all collected blessings
    if (req.method === 'GET' && pathname === '/api/blessings') {
      try {
        const list = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
        return sendJson(res, 200, { ok: true, blessings: list });
      } catch {
        return sendJson(res, 200, { ok: true, blessings: [] });
      }
    }

    // Save a new typed (.txt), audio, or video blessing into its subfolder
    if (req.method === 'POST' && pathname === '/api/blessings') {
      try {
        const payload = await readJsonBody(req);
        const type = ['text', 'audio', 'video'].includes(payload.type) ? payload.type : 'text';
        const subfolder = getSubfolderName(type);
        const targetDir = path.join(dataDir, subfolder);
        const guestCode = sanitizeSegment(payload.guestCode);
        const guestName = String(payload.guestName || guestCode).trim().slice(0, 120);
        const message = String(payload.message || '').trim().slice(0, 2000);
        const durationSec = Number.isFinite(Number(payload.durationSec))
          ? Math.round(Number(payload.durationSec))
          : null;
        const stamp = Date.now();

        let mediaUrl = null;
        let mediaFile = null;

        if (type === 'text') {
          if (!message) {
            return sendJson(res, 400, { ok: false, error: 'Please write a blessing message.' });
          }
          mediaFile = `${guestCode}-${stamp}.txt`;
          const txtBody = [
            'Shubh Vivah — Pooja & Mayank',
            '====================================',
            `From: ${guestName} (Code: ${guestCode})`,
            `Received: ${new Date().toISOString()}`,
            '====================================',
            '',
            message,
            '',
          ].join('\n');
          fs.writeFileSync(path.join(targetDir, mediaFile), txtBody, 'utf8');
          mediaUrl = `/api/blessings/media/${subfolder}/${mediaFile}`;
        } else if (typeof payload.mediaDataUrl === 'string') {
          const marker = ';base64,';
          const b64Idx = payload.mediaDataUrl.indexOf(marker);
          const base64Part = b64Idx !== -1 ? payload.mediaDataUrl.slice(b64Idx + marker.length) : '';
          const headerMime =
            b64Idx !== -1 && payload.mediaDataUrl.startsWith('data:')
              ? payload.mediaDataUrl.slice(5, b64Idx)
              : '';
          if (!base64Part) {
            return sendJson(res, 400, { ok: false, error: 'Invalid media encoding' });
          }
          const mimeType = payload.mimeType || headerMime;
          const ext = getMimeExtension(mimeType, type);
          mediaFile = `${guestCode}-${type}-${stamp}.${ext}`;
          const buf = Buffer.from(base64Part, 'base64');
          fs.writeFileSync(path.join(targetDir, mediaFile), buf);
          mediaUrl = `/api/blessings/media/${subfolder}/${mediaFile}`;
        }

        const entry = {
          id: `${guestCode}-${stamp}`,
          guestCode,
          guestName,
          type,
          folder: subfolder,
          message,
          mediaFile,
          mediaUrl,
          durationSec,
          createdAt: new Date().toISOString(),
        };

        const existing = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
        existing.unshift(entry);
        fs.writeFileSync(jsonFile, JSON.stringify(existing, null, 2), 'utf8');

        return sendJson(res, 201, { ok: true, entry });
      } catch (err) {
        return sendJson(res, 500, { ok: false, error: err?.message || 'Failed to save blessing' });
      }
    }

    res.statusCode = 405;
    res.end('Method not allowed');
  };
}
