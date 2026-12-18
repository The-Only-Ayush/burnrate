// client/src/api.js

/**
 * POSTs JSON to the API. Never throws on HTTP errors. It returns the status
 * and parsed body, so the UI can show the server's message.
 * @param {string} path
 * @param {unknown} body
 * @returns {Promise<{status: number, data: any}>}
 */
export async function postJson(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ ok: false, message: "Unexpected response." }));
  return { status: res.status, data };
}

/**
 * GETs JSON from the API, with the same error handling as postJson.
 * @param {string} path
 * @returns {Promise<{status: number, data: any}>}
 */
export async function getJson(path) {
  const res = await fetch(path);
  const data = await res.json().catch(() => ({ ok: false, message: "Unexpected response." }));
  return { status: res.status, data };
}