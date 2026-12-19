/**
 * Google Apps Script for Pooja & Mayank's Shubh Vivah — Blessings Collector
 *
 * Setup:
 * 1. Open your "Blessings" folder in Google Drive and copy the exact Folder ID from its URL:
 *    https://drive.google.com/drive/folders/<THIS_IS_THE_FOLDER_ID>
 * 2. Paste that exact ID into ROOT_BLESSINGS_FOLDER_ID below.
 * 3. Save (Ctrl+S), select "testAuthorize" in the toolbar, click Run, and approve permissions.
 * 4. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web app URL ending in /exec and share it (or put in src/data/blessingsConfig.js).
 */

const ROOT_BLESSINGS_FOLDER_ID = '1Td2JIGfrKOzbKYn4BbH62K7ORpeGxdsN';

function extractFolderId(idOrUrl) {
  const raw = String(idOrUrl || '').trim();
  const match = raw.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : raw.split('?')[0].trim();
}

function getOrCreateSubfolder(parentFolder, name) {
  const existing = parentFolder.getFoldersByName(name);
  if (existing.hasNext()) {
    return existing.next();
  }
  return parentFolder.createFolder(name);
}

function resolveRootFolder() {
  const folderId = extractFolderId(ROOT_BLESSINGS_FOLDER_ID);
  if (folderId && folderId !== 'PASTE_YOUR_BLESSINGS_FOLDER_ID_HERE') {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (e) {
      // Fallback to a "Blessings" folder in My Drive if the ID wasn't accessible
    }
  }
  const existing = DriveApp.getFoldersByName('Blessings');
  if (existing.hasNext()) {
    return existing.next();
  }
  return DriveApp.createFolder('Blessings');
}

/**
 * Select "testAuthorize" in the Apps Script toolbar and click Run
 * to authorize Google Drive access and verify the target folder.
 */
function testAuthorize() {
  const folder = resolveRootFolder();
  getOrCreateSubfolder(folder, 'Audio');
  getOrCreateSubfolder(folder, 'Video');
  getOrCreateSubfolder(folder, 'Text');
  Logger.log('Ready! Folder: ' + folder.getName() + ' | URL: ' + folder.getUrl());
}

function sanitizeFilenamePart(str) {
  return (
    String(str || 'guest')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'guest'
  );
}

function extFromMime(mimeType, type) {
  const clean = String(mimeType || '').split(';')[0].trim().toLowerCase();
  if (clean === 'audio/mpeg' || clean === 'audio/mp3') return 'mp3';
  if (clean === 'audio/mp4' || clean === 'audio/x-m4a') return 'm4a';
  if (clean === 'audio/wav' || clean === 'audio/x-wav') return 'wav';
  if (clean === 'audio/ogg') return 'ogg';
  if (clean === 'video/mp4') return 'mp4';
  if (clean === 'video/quicktime') return 'mov';
  if (clean === 'video/webm') return 'webm';
  if (clean === 'audio/webm') return 'webm';
  return type === 'video' ? 'mp4' : type === 'audio' ? 'mp3' : 'txt';
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, status: 'Pooja & Mayank Blessings Collector is active' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const type = ['audio', 'video', 'text'].includes(payload.type) ? payload.type : 'text';
    const guestName = String(payload.guestName || payload.guestCode || 'Guest').trim();
    const guestCode = sanitizeFilenamePart(payload.guestCode || guestName);
    const message = String(payload.message || '').trim();
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd_HH-mm-ss');
    const safeSender = sanitizeFilenamePart(guestName);

    const rootFolder = resolveRootFolder();
    const subfolderName = type === 'audio' ? 'Audio' : type === 'video' ? 'Video' : 'Text';
    const targetFolder = getOrCreateSubfolder(rootFolder, subfolderName);

    let createdFile;

    if (type === 'text') {
      const txtContent = [
        'Shubh Vivah — Pooja & Mayank',
        '====================================',
        'From: ' + guestName + ' (Code: ' + guestCode + ')',
        'Received (IST): ' + timestamp,
        '====================================',
        '',
        message,
        '',
      ].join('\n');

      const txtBlob = Utilities.newBlob(
        txtContent,
        'text/plain; charset=utf-8',
        safeSender + '_' + timestamp + '.txt'
      );
      createdFile = targetFolder.createFile(txtBlob);
    } else {
      const dataUrl = String(payload.mediaDataUrl || '');
      const marker = ';base64,';
      const b64Idx = dataUrl.indexOf(marker);
      const base64Part = b64Idx !== -1 ? dataUrl.slice(b64Idx + marker.length) : '';
      const headerMime =
        b64Idx !== -1 && dataUrl.indexOf('data:') === 0 ? dataUrl.slice(5, b64Idx) : '';
      if (!base64Part) {
        throw new Error('Missing or invalid mediaDataUrl');
      }
      const mimeType = String(payload.mimeType || headerMime || '').split(';')[0].trim();
      const ext = extFromMime(mimeType, type);
      const bytes = Utilities.base64Decode(base64Part);
      const mediaBlob = Utilities.newBlob(
        bytes,
        mimeType || (type === 'video' ? 'video/mp4' : 'audio/webm'),
        safeSender + '_' + timestamp + '.' + ext
      );
      createdFile = targetFolder.createFile(mediaBlob);

      if (message) {
        const noteBlob = Utilities.newBlob(
          'From: ' + guestName + '\nMedia: ' + createdFile.getName() + '\n\n' + message + '\n',
          'text/plain; charset=utf-8',
          safeSender + '_' + timestamp + '_note.txt'
        );
        targetFolder.createFile(noteBlob);
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        fileId: createdFile.getId(),
        fileName: createdFile.getName(),
        folder: subfolderName,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err && err.message ? err.message : String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
