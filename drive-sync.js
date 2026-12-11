/* drive-sync.js – stores FlickApp data in the user's hidden Google Drive app folder.
 * Needs in index.html (before app.js):
 *   <script src="https://accounts.google.com/gsi/client" async defer></script>
 *
 * Every file lives in the hidden app folder. Files used by FlickApp:
 *   flickapp.json   (default) - Flicka (horse) + settings
 *   flickgoats.json           - Bibber & Brittje (goats)
 *
 * API:
 *   DriveSync.signIn(interactive)  -> resolves when a valid token exists.
 *                                     interactive=false: only uses a cached token (never opens a popup)
 *                                     interactive=true : opens the Google popup if needed (call from a tap)
 *   DriveSync.load(name?)          -> parsed JSON, or null when nothing is stored yet
 *   DriveSync.save(data, name?)    -> uploads data as JSON (name defaults to flickapp.json)
 * Errors with err.code === 'auth' mean: the user has to sign in (again).
 */
const DriveSync = (() => {
  const CLIENT_ID = '711038807106-358ck2j8aeau9h5mqm51jpgrj9q9c293.apps.googleusercontent.com';
  const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  const FILE_NAME = 'flickapp.json'; // default file
  const TOKEN_KEY = 'flick_drive_token';
  const LINKED_KEY = 'flick_drive_linked';

  let tokenClient = null;
  let accessToken = null;
  let tokenExpiry = 0;
  const fileIds = {}; // file name -> Drive file id
  let pendingReject = null;

  // Re-use a token from an earlier visit if it is still valid (Google tokens last 1 hour)
  try {
    const cached = JSON.parse(localStorage.getItem(TOKEN_KEY));
    if (cached && cached.exp > Date.now()) {
      accessToken = cached.t;
      tokenExpiry = cached.exp;
    }
  } catch (e) {}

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

  async function findFile(name) {
    if (fileIds[name]) return fileIds[name];
    const q = encodeURIComponent(`name='${name}'`);
    const res = await api(
      `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id)`
    );
    const data = await res.json();
    if (data.files && data.files[0]) fileIds[name] = data.files[0].id;
    return fileIds[name] || null;
  }

  async function load(name = FILE_NAME) {
    const id = await findFile(name);
    if (!id) return null;
    const res = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    return res.json();
  }

  async function save(data, name = FILE_NAME, retried) {
    const body = JSON.stringify(data);
    const id = await findFile(name);
    try {
      if (id) {
        await api(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
      } else {
        const boundary = 'flick' + Date.now();
        const meta = JSON.stringify({ name, parents: ['appDataFolder'] });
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
        fileIds[name] = (await res.json()).id;
      }
    } catch (e) {
      // File was removed in the meantime: forget the id and create it again (once)
      if (e.status === 404 && !retried) {
        delete fileIds[name];
        return save(data, name, true);
      }
      throw e;
    }
  }

  return { signIn, hasValidToken, load, save };
})();
