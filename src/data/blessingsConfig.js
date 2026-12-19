/**
 * Google Drive & Local Blessings Collector Configuration
 *
 * 1. Deploy server/google-drive-apps-script.gs as a Google Apps Script Web App
 *    pointing to your shared "Blessings" Google Drive folder (with Audio, Video, Text subfolders).
 * 2. Paste your deployed Web App URL below (or set VITE_GOOGLE_DRIVE_SCRIPT_URL in .env).
 */
export const GOOGLE_DRIVE_SCRIPT_URL =
  import.meta.env.VITE_GOOGLE_DRIVE_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbza2L8cbSocZPy1RRM-MB5lHrdEEV44jpREykfUbT1HFBCJhBV2ghf63N4h1TpMxHf8/exec';

export const LOCAL_BLESSINGS_ENDPOINT = '/api/blessings';

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function submitBlessing({ guestCode, guestName, type, message, mediaBlob, durationSec }) {
  let mediaDataUrl = null;
  let mimeType = null;

  if (mediaBlob) {
    const rawDataUrl = await blobToDataUrl(mediaBlob);
    const cleanMime = String(mediaBlob.type || (type === 'video' ? 'video/mp4' : 'audio/webm'))
      .split(';')[0]
      .trim() || (type === 'video' ? 'video/mp4' : 'audio/webm');
    const b64Index = typeof rawDataUrl === 'string' ? rawDataUrl.indexOf(';base64,') : -1;
    const base64Part = b64Index !== -1 ? rawDataUrl.slice(b64Index + 8) : '';
    if (!base64Part) {
      throw new Error('Recording was empty. Please record for at least 1–2 seconds and try again.');
    }
    mimeType = cleanMime;
    mediaDataUrl = `data:${cleanMime};base64,${base64Part}`;
  }

  const bodyObj = {
    guestCode,
    guestName,
    type,
    message,
    mediaDataUrl,
    mimeType,
    durationSec,
  };

  let driveResult = null;
  let localResult = null;

  // 1. Upload directly to Google Drive (Audio / Video / Text folder) if configured
  if (GOOGLE_DRIVE_SCRIPT_URL) {
    // text/plain avoids CORS preflight OPTIONS on Google Apps Script Web Apps
    const driveRes = await fetch(GOOGLE_DRIVE_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyObj),
    });
    if (!driveRes.ok) {
      throw new Error(`Google Drive upload failed (${driveRes.status})`);
    }
    driveResult = await driveRes.json().catch(() => ({ ok: true }));
    if (driveResult && driveResult.ok === false) {
      throw new Error(driveResult.error || 'Google Drive script returned an error');
    }
  }

  // 2. Also save to local Host Vault (/collected-blessings/{Audio,Video,Text}/) when running with Node/Vite
  try {
    const localRes = await fetch(LOCAL_BLESSINGS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj),
    });
    if (localRes.ok) {
      localResult = await localRes.json();
    }
  } catch {
    // Ignore local endpoint failure if deployed purely statically with Google Drive
    if (!GOOGLE_DRIVE_SCRIPT_URL) {
      throw new Error('Blessing storage endpoint is not reachable.');
    }
  }

  return {
    ok: true,
    target: GOOGLE_DRIVE_SCRIPT_URL ? 'google-drive' : 'local-vault',
    entry: localResult?.entry
      ? {
          ...localResult.entry,
          fileName: driveResult?.fileName || localResult.entry.mediaFile || null,
        }
      : {
          id: `${guestCode}-${Date.now()}`,
          guestCode,
          guestName,
          type,
          folder: type === 'audio' ? 'Audio' : type === 'video' ? 'Video' : 'Text',
          message,
          fileName: driveResult?.fileName || null,
          createdAt: new Date().toISOString(),
        },
  };
}

export async function fetchCollectedBlessings() {
  const response = await fetch(LOCAL_BLESSINGS_ENDPOINT);
  if (!response.ok) {
    throw new Error(`Unable to fetch blessings (${response.status})`);
  }
  const data = await response.json();
  return data.blessings || [];
}
