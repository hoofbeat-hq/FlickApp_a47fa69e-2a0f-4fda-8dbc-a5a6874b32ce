/* drive-sync.js – stores FlickApp data in a visible "FlickApp" folder in the user's Google Drive,
 * with automatic daily snapshots.
 *
 * Drive layout:
 *   FlickApp/flickapp.json                          main data file
 *   FlickApp/flickapp-backup-YYYY-MM-DD.json        daily snapshot (last 7 are kept)
 *   FlickApp/flickapp-before-YYYY-MM-DD-HHMM-*.json safety copy before import/clear (last 3 are kept)
 *
 * Needs in index.html (before app.js):
 *   <script src="https://accounts.google.com/gsi/client" async defer></script>
 *
 * API:
 *   DriveSync.signIn(interactive)    resolves when a valid token exists
 *   DriveSync.load()                 parsed JSON, or null when nothing is stored yet
 *   DriveSync.save(data)             uploads data to FlickApp/flickapp.json
 *   DriveSync.dailySnapshot()        makes today's snapshot once per day (call before saving)
 *   DriveSync.snapshotNow(label, d)  stores a safety copy of data d (label: "import", "clear", ...)
 *   DriveSync.loadedFromLegacy()     true when load() read the old hidden-folder file
 * Errors with err.code === 'auth' mean: the user has to sign in (again).
 */
