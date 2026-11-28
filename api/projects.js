const {
  AUTH_DISABLED,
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
const MAX_ROWS = 50;
const ROW_TYPES = ["text", "image", "video", "photo-grid", "embed", "button", "two-column"];
const BLOCK_TYPES = ["text", "image", "video", "photo-grid", "embed", "button"];
const LEGACY_ROW_TYPES = ["text", "image", "text-image", "image-text", "three-images", "two-images"];
const ROW_ALIGNS = ["top", "center", "bottom"];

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

function normalizeRows(value, field) {
  if (!Array.isArray(value)) return [];

  const makeId = (raw, prefix) => field(raw).slice(0, 100) || `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  const body = (raw) => {
    const parts = Array.isArray(raw)
      ? raw.map(field).filter(Boolean)
      : String(raw ?? "").split(/\n\s*\n/).map(field).filter(Boolean);
    return parts.slice(0, MAX_PARAGRAPHS).join("\n\n").slice(0, 4000);
  };
  const align = (raw) => ROW_ALIGNS.includes(raw) ? raw : "center";
  const split = (raw) => {
    if (raw === undefined || raw === null || raw === "") return 50;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.min(75, Math.max(25, Math.round(parsed))) : 50;
  };

  const block = (raw, fallbackType, prefix) => {
    const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const type = BLOCK_TYPES.includes(source.type)
      ? source.type
      : BLOCK_TYPES.includes(fallbackType) ? fallbackType : "text";
    const items = Array.isArray(source.items)
      ? source.items
          .slice(0, MAX_MEDIA_ITEMS)
          .map((item) => {
            if (typeof item === "string") return { url: field(item), caption: "" };
            if (!item || typeof item !== "object" || Array.isArray(item)) return null;
            const url = field(item.url ?? item.src ?? item.path);
            if (!url) return null;
            return { url, caption: field(item.caption) };
          })
          .filter(Boolean)
      : [];
    return {
      id: makeId(source.id, prefix),
      type,
      eyebrow: field(source.eyebrow).slice(0, 120),
      heading: field(source.heading).slice(0, 300),
      body: body(source.body),
      url: field(source.url ?? source.src ?? source.path),
      caption: field(source.caption),
      label: field(source.label).slice(0, 120),
      href: field(source.href),
      items
    };
  };

  const legacyImages = (raw) => Array.isArray(raw.imageUrls)
    ? raw.imageUrls.slice(0, 3).map(field).filter(Boolean)
    : [];
  const textBlock = (raw) => block({
    id: `${field(raw.id)}-text`,
    type: "text",
    eyebrow: raw.eyebrow,
    heading: raw.heading,
    body: raw.body
  }, "text", "block");
  const mediaBlock = (raw, url) => block({
    id: `${field(raw.id)}-image`,
    type: "image",
    url
  }, "image", "block");
  const gridBlock = (raw, urls) => block({
    id: `${field(raw.id)}-grid`,
    type: "photo-grid",
    items: urls.map((url) => ({ url, caption: "" }))
  }, "photo-grid", "block");

  return value
    .slice(0, MAX_ROWS)
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const id = makeId(item.id, "row");
      const hasBlocks = Array.isArray(item.blocks) && item.blocks.length > 0;
      const hasColumns = Array.isArray(item.columns)
        && item.columns.some((column) => Array.isArray(column) && column.length > 0);
      const hasLegacyFields = Array.isArray(item.imageUrls)
        || ["eyebrow", "heading", "body"].some((key) => item[key] !== undefined);
      const legacyType = LEGACY_ROW_TYPES.includes(item.type) ? item.type : "";

      if (hasLegacyFields && !hasBlocks && !hasColumns) {
        const kind = legacyType || "text";
        const urls = legacyImages(item);
        if (kind === "text-image" || kind === "image-text") {
          const text = textBlock(item);
          const image = mediaBlock(item, urls[0] || "");
          return {
            id,
            type: "two-column",
            align: "center",
            split: 50,
            blocks: [],
            columns: kind === "text-image" ? [[text], [image]] : [[image], [text]]
          };
        }
        if (kind === "two-images" || kind === "three-images") {
          return { id, type: "photo-grid", align: "center", split: 50, blocks: [gridBlock(item, urls)], columns: [] };
        }
        if (kind === "image") {
          return { id, type: "image", align: "center", split: 50, blocks: [mediaBlock(item, urls[0] || "")], columns: [] };
        }
        return { id, type: "text", align: "center", split: 50, blocks: [textBlock(item)], columns: [] };
      }

      const type = ROW_TYPES.includes(item.type) ? item.type : "text";
      const blocks = Array.isArray(item.blocks)
        ? item.blocks.slice(0, MAX_MEDIA_ITEMS).map((entry) => block(entry, type, "block"))
        : [];
      const columns = (Array.isArray(item.columns) ? item.columns.slice(0, 2) : []).map((column) =>
        Array.isArray(column) ? column.slice(0, MAX_MEDIA_ITEMS).map((entry) => block(entry, "text", "block")) : []
      );
      while (columns.length < 2) columns.push([]);
      if (type === "two-column" && !columns.some((column) => column.length) && blocks.length) {
        const midpoint = Math.ceil(blocks.length / 2);
        columns[0] = blocks.slice(0, midpoint);
        columns[1] = blocks.slice(midpoint);
      }
      return {
        id,
        type,
        align: align(item.align),
        split: split(item.split),
        blocks: type === "two-column" ? [] : blocks,
        columns: type === "two-column" ? columns : []
      };
    })
    .filter(Boolean);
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
      gallery: normalizeMedia(item.gallery, field),
      rows: normalizeRows(item.rows, field)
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
    try {
      if (!AUTH_DISABLED) {
        const header = String(req.headers.authorization || "");
        const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
        const valid = await verifyPassword(config, provided);
        if (!valid) {
          send(res, 401, { error: "Invalid admin password." });
          return;
        }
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
