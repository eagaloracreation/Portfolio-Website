const {
  AUTH_DISABLED,
  cors,
  fileUrl,
  getConfig,
  githubHeaders,
  send,
  verifyPassword
} = require("./_auth");

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const MEDIA_EXTENSIONS = /\.(png|jpe?g|gif|webp|svg|mp4|webm|mov|m4v|ogg)$/i;

function safePath(value) {
  const path = String(value ?? "").trim().replace(/^\/+/, "");
  if (!path || path.length > 300) return "";
  if (/\\/.test(path) || /(^|\/)\.\.(\/|$)/.test(path)) return "";
  if (!/^Media\/(projects|logo)\//.test(path)) return "";
  if (!MEDIA_EXTENSIONS.test(path)) return "";
  return path;
}

function mediaType(path) {
  if (/\.(mp4|webm|mov|m4v|ogg)$/i.test(path)) return "video";
  return "image";
}

async function githubRequest(url, options = {}, config = null) {
  const headers = { ...githubHeaders(config), ...(options.headers || {}) };
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `GitHub request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return { data, status: response.status };
}

async function readBody(req) {
  const body = req.body;
  if (body && typeof body === "object") return body;
  if (typeof body === "string" && body.trim()) return JSON.parse(body);
  return {};
}

async function authorize(req, res, config) {
  if (AUTH_DISABLED) return true;
  const header = String(req.headers.authorization || "");
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (await verifyPassword(config, provided)) return true;
  send(res, 401, { error: "Invalid admin password." });
  return false;
}

async function listFiles(req, res, config) {
  const url = `https://api.github.com/repos/${config.repo}/git/trees/${encodeURIComponent(config.branch)}?recursive=1`;
  const { data } = await githubRequest(url, {}, config);
  const files = (Array.isArray(data.tree) ? data.tree : [])
    .filter((item) => item.type === "blob" && MEDIA_EXTENSIONS.test(item.path || ""))
    .map((item) => {
      const path = safePath(item.path);
      if (!path) return null;
      const group = path.startsWith("Media/projects/") ? "Media/projects" : "Media/logo";
      return {
        path,
        name: path.slice(path.lastIndexOf("/") + 1),
        folder: path.slice(0, path.lastIndexOf("/")),
        group,
        type: mediaType(path),
        size: Number(item.size) || 0,
        sha: String(item.sha || ""),
        url: path
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.path.localeCompare(b.path));

  send(res, 200, {
    files,
    truncated: Boolean(data.truncated),
    repo: config.repo,
    branch: config.branch,
    repoUrl: `https://github.com/${config.repo}/tree/${encodeURIComponent(config.branch)}/Media`
  });
}

async function uploadFile(req, res, config) {
  const body = await readBody(req);
  const path = safePath(body.path);
  const content = String(body.content ?? "").replace(/\s+/g, "");
  if (!path) {
    send(res, 400, { error: "Choose a valid path inside Media/projects/ or Media/logo/." });
    return;
  }
  if (!/^[a-z0-9+/]+={0,2}$/i.test(content)) {
    send(res, 400, { error: "Invalid file content." });
    return;
  }
  const buffer = Buffer.from(content, "base64");
  if (!buffer.length) {
    send(res, 400, { error: "The file is empty." });
    return;
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    send(res, 400, { error: `Files must be under ${MAX_UPLOAD_BYTES / 1024 / 1024} MB. Use a hosted video link for larger videos.` });
    return;
  }

  let sha = "";
  try {
    const { data } = await githubRequest(fileUrl(config, path), {}, config);
    sha = String(data.sha || "");
  } catch (err) {
    if (err.status !== 404) throw err;
  }

  const message = String(body.message || `Upload ${path}`).trim().slice(0, 200);
  const payload = {
    message,
    content: buffer.toString("base64"),
    branch: config.branch
  };
  if (sha) payload.sha = sha;

  const { data } = await githubRequest(fileUrl(config, path), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }, config);

  send(res, 200, {
    ok: true,
    path,
    url: path,
    sha: String(data.content && data.content.sha ? data.content.sha : sha),
    size: buffer.length
  });
}

async function deleteFile(req, res, config) {
  const body = await readBody(req);
  const path = safePath(body.path);
  const sha = String(body.sha ?? "").trim();
  if (!path || !/^[a-f0-9]{40}$/i.test(sha)) {
    send(res, 400, { error: "Missing file path or SHA. Refresh the library and try again." });
    return;
  }

  await githubRequest(fileUrl(config, path), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Delete ${path}`,
      sha,
      branch: config.branch
    })
  }, config);

  send(res, 200, { ok: true, path });
}

module.exports = async function handler(req, res) {
  cors(res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const config = getConfig(res);
  if (!config) return;

  try {
    // Listing repository files is read-only; only uploads and deletes need the admin password.
    if (req.method !== "GET" && !(await authorize(req, res, config))) return;

    if (req.method === "GET") {
      await listFiles(req, res, config);
      return;
    }
    if (req.method === "POST") {
      await uploadFile(req, res, config);
      return;
    }
    if (req.method === "DELETE") {
      await deleteFile(req, res, config);
      return;
    }
    res.setHeader("Allow", "GET, POST, DELETE, OPTIONS");
    send(res, 405, { error: "Method not allowed." });
  } catch (err) {
    send(res, 502, { error: err.message || "GitHub request failed." });
  }
};
