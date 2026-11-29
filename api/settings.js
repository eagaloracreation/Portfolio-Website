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
const DEFAULT_HERO_NODES = [
  {
    id: "n1",
    label: "3D Modelling",
    x: 18.88,
    y: 20.18
  },
  {
    id: "n2",
    label: "Shading & Texturing",
    x: 47.17,
    y: 12.6
  },
  {
    id: "n3",
    label: "3D Animation",
    x: 82.17,
    y: 18.41
  },
  {
    id: "n4",
    label: "3D Tracking",
    x: 67.38,
    y: 37.44
  },
  {
    id: "n5",
    label: "Lighting",
    x: 29.47,
    y: 42.44
  },
  {
    id: "n6",
    label: "Rendering",
    x: 41.47,
    y: 67.12
  },
  {
    id: "n7",
    label: "Compositing",
    x: 69.67,
    y: 66.96
  },
  {
    id: "n8",
    label: "Sound Design",
    x: 51.32,
    y: 94.93
  }
];
const DEFAULT_HERO_CONNECTIONS = [
  {
    id: "c1",
    from: -1,
    fromPoint: 0,
    to: 0,
    toPoint: 3,
    preset: "smooth",
    c1x: 8,
    c1y: 0,
    c2x: -8,
    c2y: 0
  },
  {
    id: "c2",
    from: 0,
    fromPoint: 1,
    to: 1,
    toPoint: 3,
    preset: "custom",
    c1x: 4.88,
    c1y: 2.26,
    c2x: -5.1,
    c2y: -1.94
  },
  {
    id: "c3",
    from: 1,
    fromPoint: 1,
    to: 2,
    toPoint: 3,
    preset: "smooth",
    c1x: 11.98,
    c1y: 0,
    c2x: -11.98,
    c2y: 0
  },
  {
    id: "c6",
    from: 4,
    fromPoint: 1,
    to: 5,
    toPoint: 3,
    preset: "smooth",
    c1x: 11.5,
    c1y: 0,
    c2x: -11.5,
    c2y: 0
  },
  {
    id: "c7",
    from: 5,
    fromPoint: 1,
    to: 6,
    toPoint: 3,
    preset: "smooth",
    c1x: 8,
    c1y: 0,
    c2x: -8,
    c2y: 0
  },
  {
    id: "c9",
    from: 7,
    fromPoint: 1,
    to: -2,
    toPoint: 0,
    preset: "smooth",
    c1x: 8,
    c1y: 0,
    c2x: -8,
    c2y: 0
  },
  {
    id: "c11",
    from: 6,
    fromPoint: 2,
    to: 7,
    toPoint: 3,
    preset: "custom",
    c1x: 0,
    c1y: 14.09,
    c2x: -15.43,
    c2y: -11.52
  },
  {
    id: "c12",
    from: 2,
    fromPoint: 1,
    to: 3,
    toPoint: 3,
    preset: "custom",
    c1x: 16.98,
    c1y: 9.19,
    c2x: -14.87,
    c2y: -7.49
  },
  {
    id: "c13",
    from: 3,
    fromPoint: 1,
    to: 4,
    toPoint: 3,
    preset: "custom",
    c1x: 10.27,
    c1y: 26.94,
    c2x: -14.31,
    c2y: -24.16
  }
];
const DEFAULT_HERO_PIPELINE = { enabled: true, bgColor: "rgba(0,0,0,0)", nodeColor: "#3a3a3a", nodeBorderColor: "#5a5a5a", nodeTextColor: "#efefef", nodeBarColor: "#d8b88a", nodeOpacity: 1, pathColor: "rgba(155,155,155,0.22)", pulseColor: "rgba(255,214,150,0.95)", pulseEnabled: true, nodePositions: DEFAULT_HERO_NODES.map(({ x, y }) => ({ x, y })), nodes: DEFAULT_HERO_NODES, connections: DEFAULT_HERO_CONNECTIONS, start: { x: 2.88, y: 20.18, angle: 0 }, end: { x: 67.32, y: 94.93, angle: 180 }, graphReady: true };
const HERO_POINT_NAMES = ["top", "right", "bottom", "left"];
const HERO_START = -1;
const HERO_END = -2;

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

function clampNumber(value, min, max, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

function normalizeHeroNodes(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.slice(0, 20).map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const label = field(item.label, 60);
    if (!label) return null;
    let id = field(item.id, 40) || `n${index + 1}`;
    if (seen.has(id)) id = `n${index + 1}`;
    seen.add(id);
    return {
      id,
      label,
      x: clampNumber(item.x, 2, 98, 50),
      y: clampNumber(item.y, 2, 98, 50)
    };
  }).filter(Boolean);
}

function normalizeHeroPoint(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const rounded = Math.round(parsed);
  return ((rounded % HERO_POINT_NAMES.length) + HERO_POINT_NAMES.length) % HERO_POINT_NAMES.length;
}

function normalizeHeroTerminal(value, fallback) {
  const src = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const angle = clampNumber(src.angle, 0, 359, fallback.angle);
  return {
    x: +clampNumber(src.x, -10, 110, fallback.x).toFixed(2),
    y: +clampNumber(src.y, -10, 110, fallback.y).toFixed(2),
    angle: Math.round(((angle % 360) + 360) % 360)
  };
}

function normalizeHeroConnections(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.slice(0, 60).map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const fromRaw = Number(item.from), toRaw = Number(item.to);
    if (!Number.isFinite(fromRaw) || !Number.isFinite(toRaw)) return null;
    let f = Math.round(fromRaw), t = Math.round(toRaw);
    if (t === HERO_START) t = HERO_END;
    const fromPoint = normalizeHeroPoint(item.fromPoint, item.fromPin === "bottom" ? 2 : 1);
    const toPoint = normalizeHeroPoint(item.toPoint, 3);
    if (f < HERO_END || t < HERO_END || f > 19 || t > 19) return null;
    if (f === t && fromPoint === toPoint) return null;
    let id = field(item.id, 40) || `c${index + 1}`;
    if (seen.has(id)) id = `c${index + 1}`;
    seen.add(id);
    return {
      id,
      from: f,
      fromPoint,
      to: t,
      toPoint,
      preset: field(item.preset, 24) || "custom",
      c1x: clampNumber(item.c1x, -60, 60, 0),
      c1y: clampNumber(item.c1y, -60, 60, 0),
      c2x: clampNumber(item.c2x, -60, 60, 0),
      c2y: clampNumber(item.c2y, -60, 60, 0)
    };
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
    nodePositions: normalizeHeroPositions(Array.isArray(p.nodePositions) ? p.nodePositions : d.nodePositions),
    nodes: normalizeHeroNodes(Array.isArray(p.nodes) ? p.nodes : d.nodes),
    connections: normalizeHeroConnections(Array.isArray(p.connections) ? p.connections : d.connections),
    start: normalizeHeroTerminal(p.start, d.start),
    end: normalizeHeroTerminal(p.end, d.end),
    graphReady: p.graphReady === undefined ? d.graphReady : p.graphReady === true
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
  const accent = ACCENT_PATTERN.test(field(input.accent)) ? field(input.accent) : "#2dd4bf";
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
