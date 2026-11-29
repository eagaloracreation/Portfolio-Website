(function () {
  const DEFAULTS = {
    siteName: "Atharva Muthal",
    brandMark: "AM",
    role: "3D Artist and Video Editor",
    tagline: "Specializing in 3D animation, compositing, and post-production workflows in Blender and DaVinci Resolve.",
    logo: "",
    logoDark: "",
    favicon: "",
    accent: "#d8b88a",
    accentSoft: "rgba(216, 184, 138, 0.12)",
    homeProjectsPerRow: 3,
    projectsProjectsPerRow: 3,
    socials: {
      instagram: "https://www.instagram.com/",
      youtube: "https://www.youtube.com/",
      linkedin: "https://www.linkedin.com/",
      github: "",
      behance: "",
      artstation: "",
      twitter: "",
      email: "mailto:atharvamuthal@gmail.com"
    },
    customSocials: [],
    contactEmail: "mailto:atharvamuthal@gmail.com",
    phone: "",
    location: "",
    availability: "",
    resumeUrl: "",
    copyright: "© {year} Atharva Muthal. All rights reserved.",
    seoTitle: "Atharva Muthal — 3D Artist & Video Editor",
    seoDescription: "Portfolio of Atharva Muthal, a 3D artist and video editor creating cinematic animation, product visuals and post-production work.",
    heroSkills: ["3D Modelling", "Shading & Texturing", "3D Animation", "3D Tracking", "Lighting", "Rendering", "Compositing", "Sound Design"],
    heroSoftware: [{ name: "Blender", detail: "3D & Animation" }, { name: "DaVinci Resolve", detail: "Color & Editing" }],
    heroPipeline: {
      enabled: true,
      bgColor: "rgba(0,0,0,0)",
      nodeColor: "#3a3a3a",
      nodeBorderColor: "#5a5a5a",
      nodeTextColor: "#efefef",
      nodeBarColor: "#d8b88a",
      nodeOpacity: 0.72,
      pathColor: "rgba(155,155,155,0.22)",
      pulseColor: "rgba(255,214,150,0.95)",
      pulseEnabled: true,
      nodePositions: [],
      nodes: [],
      connections: [],
      start: { x: 12, y: 14, angle: 0 },
      end: { x: 90, y: 88, angle: 180 },
      graphReady: false
    }
  };

  const HERO_POINT_NAMES = ["top", "right", "bottom", "left"];
  const HERO_START = -1;
  const HERO_END = -2;

  window.siteSettings = Object.assign({}, DEFAULTS, { socials: Object.assign({}, DEFAULTS.socials) });
  window.getSiteSetting = function (key) {
    return window.siteSettings[key] || DEFAULTS[key] || "";
  };

  function safeUrl(value) {
    const raw = String(value ?? "").trim();
    if (!raw || /^\s*(javascript|data|vbscript):/i.test(raw)) return "";
    if (/^(https?:|mailto:)/i.test(raw)) return raw;
    if (/^(\/|\.\/|\.\.\/|#)/.test(raw)) return raw;
    return "";
  }

  function safeMedia(value) {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i.test(raw)) return raw.replace(/\s+/g, "");
    return safeUrl(raw);
  }

  function escapeAttr(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }

  function accentParts(color) {
    const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULTS.accent;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const light = [r, g, b].map((value) => Math.round(value + (255 - value) * 0.35).toString(16).padStart(2, "0")).join("");
    return { hex, soft: `rgba(${r}, ${g}, ${b}, 0.12)`, light: `#${light}` };
  }

  function cssClass(name) {
    return "." + name.replace(/([:#\[\]\/])/g, "\\$1");
  }

  function gridColumns(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(4, Math.max(1, Math.round(parsed))) : 3;
  }

  function normalizeHeroSkills(value) {
    const src = Array.isArray(value) ? value : DEFAULTS.heroSkills;
    const items = src.map((s) => String(s ?? "").trim().slice(0, 60)).filter(Boolean).slice(0, 20);
    return items.length ? items : DEFAULTS.heroSkills.slice();
  }

  function normalizeHeroSoftware(value) {
    const src = Array.isArray(value) ? value : DEFAULTS.heroSoftware;
    const items = src.map((s) => {
      if (typeof s === "string") return { name: s.trim().slice(0, 60), detail: "" };
      if (!s || typeof s !== "object") return null;
      return { name: String(s.name ?? "").trim().slice(0, 60), detail: String(s.detail ?? "").trim().slice(0, 60) };
    }).filter((s) => s && s.name).slice(0, 20);
    return items.length ? items : DEFAULTS.heroSoftware.map((s) => ({ ...s }));
  }

  function hexOrRgba(value, fallback) {
    const raw = String(value ?? "").trim();
    if (/^#[0-9a-f]{6}$/i.test(raw)) return raw;
    if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(raw)) return raw;
    return fallback;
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
      const label = String(item.label ?? "").trim().slice(0, 60);
      if (!label) return null;
      let id = String(item.id ?? "").trim().slice(0, 40) || `n${index + 1}`;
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
      let id = String(item.id ?? "").trim().slice(0, 40) || `c${index + 1}`;
      if (seen.has(id)) id = `c${index + 1}`;
      seen.add(id);
      return {
        id,
        from: f,
        fromPoint,
        to: t,
        toPoint,
        preset: String(item.preset ?? "custom").trim().slice(0, 24) || "custom",
        c1x: clampNumber(item.c1x, -60, 60, 0),
        c1y: clampNumber(item.c1y, -60, 60, 0),
        c2x: clampNumber(item.c2x, -60, 60, 0),
        c2y: clampNumber(item.c2y, -60, 60, 0)
      };
    }).filter(Boolean);
  }

  function normalizeHeroPipeline(value) {
    const p = value && typeof value === "object" ? value : {};
    const d = DEFAULTS.heroPipeline;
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
      nodePositions: normalizeHeroPositions(p.nodePositions),
      nodes: normalizeHeroNodes(p.nodes),
      connections: normalizeHeroConnections(p.connections),
      start: normalizeHeroTerminal(p.start, d.start),
      end: normalizeHeroTerminal(p.end, d.end),
      graphReady: p.graphReady === true
    };
  }

  function applyGridSettings(settings) {
    const values = {
      home: gridColumns(settings.homeProjectsPerRow),
      projects: gridColumns(settings.projectsProjectsPerRow)
    };
    Object.entries(values).forEach(([scope, columns]) => {
      const prefix = scope === "home" ? "home-grid" : "projects-grid";
      rootStyle.setProperty(`--${prefix}-cols`, String(columns));
      rootStyle.setProperty(`--${prefix}-sm`, String(Math.min(columns, 2)));
      rootStyle.setProperty(`--${prefix}-lg`, String(Math.min(columns, 3)));
      rootStyle.setProperty(`--${prefix}-xl`, String(columns));
    });
  }

  const rootStyle = document.documentElement.style;

  function buildAccentCss(parts) {
    return [
      `:root { --accent: ${parts.hex}; --accent-soft: ${parts.soft}; }`,
      `${cssClass("text-[#d8b88a]")} { color: ${parts.hex} !important; }`,
      `${cssClass("hover:text-[#d8b88a]")}:hover { color: ${parts.hex} !important; }`,
      `${cssClass("bg-[#d8b88a]")} { background-color: ${parts.hex} !important; }`,
      `${cssClass("hover:bg-[#d8b88a]")}:hover { background-color: ${parts.hex} !important; }`,
      `${cssClass("border-[#d8b88a]")} { border-color: ${parts.hex} !important; }`,
      `${cssClass("selection:bg-[#d8b88a]/25")}::selection { background-color: ${parts.soft} !important; }`,
      `[stroke="#d8b88a"] { stroke: ${parts.hex} !important; }`,
      `[fill="#d8b88a"] { fill: ${parts.hex} !important; }`,
      `body[data-site-page="project"] .btn-primary:hover, body[data-site-page="project"] .row-button:hover { background-color: ${parts.light} !important; border-color: ${parts.light} !important; color: #0d0d0d !important; }`
    ].join("\n");
  }

  function setOptionalText(selector, value) {
    const node = document.querySelector(selector);
    if (!node) return;
    node.textContent = value || "";
    node.hidden = !value;
  }

  function apply(settings) {
    const src = settings || {};
    const next = Object.assign({}, DEFAULTS, src, { socials: Object.assign({}, DEFAULTS.socials, src.socials || {}) });
    next.heroSkills = normalizeHeroSkills(src.heroSkills);
    next.heroSoftware = normalizeHeroSoftware(src.heroSoftware);
    next.heroPipeline = normalizeHeroPipeline(src.heroPipeline);
    // Convenient shape for hero renderer
    next.heroSettings = { skills: next.heroSkills, software: next.heroSoftware, pipeline: next.heroPipeline };
    window.siteSettings = next;

    const parts = accentParts(next.accent);
    const root = document.documentElement;
    root.style.setProperty("--accent", parts.hex);
    root.style.setProperty("--accent-soft", parts.soft);
    applyGridSettings(next);

    let style = document.getElementById("siteAccentStyle");
    if (!style) {
      style = document.createElement("style");
      style.id = "siteAccentStyle";
      document.head.appendChild(style);
    }
    style.textContent = buildAccentCss(parts);

    document.querySelectorAll("[data-site-field]").forEach((node) => {
      const key = node.getAttribute("data-site-field");
      if (Object.prototype.hasOwnProperty.call(next, key)) node.textContent = next[key] || "";
    });

    document.querySelectorAll("[data-site-brand]").forEach((node) => {
      const logo = safeMedia(next.logo);
      if (logo) {
        node.innerHTML = `<img src="${escapeAttr(logo)}" alt="${escapeAttr(next.siteName)}" style="display:block;max-width:150px;max-height:32px;width:auto;height:auto;object-fit:contain;" />`;
      } else {
        node.textContent = next.siteName || DEFAULTS.siteName;
      }
    });

    document.querySelectorAll("[data-social]").forEach((link) => {
      const key = link.getAttribute("data-social");
      const url = safeUrl(next.socials[key]);
      const holder = link.closest("li") || link.parentElement;
      if (!url) {
        if (holder) holder.hidden = true;
        link.removeAttribute("href");
        return;
      }
      if (holder) holder.hidden = false;
      link.href = url;
      if (/^https?:/i.test(url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    });

    const customHolder = document.getElementById("customSocialLinks");
    if (customHolder) {
      customHolder.innerHTML = "";
      (Array.isArray(next.customSocials) ? next.customSocials : []).forEach((item) => {
        const url = safeUrl(item.url);
        const label = String(item.label || "").trim();
        if (!url || !label) return;
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = url;
        link.className = "group inline-flex items-center gap-1.5 text-[#f5f5f5] hover:text-[#d8b88a] transition-colors";
        link.textContent = label;
        const arrow = document.createElement("span");
        arrow.className = "text-[#666666] group-hover:text-[#d8b88a] transition-colors";
        arrow.textContent = "↗";
        link.appendChild(arrow);
        if (/^https?:/i.test(url)) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        li.appendChild(link);
        customHolder.appendChild(li);
      });
    }

    setOptionalText("#siteAvailability", next.availability);
    setOptionalText("#siteLocation", next.location);

    const resume = document.querySelector("[data-site-resume]");
    if (resume) {
      const url = safeUrl(next.resumeUrl);
      resume.hidden = !url;
      if (url) resume.href = url;
    }

    const copyright = String(next.copyright || DEFAULTS.copyright).replace("{year}", String(new Date().getFullYear()));
    document.querySelectorAll("[data-site-copyright]").forEach((node) => {
      node.textContent = copyright;
    });

    const description = document.querySelector('meta[name="description"]');
    if (description && next.seoDescription) description.setAttribute("content", next.seoDescription);

    if (document.body && document.body.getAttribute("data-site-page") === "home" && next.seoTitle) {
      document.title = next.seoTitle;
    }

    const favicon = safeMedia(next.favicon);
    if (favicon) {
      let icon = document.querySelector('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }
      icon.href = favicon;
    }

    window.dispatchEvent(new CustomEvent("siteSettingsApplied", { detail: next }));
  }

  fetch(`site-settings.json?v=${Date.now()}`, { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Settings unavailable"))))
    .then((data) => apply(data))
    .catch(() => apply(DEFAULTS));
})();