const DriveSync = (() => {
    const CLIENT_ID = '711038807106-358ck2j8aeau9h5mqm51jpgrj9q9c293.apps.googleusercontent.com';
  // drive.file: files this app creates. drive.appdata: only used once to migrate the old hidden file.
  const SCOPE = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.appdata';

  const FOLDER_NAME = 'FlickApp';
  const FOLDER_MIME = 'application/vnd.google-apps.folder';
  const FILE_NAME = 'flickapp.json';
  const DAILY_PREFIX = 'flickapp-backup-';
  const SAFETY_PREFIX = 'flickapp-before-';
  const DAILY_KEEP = 7;
  const SAFETY_KEEP = 3;

  const TOKEN_KEY = 'flick_drive_token_v2';
  const LINKED_KEY = 'flick_drive_linked_v2';

  let tokenClient = null;
  let accessToken = null;
  let tokenExpiry = 0;
  let folderId = null;
  let fileId = null;
  let creatingFolder = null;
  let snapshotChecked = null;
  let loadedLegacy = false;
  let pendingReject = null;

  // Tokens/flags from the old (hidden folder) version have the wrong scope: drop them once
  try {
    localStorage.removeItem('flick_drive_token');
    localStorage.removeItem('flick_drive_linked');
  } catch (e) {}

  // Re-use a token from an earlier visit if it is still valid (Google tokens last 1 hour)
  try {
    const cached = JSON.parse(localStorage.getItem(TOKEN_KEY));
    if (cached && cached.exp > Date.now()) {
      accessToken = cached.t;
      tokenExpiry = cached.exp;
    }
  } catch (e) {}

  /* ---------- sign-in ---------- */

  function authError(msg) {
    const e = new Error(msg || 'auth');
    e.code = 'auth';
    return e;
  }

  const hasValidToken = () => !!accessToken && Date.now() < tokenExpiry;

  function clearToken() {
    accessToken = null;
    tokenExpiry = 0;
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }

  // The Google script loads async, so wait until it is there
  function gisReady() {
    return new Promise((resolve, reject) => {
      let waited = 0;
      (function check() {
        if (window.google && google.accounts && google.accounts.oauth2) return resolve();
        waited += 100;
        if (waited > 10000) return reject(new Error('Google script not loaded'));
        setTimeout(check, 100);
      })();
    });
  }

  function requestToken(prompt) {
    return new Promise((resolve, reject) => {
      pendingReject = reject;
      if (!tokenClient) {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPE,
          callback: () => {},
          error_callback: (e) => pendingReject && pendingReject(authError(e.type || 'popup')),
        });
      }
      tokenClient.callback = (resp) => {
        if (resp.error) return reject(authError(resp.error));
        accessToken = resp.access_token;
        tokenExpiry = Date.now() + (resp.expires_in - 60) * 1000;
        try {
          localStorage.setItem(TOKEN_KEY, JSON.stringify({ t: accessToken, exp: tokenExpiry }));
          localStorage.setItem(LINKED_KEY, '1');
        } catch (e) {}
        resolve(accessToken);
      };
      tokenClient.requestAccessToken({ prompt });
    });
  }

  async function signIn(interactive) {
    if (hasValidToken()) return accessToken;
    if (!interactive) throw authError('no valid token');
    await gisReady();
    return requestToken(localStorage.getItem(LINKED_KEY) ? '' : 'consent');
  }

  /* ---------- Drive helpers ---------- */

  async function api(url, options = {}) {
    if (!hasValidToken()) throw authError('no valid token');
    const res = await fetch(url, {
      ...options,
      headers: { Authorization: 'Bearer ' + accessToken, ...(options.headers || {}) },
    });
    if (res.status === 401) {
      clearToken();
      throw authError('HTTP 401');
    }
    if (!res.ok) {
      const err = new Error('Drive error ' + res.status);
      err.status = res.status;
      throw err;
    }
    return res;
  }

  async function listFiles(q, spaces = 'drive') {
    const res = await api(
      'https://www.googleapis.com/drive/v3/files?spaces=' + spaces +
      '&q=' + encodeURIComponent(q) + '&fields=files(id,name)&pageSize=100'
    );
    return (await res.json()).files || [];
  }

  async function readFile(id) {
    const res = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    return res.json();
  }

  async function createFile(name, folder, body) {
    const boundary = 'flick' + Date.now() + Math.random().toString(36).slice(2);
    const meta = JSON.stringify({ name, parents: [folder] });
    const multipart =
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
    const res = await api(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',
      {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
        body: multipart,
      }
    );
    return (await res.json()).id;
  }

  async function getFolderId(create) {
    if (folderId) return folderId;
    const found = await listFiles(
      `name='${FOLDER_NAME}' and mimeType='${FOLDER_MIME}' and trashed=false`
    );
    if (found[0]) {
      folderId = found[0].id;
      return folderId;
    }
    if (!create) return null;
    if (!creatingFolder) {
      creatingFolder = (async () => {
        const res = await api('https://www.googleapis.com/drive/v3/files?fields=id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: FOLDER_NAME, mimeType: FOLDER_MIME }),
        });
        folderId = (await res.json()).id;
        return folderId;
      })().finally(() => { creatingFolder = null; });
    }
    return creatingFolder;
  }

  async function findFile() {
    if (fileId) return fileId;
    const folder = await getFolderId(false);
    if (!folder) return null;
    const files = await listFiles(
      `name='${FILE_NAME}' and '${folder}' in parents and trashed=false`
    );
    fileId = files[0] ? files[0].id : null;
    return fileId;
  }

  // Keep only the newest `keep` files whose name starts with prefix (names sort by date)
  async function prune(prefix, keep, files) {
    const matches = files
      .filter((f) => f.name.startsWith(prefix))
      .sort((a, b) => (a.name < b.name ? 1 : a.name > b.name ? -1 : 0));
    for (const f of matches.slice(keep)) {
      await api(`https://www.googleapis.com/drive/v3/files/${f.id}`, { method: 'DELETE' })
        .catch(() => {});
    }
  }

  const pad = (n) => String(n).padStart(2, '0');
  function dayStamp() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function timeStamp() {
    const d = new Date();
    return `${dayStamp()}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  /* ---------- public: data ---------- */

  async function load() {
    loadedLegacy = false;
    const id = await findFile();
    if (id) return readFile(id);

    // Nothing in the FlickApp folder yet: look for the old hidden-folder file (one-time migration)
    const legacy = await listFiles(`name='${FILE_NAME}'`, 'appDataFolder');
    if (legacy[0]) {
      loadedLegacy = true;
      return readFile(legacy[0].id);
    }
    return null;
  }

  async function save(data, retried) {
    const body = JSON.stringify(data);
    try {
      const folder = await getFolderId(true);
      const id = await findFile();
      if (id) {
        await api(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
      } else {
        fileId = await createFile(FILE_NAME, folder, body);
      }
    } catch (e) {
      // File or folder was removed in the meantime: forget the ids and start again (once)
      if (e.status === 404 && !retried) {
        fileId = null;
        folderId = null;
        return save(data, true);
      }
      throw e;
    }
  }

  /* ---------- public: snapshots ---------- */

  // Copy of the main file as it was before today's first save. Runs once per day.
  async function dailySnapshot() {
    const today = dayStamp();
    if (snapshotChecked === today) return;
    const folder = await getFolderId(false);
    if (folder) {
      const files = await listFiles(`'${folder}' in parents and trashed=false`);
      const name = `${DAILY_PREFIX}${today}.json`;
      const main = files.find((f) => f.name === FILE_NAME);
      if (main && !files.some((f) => f.name === name)) {
        const res = await api(`https://www.googleapis.com/drive/v3/files/${main.id}/copy?fields=id`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, parents: [folder] }),
        });
        files.push({ id: (await res.json()).id, name });
      }
      await prune(DAILY_PREFIX, DAILY_KEEP, files);
    }
    snapshotChecked = today;
  }

  // Safety copy of the given data (call right before importing or clearing)
  async function snapshotNow(label, data) {
    const body = JSON.stringify(data); // captured immediately, before the caller changes anything
    const folder = await getFolderId(true);
    await createFile(`${SAFETY_PREFIX}${timeStamp()}-${label}.json`, folder, body);
    const files = await listFiles(`'${folder}' in parents and trashed=false`);
    await prune(SAFETY_PREFIX, SAFETY_KEEP, files);
  }

  return {
    signIn,
    hasValidToken,
    load,
    save,
    dailySnapshot,
    snapshotNow,
    loadedFromLegacy: () => loadedLegacy,
  };
})();
