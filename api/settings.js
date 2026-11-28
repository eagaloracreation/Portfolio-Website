const {
  AUTH_DISABLED,
  cors,
  getConfig,
  readJsonFile,
  send,
  verifyPassword,
  writeJsonFile
} = require("./_auth");

const FILE_PATH = "site-settings.json";
const MAX_TEXT = 2000;
const MAX_MEDIA = 2000000;
const ACCENT_PATTERN = /^#[0-9a-f]{6}$/i;
const SOCIAL_KEYS = ["instagram", "youtube", "linkedin", "github", "behance", "artstation", "twitter", "email"];

function gridColumns(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(4, Math.max(1, Math.round(parsed))) : 3;
}

function field(value, max = MAX_TEXT) {
  return String(value ?? "").trim().slice(0, max);
}

function safeUrl(value) {
  const raw = field(value);
  if (!raw || /^\s*(javascript|data|vbscript):/i.test(raw)) return "";
  if (/^(https?:|mailto:)/i.test(raw)) return raw;
  if (/^(\/|\.\/|\.\.\/|#)/.test(raw)) return raw;
  return "";
}

function safeMedia(value) {
  const raw = field(value, MAX_MEDIA);
  if (!raw) return "";
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i.test(raw)) return raw.replace(/\s+/g, "");
  return safeUrl(raw);
}

const DEFAULT_HERO_SKILLS = ["3D Modelling", "Shading & Texturing", "3D Animation", "3D Tracking", "Lighting", "Rendering", "Compositing", "Sound Design"];
const DEFAULT_HERO_SOFTWARE = [{ name: "Blender", detail: "3D & Animation" }, { name: "DaVinci Resolve", detail: "Color & Editing" }];
const DEFAULT_HERO_PIPELINE = { enabled: true, bgColor: "rgba(0,0,0,0)", nodeColor: "#3a3a3a", nodeBorderColor: "#5a5a5a", nodeTextColor: "#efefef", nodeBarColor: "#d8b88a", nodeOpacity: 0.72, pathColor: "rgba(155,155,155,0.22)", pulseColor: "rgba(255,214,150,0.95)", pulseEnabled: true, nodePositions: [] };

function hexOrRgba(value, fallback) {
  const raw = field(value, 40);
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(raw)) return raw;
  return fallback;
}

function normalizeHeroSkills(value) {
  const src = Array.isArray(value) ? value : DEFAULT_HERO_SKILLS;
  const items = src.map((s) => field(s, 60)).filter(Boolean).slice(0, 20);
  return items.length ? items : DEFAULT_HERO_SKILLS.slice();
}

function normalizeHeroSoftware(value) {
  const src = Array.isArray(value) ? value : DEFAULT_HERO_SOFTWARE;
  const items = src.map((s) => {
    if (typeof s === "string") return { name: field(s, 60), detail: "" };
    if (!s || typeof s !== "object") return null;
    return { name: field(s.name, 60), detail: field(s.detail, 60) };
  }).filter((s) => s && s.name).slice(0, 20);
  return items.length ? items : DEFAULT_HERO_SOFTWARE.map((s) => ({ ...s }));
}

function normalizeHeroPositions(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).map((p) => {
    if (!p || typeof p !== "object") return null;
    const x = Number(p.x), y = Number(p.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: Math.min(98, Math.max(2, x)), y: Math.min(98, Math.max(2, y)) };
  }).filter(Boolean);
}

function normalizeHeroPipeline(value) {
  const p = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const d = DEFAULT_HERO_PIPELINE;
  const opacity = Number(p.nodeOpacity);
  return {
    enabled: p.enabled !== false,
    bgColor: hexOrRgba(p.bgColor, d.bgColor),
    nodeColor: hexOrRgba(p.nodeColor, d.nodeColor),
    nodeBorderColor: hexOrRgba(p.nodeBorderColor, d.nodeBorderColor),
    nodeTextColor: hexOrRgba(p.nodeTextColor, d.nodeTextColor),
    nodeBarColor: hexOrRgba(p.nodeBarColor, d.nodeBarColor),
    nodeOpacity: Number.isFinite(opacity) ? Math.min(1, Math.max(0.1, opacity)) : d.nodeOpacity,
    pathColor: hexOrRgba(p.pathColor, d.pathColor),
    pulseColor: hexOrRgba(p.pulseColor, d.pulseColor),
    pulseEnabled: p.pulseEnabled !== false,
    nodePositions: normalizeHeroPositions(p.nodePositions)
  };
}

function hexToRgb(hex) {
  const value = hex.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function accentSoft(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, 0.12)`;
}

function normalizeCustomSocials(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      return {
        label: field(item.label, 60),
        url: safeUrl(item.url)
      };
    })
    .filter((item) => item && (item.label || item.url))
    .slice(0, 20);
}

function normalizeSettings(source = {}) {
  const input = source && typeof source === "object" && !Array.isArray(source) ? source : {};
  const accent = ACCENT_PATTERN.test(field(input.accent)) ? field(input.accent) : "#d8b88a";
  const socials = {};
  SOCIAL_KEYS.forEach((key) => {
    socials[key] = safeUrl(input.socials && input.socials[key]);
  });

  return {
    siteName: field(input.siteName, 160),
    brandMark: field(input.brandMark, 8),
    role: field(input.role, 160),
    tagline: field(input.tagline, 300),
    logo: safeMedia(input.logo),
    logoDark: safeMedia(input.logoDark),
    favicon: safeMedia(input.favicon),
    accent,
    accentSoft: accentSoft(accent),
    homeProjectsPerRow: gridColumns(input.homeProjectsPerRow),
    projectsProjectsPerRow: gridColumns(input.projectsProjectsPerRow),
    socials,
    customSocials: normalizeCustomSocials(input.customSocials),
    contactEmail: safeUrl(input.contactEmail),
    phone: field(input.phone, 80),
    location: field(input.location, 120),
    availability: field(input.availability, 160),
    resumeUrl: safeUrl(input.resumeUrl),
    copyright: field(input.copyright, 200),
    seoTitle: field(input.seoTitle, 180),
    seoDescription: field(input.seoDescription, 320),
    heroSkills: normalizeHeroSkills(input.heroSkills),
    heroSoftware: normalizeHeroSoftware(input.heroSoftware),
    heroPipeline: normalizeHeroPipeline(input.heroPipeline)
  };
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
      send(res, 200, { settings: normalizeSettings(data || {}) });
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

      await writeJsonFile(config, FILE_PATH, normalizeSettings(body), `Update portfolio site settings (${new Date().toISOString()})`);
      send(res, 200, { ok: true });
    } catch (err) {
      send(res, 502, { error: err.message });
    }
    return;
  }

  res.setHeader("Allow", "GET, POST, OPTIONS");
  send(res, 405, { error: "Method not allowed." });
};
