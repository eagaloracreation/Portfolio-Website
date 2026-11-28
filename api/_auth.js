const crypto = require("crypto");

const AUTH_FILE = "admin-auth.json";

// TEMPORARY: allow publishing without an admin password. Set back to false to restore auth.
const AUTH_DISABLED = false;

function send(res, status, payload) {
  res.status(status);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(JSON.stringify(payload));
}

function tokensMatch(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string" || !provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function getConfig(res) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const secret = process.env.ADMIN_SECRET;
  if (!token || !repo || !secret) {
    send(res, 500, {
      error: "Missing GITHUB_TOKEN, GITHUB_REPO, or ADMIN_SECRET. Add them as Vercel environment variables."
    });
    return null;
  }
  return {
    token,
    repo,
    secret,
    branch: process.env.GITHUB_BRANCH || "main"
  };
}

function fileUrl(config, path) {
  return `https://api.github.com/repos/${config.repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(config.branch)}`;
}

function githubHeaders(config) {
  return {
    Authorization: `Bearer ${config.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-admin"
  };
}

async function readJsonFile(config, path) {
  const response = await fetch(fileUrl(config, path), { headers: githubHeaders(config) });
  const data = await response.json().catch(() => ({}));
  if (response.status === 404) return { sha: null, data: null };
  if (!response.ok) {
    throw new Error(`GitHub read failed for ${path} (${response.status}): ${data.message || "unknown error"}`);
  }
  let parsed = null;
  try {
    parsed = JSON.parse(Buffer.from(data.content || "", "base64").toString("utf8"));
  } catch (err) {
    throw new Error(`${path} is not valid JSON in the GitHub repository.`);
  }
  return { sha: data.sha, data: parsed };
}

async function writeJsonFile(config, path, data, message) {
  const current = await readJsonFile(config, path);
  const body = {
    message,
    content: Buffer.from(`${JSON.stringify(data, null, 2)}\n`, "utf8").toString("base64"),
    branch: config.branch
  };
  if (current.sha) body.sha = current.sha;

  const response = await fetch(fileUrl(config, path), {
    method: "PUT",
    headers: githubHeaders(config),
    body: JSON.stringify(body)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`GitHub commit failed for ${path} (${response.status}): ${result.message || "unknown error"}`);
  }
}

function passwordHash(secret, password) {
  return crypto.createHmac("sha256", secret).update(password).digest("hex");
}

async function readAuth(config) {
  const { sha, data } = await readJsonFile(config, AUTH_FILE);
  const hash = data && typeof data.hash === "string" ? data.hash : "";
  return { sha, hash, configured: Boolean(hash) };
}

async function verifyPassword(config, password) {
  if (typeof password !== "string" || !password) return false;
  const auth = await readAuth(config);
  if (auth.configured) return tokensMatch(passwordHash(config.secret, password), auth.hash);
  return tokensMatch(password, config.secret);
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

module.exports = {
  AUTH_FILE,
  AUTH_DISABLED,
  cors,
  fileUrl,
  getConfig,
  githubHeaders,
  passwordHash,
  readAuth,
  readJsonFile,
  send,
  tokensMatch,
  verifyPassword,
  writeJsonFile
};
