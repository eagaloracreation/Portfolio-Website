const {
  cors,
  getConfig,
  readJsonFile,
  send,
  verifyPassword,
  writeJsonFile
} = require("./_auth");

const FILE_PATH = "projects.json";
const MAX_PROJECTS = 200;
const MAX_FIELD_LENGTH = 2000;
const MAX_PARAGRAPHS = 50;
const MAX_MEDIA_ITEMS = 100;

function slugify(value, index) {
  const slug = String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return slug || `project-${index + 1}`;
}

function normalizeMedia(value, field) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return { type: "image", url: field(item), caption: "" };
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const url = field(item.url ?? item.src ?? item.path);
      if (!url) return null;
      const type = ["image", "video", "youtube"].includes(item.type) ? item.type : "image";
      return { type, url, caption: field(item.caption) };
    })
    .filter((item) => item && item.url)
    .slice(0, MAX_MEDIA_ITEMS);
}

function normalizeProjects(input) {
  const source = Array.isArray(input) ? input : input && Array.isArray(input.projects) ? input.projects : null;
  if (!source || source.length > MAX_PROJECTS) return null;

  const field = (value) => String(value ?? "").trim().slice(0, MAX_FIELD_LENGTH);
  const normalized = source.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const title = field(item.title);
    if (!title) return null;

    const description = Array.isArray(item.description)
      ? item.description.map(field).filter(Boolean).slice(0, MAX_PARAGRAPHS)
      : String(item.description ?? "").split(/\n\s*\n/).map(field).filter(Boolean).slice(0, MAX_PARAGRAPHS);

    return {
      id: field(item.id) || slugify(title, index),
      title,
      category: field(item.category) || "Other",
      thumbnail: field(item.thumbnail),
      videoUrl: field(item.videoUrl),
      artKey: field(item.artKey),
      description,
      gallery: normalizeMedia(item.gallery, field)
    };
  });

  return normalized.includes(null) ? null : normalized;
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
      const { data } = await readJsonFile(config, FILE_PATH);
      if (!Array.isArray(data)) throw new Error("projects.json must contain an array.");
      send(res, 200, { projects: data });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  if (req.method === "POST") {
    const header = String(req.headers.authorization || "");
    const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
    try {
      const valid = await verifyPassword(config, provided);
      if (!valid) {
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

      await writeJsonFile(config, FILE_PATH, projects, `Update portfolio projects (${new Date().toISOString()})`);
      send(res, 200, { ok: true, count: projects.length, branch: config.branch });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  res.setHeader("Allow", "GET, POST, OPTIONS");
  send(res, 405, { error: "Method not allowed." });
};
