/* The signed-in display profile, read straight from the key that
   auth/session.js keeps (readSession there). Pages that only need to
   know who is signed in, such as You's picture row or the picture
   page, read it here, so that in a build without accounts they load no
   account module (check-account-card). auth/session.js stays the only
   writer; keep the key in step with it. */
const SESSION_KEY = "tt:session.v1";

export function readSessionCache() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    return s && s.user ? s : null;
  } catch { return null; }
}
