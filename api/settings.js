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
    seoDescription: field(input.seoDescription, 320)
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
