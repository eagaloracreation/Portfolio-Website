const crypto = require("crypto");

const FILE_PATH = "projects.json";
const MAX_PROJECTS = 200;
const MAX_FIELD_LENGTH = 2000;
const MAX_PARAGRAPHS = 50;
const MAX_GALLERY_IMAGES = 100;

function send(res, status, payload) {
  res.status(status);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(JSON.stringify(payload));
}

function tokensMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function getConfig(res) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) {
    send(res, 500, {
      error: "Missing GITHUB_TOKEN or GITHUB_REPO. Add them as Vercel environment variables."
    });
    return null;
  }
  return {
    token,
    repo,
    branch: process.env.GITHUB_BRANCH || "main",
    adminToken: process.env.ADMIN_TOKEN
  };
}

function fileUrl(config) {
  return `https://api.github.com/repos/${config.repo}/contents/${FILE_PATH}?ref=${encodeURIComponent(config.branch)}`;
}

function githubHeaders(config) {
  return {
    Authorization: `Bearer ${config.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-admin"
  };
}

async function readFromGithub(config) {
  const response = await fetch(fileUrl(config), { headers: githubHeaders(config) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`GitHub read failed (${response.status}): ${data.message || "unknown error"}`);
  }
  let projects = [];
  try {
    projects = JSON.parse(Buffer.from(data.content || "", "base64").toString("utf8"));
  } catch (err) {
    throw new Error("projects.json is not valid JSON in the GitHub repository.");
  }
  if (!Array.isArray(projects)) {
    throw new Error("projects.json must contain an array.");
  }
  return { sha: data.sha, projects };
}

function slugify(value, index) {
  const slug = String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return slug || `project-${index + 1}`;
}

function normalizeProjects(input) {
  const source = Array.isArray(input) ? input : input && Array.isArray(input.projects) ? input.projects : null;
  if (!source || source.length > MAX_PROJECTS) return null;

  const normalized = source.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;

    const field = (value) => String(value ?? "").trim().slice(0, MAX_FIELD_LENGTH);
    const title = field(item.title);
    if (!title) return null;

    const description = Array.isArray(item.description)
      ? item.description.map(field).filter(Boolean).slice(0, MAX_PARAGRAPHS)
      : String(item.description ?? "").split(/\n\s*\n/).map(field).filter(Boolean).slice(0, MAX_PARAGRAPHS);
    const gallery = Array.isArray(item.gallery)
      ? item.gallery.map(field).filter(Boolean).slice(0, MAX_GALLERY_IMAGES)
      : [];

    return {
      id: field(item.id) || slugify(title, index),
      title,
      category: field(item.category) || "Other",
      thumbnail: field(item.thumbnail),
      videoUrl: field(item.videoUrl),
      artKey: field(item.artKey),
      description,
      gallery
    };
  });

  return normalized.includes(null) ? null : normalized;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const config = getConfig(res);
  if (!config) return;

  if (req.method === "GET") {
    try {
      const { projects } = await readFromGithub(config);
      send(res, 200, { projects });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  if (req.method === "POST") {
    const header = String(req.headers.authorization || "");
    const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!config.adminToken || !tokensMatch(provided, config.adminToken)) {
      send(res, 401, { error: "Invalid admin password." });
      return;
    }

    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch (err) {
        send(res, 400, { error: "Request body must be valid JSON." });
        return;
      }
    }

    const projects = normalizeProjects(body);
    if (!projects) {
      send(res, 400, { error: "Invalid project list. Each project needs a title." });
      return;
    }

    try {
      const current = await readFromGithub(config);
      const content = `${JSON.stringify(projects, null, 2)}\n`;
      const response = await fetch(fileUrl(config), {
        method: "PUT",
        headers: githubHeaders(config),
        body: JSON.stringify({
          message: `Update portfolio projects (${new Date().toISOString()})`,
          content: Buffer.from(content, "utf8").toString("base64"),
          sha: current.sha,
          branch: config.branch
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(`GitHub commit failed (${response.status}): ${data.message || "unknown error"}`);
      }
      send(res, 200, { ok: true, count: projects.length, branch: config.branch });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  res.setHeader("Allow", "GET, POST, OPTIONS");
  send(res, 405, { error: "Method not allowed." });
};
