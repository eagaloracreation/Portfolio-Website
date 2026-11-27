const {
  cors,
  getConfig,
  passwordHash,
  readAuth,
  send,
  verifyPassword,
  writeJsonFile,
  AUTH_FILE
} = require("./_auth");

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 200;

function parseBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch (err) {
      return null;
    }
  }
  return null;
}

module.exports = async function handler(req, res) {
  cors(res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const config = getConfig(res);
  if (!config) return;

  if (req.method === "GET") {
    try {
      const auth = await readAuth(config);
      send(res, 200, { configured: auth.configured });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST, OPTIONS");
    send(res, 405, { error: "Method not allowed." });
    return;
  }

  const body = parseBody(req);
  if (!body) {
    send(res, 400, { error: "Request body must be valid JSON." });
    return;
  }

  try {
    if (body.action === "login") {
      const valid = await verifyPassword(config, body.password);
      if (!valid) {
        send(res, 401, { error: "Invalid admin password." });
        return;
      }
      const auth = await readAuth(config);
      send(res, 200, { ok: true, needsSetup: !auth.configured });
      return;
    }

    if (body.action === "change") {
      const valid = await verifyPassword(config, body.current);
      if (!valid) {
        send(res, 401, { error: "Current password is incorrect." });
        return;
      }
      const next = typeof body.next === "string" ? body.next : "";
      if (next.length < MIN_PASSWORD_LENGTH || next.length > MAX_PASSWORD_LENGTH) {
        send(res, 400, { error: `New password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.` });
        return;
      }
      const auth = await readAuth(config);
      if (auth.configured && passwordHash(config.secret, next) === auth.hash) {
        send(res, 400, { error: "Choose a password different from the current one." });
        return;
      }
      await writeJsonFile(config, AUTH_FILE, { hash: passwordHash(config.secret, next) }, "Update admin password hash");
      send(res, 200, { ok: true });
      return;
    }

    send(res, 400, { error: "Unknown auth action." });
  } catch (err) {
    send(res, 502, { error: err.message });
  }
};
