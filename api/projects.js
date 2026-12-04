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
const MAX_MEDIA_LENGTH = 2000000;
const MAX_PARAGRAPHS = 50;
const MAX_MEDIA_ITEMS = 100;
const MAX_ROWS = 50;
const MAX_COLUMNS = 4;
const COLUMN_ROW_TYPES = ["two-column", "columns"];
const ROW_TYPES = ["text", "image", "video", "photo-grid", "embed", "button", "two-column", "columns"];
const BLOCK_TYPES = ["text", "image", "video", "photo-grid", "embed", "button"];
const LEGACY_ROW_TYPES = ["text", "image", "text-image", "image-text", "three-images", "two-images"];
const ROW_ALIGNS = ["top", "center", "bottom"];
const RICH_TAGS = new Set(["b", "strong", "i", "em", "u", "s", "strike", "span", "a", "ul", "ol", "li"]);

function escapeRichAttr(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;")
    .replaceAll("\n", " ");
}

function safeRichHref(value) {
  const raw = String(value ?? "").trim();
  if (!raw || /^\s*(javascript|data|vbscript):/i.test(raw)) return "";
  if (/^(https?:|mailto:)/i.test(raw)) return raw;
  if (/^(\/|\.\/|\.\.\/|#)/.test(raw)) return raw;
  return "";
}

function safeMediaUrl(value) {
  const raw = String(value ?? "").trim().slice(0, MAX_MEDIA_LENGTH);
  if (!raw) return "";
  if (/^data:(?:image\/(?:png|jpe?g|gif|webp|svg\+xml)|video\/(?:mp4|webm|ogg));base64,[a-z0-9+/=\s]+$/i.test(raw)) {
    return raw.replace(/\s+/g, "");
  }
  if (/^(?:https?:)?\/\//i.test(raw)) return raw;
  if (/^[a-z][a-z\d+.-]*:/i.test(raw)) return "";
  return raw;
}

function parseAspectRatio(value) {
  const m = String(value || "").trim().match(/^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const w = Number(m[1]);
  const h = Number(m[2]);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
  return String(Math.min(4, Math.max(0.25, w / h)));
}

function safeRichStyle(value) {
  return String(value ?? "")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const split = part.indexOf(":");
      if (split < 0) return "";
      const property = part.slice(0, split).trim().toLowerCase();
      const propertyValue = part.slice(split + 1).trim();
      if (!["font-family", "font-size", "color", "text-align"].includes(property)) return "";
      if (/[{}<>]/.test(propertyValue)) return "";
      return `${property}:${propertyValue}`;
    })
    .filter(Boolean)
    .join(";");
}

function sanitizeRich(value, singleLine = false) {
  let source = String(value ?? "");
  source = source.replace(/<(script|style|iframe|object|embed|link|meta|form|input|button|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  source = source.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:div|p)>/gi, "\n").replace(/<(?:div|p)(?:\s[^>]*)?>/gi, "");
  source = source.replace(/<\/?([a-z][a-z0-9]*)\b([^>]*)>/gi, (whole, rawTag, attrs = "") => {
    const tag = rawTag.toLowerCase();
    if (!RICH_TAGS.has(tag)) return "";
    if (tag === "br") return "";
    if (whole.startsWith("</")) return `</${tag}>`;
    let cleanAttrs = "";
    if (tag === "a") {
      const match = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
      const href = safeRichHref(match ? (match[1] || match[2] || match[3]) : "");
      if (href) cleanAttrs += ` href="${escapeRichAttr(href)}" rel="noopener noreferrer"`;
    }
    const styleMatch = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    if (styleMatch) {
      const style = safeRichStyle(styleMatch[1] || styleMatch[2]);
      if (style) cleanAttrs += ` style="${escapeRichAttr(style)}"`;
    }
    return `<${tag}${cleanAttrs}>`;
  });
  if (singleLine) source = source.replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
  else source = source.replace(/\n{3,}/g, "\n\n").trim();
  return source;
}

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
      if (typeof item === "string") return { type: "image", url: safeMediaUrl(item), caption: "" };
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const url = safeMediaUrl(item.url ?? item.src ?? item.path);
      if (!url) return null;
      const rawType = item.type === "youtube" ? "embed" : item.type;
      const type = ["image", "video", "embed"].includes(rawType) ? rawType : "image";
      const aspect = parseAspectRatio(item.aspectRatio ?? item.aspect);
      const out = { type, url, caption: sanitizeRich(field(item.caption), true) };
      if (aspect) out.aspectRatio = aspect;
      return out;
    })
    .filter((item) => item && item.url)
    .slice(0, MAX_MEDIA_ITEMS);
}

function normalizeRows(value, field) {
  if (!Array.isArray(value)) return [];

  const makeId = (raw, prefix) => field(raw).slice(0, 100) || `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  const richShort = (raw, max, singleLine = true) =>
    sanitizeRich(sanitizeRich(field(raw), singleLine).slice(0, max), singleLine);
  const body = (raw) => {
    const parts = Array.isArray(raw)
      ? raw.map((part) => sanitizeRich(field(part))).filter(Boolean)
      : String(raw ?? "").split(/\n\s*\n/).map((part) => sanitizeRich(field(part))).filter(Boolean);
    return sanitizeRich(parts.slice(0, MAX_PARAGRAPHS).join("\n\n").slice(0, 4000));
  };
  const align = (raw) => ROW_ALIGNS.includes(raw) ? raw : "center";
  const split = (raw) => {
    if (raw === undefined || raw === null || raw === "") return 50;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.min(75, Math.max(25, Math.round(parsed))) : 50;
  };
  const gridColumns = (raw) => {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.min(MAX_COLUMNS, Math.max(1, Math.round(parsed))) : 3;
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
            if (typeof item === "string") return { url: safeMediaUrl(item), caption: "" };
            if (!item || typeof item !== "object" || Array.isArray(item)) return null;
            const url = safeMediaUrl(item.url ?? item.src ?? item.path);
            if (!url) return null;
            return { url, caption: sanitizeRich(field(item.caption), true) };
          })
          .filter(Boolean)
      : [];
    const aspect = parseAspectRatio(source.aspectRatio ?? source.aspect);
    const out = {
      id: makeId(source.id, prefix),
      type,
      eyebrow: richShort(source.eyebrow, 120),
      heading: richShort(source.heading, 300),
      body: body(source.body),
      url: safeMediaUrl(source.url ?? source.src ?? source.path),
      caption: sanitizeRich(field(source.caption), true),
      label: richShort(source.label, 120),
      href: field(source.href),
      items
    };
    if (aspect) out.aspectRatio = aspect;
    return out;
  };

  const legacyImages = (raw) => Array.isArray(raw.imageUrls)
    ? raw.imageUrls.slice(0, 3).map(safeMediaUrl).filter(Boolean)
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
            gridColumns: gridColumns(item.gridColumns ?? item.columnsPerRow),
            blocks: [],
            columns: kind === "text-image" ? [[text], [image]] : [[image], [text]]
          };
        }
        if (kind === "two-images" || kind === "three-images") {
          return { id, type: "photo-grid", align: "center", split: 50, gridColumns: gridColumns(item.gridColumns ?? item.columnsPerRow), blocks: [gridBlock(item, urls)], columns: [] };
        }
        if (kind === "image") {
          return { id, type: "image", align: "center", split: 50, gridColumns: gridColumns(item.gridColumns ?? item.columnsPerRow), blocks: [mediaBlock(item, urls[0] || "")], columns: [] };
        }
        return { id, type: "text", align: "center", split: 50, gridColumns: gridColumns(item.gridColumns ?? item.columnsPerRow), blocks: [textBlock(item)], columns: [] };
      }

      const type = ROW_TYPES.includes(item.type) ? item.type : "text";
      const isColumnType = COLUMN_ROW_TYPES.includes(type);
      const blocks = Array.isArray(item.blocks)
        ? item.blocks.slice(0, MAX_MEDIA_ITEMS).map((entry) => block(entry, type, "block"))
        : [];
      const columns = (Array.isArray(item.columns) ? item.columns.slice(0, MAX_COLUMNS) : []).map((column) =>
        Array.isArray(column) ? column.slice(0, MAX_MEDIA_ITEMS).map((entry) => block(entry, "text", "block")) : []
      );
      while (columns.length < 2) columns.push([]);
      if (isColumnType && !columns.some((column) => column.length) && blocks.length) {
        const perColumn = Math.ceil(blocks.length / columns.length);
        for (let index = 0; index < columns.length; index += 1) {
          columns[index] = blocks.slice(index * perColumn, (index + 1) * perColumn);
        }
      }
      const columnType = isColumnType
        ? (columns.length === 2 && type === "two-column" ? "two-column" : "columns")
        : type;
      return {
        id,
        type: columnType,
        align: align(item.align),
        split: split(item.split),
        gridColumns: gridColumns(item.gridColumns ?? item.columnsPerRow),
        blocks: isColumnType ? [] : blocks,
        columns: isColumnType ? columns : []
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
      ? item.description.map((part) => sanitizeRich(field(part))).filter(Boolean).slice(0, MAX_PARAGRAPHS)
      : String(item.description ?? "").split(/\n\s*\n/).map((part) => sanitizeRich(field(part))).filter(Boolean).slice(0, MAX_PARAGRAPHS);

    return {
      id: field(item.id) || slugify(title, index),
      title,
      category: field(item.category) || "Other",
      thumbnail: safeMediaUrl(item.thumbnail),
      videoUrl: safeMediaUrl(item.videoUrl),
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
