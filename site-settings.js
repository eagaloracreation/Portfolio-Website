(function () {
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

  const DEFAULTS = {
    siteName: "Atharva Muthal",
    brandMark: "AM",
    role: "3D Artist and Video Editor",
    tagline: "Specializing in 3D animation, compositing, and post-production workflows in Blender and DaVinci Resolve.",
    logo: "",
    logoDark: "",
    favicon: "",
    accent: "#2dd4bf",
    accentSoft: "rgba(45, 212, 191, 0.12)",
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
    heroPipeline: DEFAULT_HERO_PIPELINE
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
    const p = value && typeof value === "object" && !Array.isArray(value) ? value : {};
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
      nodePositions: normalizeHeroPositions(Array.isArray(p.nodePositions) ? p.nodePositions : d.nodePositions),
      nodes: normalizeHeroNodes(Array.isArray(p.nodes) ? p.nodes : d.nodes),
      connections: normalizeHeroConnections(Array.isArray(p.connections) ? p.connections : d.connections),
      start: normalizeHeroTerminal(p.start, d.start),
      end: normalizeHeroTerminal(p.end, d.end),
      graphReady: p.graphReady === undefined ? d.graphReady : p.graphReady === true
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

  function installSiteSurface() {
    let style = document.getElementById("siteSurfaceStyle");
    if (!style) {
      style = document.createElement("style");
      style.id = "siteSurfaceStyle";
      document.head.appendChild(style);
    }
    style.textContent = [
      ":root { --timeline-progress: 0; }",
      "html { background-color: var(--bg-primary, #0d0d0d); }",
      "body { background-color: transparent !important; }",
      "body::before {",
      "  content: \"\";",
      "  position: fixed;",
      "  inset: 0;",
      "  z-index: -1;",
      "  pointer-events: none;",
      "  background-color: var(--bg-primary, #0d0d0d);",
      "  background-image:",
      "    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='46' viewBox='0 0 80 46'%3E%3Cpath d='M0 23 L40 0 L80 23 L40 46 Z' fill='none' stroke='%23ffffff' stroke-opacity='0.045' stroke-width='1'/%3E%3Cpath d='M40 0 V46 M0 23 H80' fill='none' stroke='%23ffffff' stroke-opacity='0.025' stroke-width='1'/%3E%3C/svg%3E\"),",
      "    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)' opacity='0.075'/%3E%3C/svg%3E\");",
      "  background-size: 80px 46px, 180px 180px;",
      "  background-position: 0 0, 13px 29px;",
      "  background-repeat: repeat, repeat;",
      "}",
      "#siteScrollTimeline {",
      "  position: absolute;",
      "  top: 100%;",
      "  left: 0;",
      "  right: 0;",
      "  height: 16px;",
      "  z-index: 80;",
      "  background-color: rgba(8, 8, 8, 0.72);",
      "  border-bottom: 1px solid rgba(255, 255, 255, 0.1);",
      "  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.32);",
      "  backdrop-filter: blur(6px);",
      "  -webkit-backdrop-filter: blur(6px);",
      "  cursor: ew-resize;",
      "  touch-action: none;",
      "  user-select: none;",
      "}",
      "body > #siteScrollTimeline { position: fixed; top: 64px; }",
      "#siteScrollTimeline:focus-visible { outline: 1px solid var(--accent, #2dd4bf); outline-offset: -1px; }",
      "#siteScrollTimeline .site-scroll-timeline-ticks {",
      "  position: absolute;",
      "  inset: 0;",
      "  pointer-events: none;",
      "  opacity: 0.92;",
      "  background-image:",
      "    repeating-linear-gradient(to right, rgba(255,255,255,0.32) 0 1px, transparent 1px 10%),",
      "    repeating-linear-gradient(to right, rgba(255,255,255,0.16) 0 1px, transparent 1px 2%),",
      "    repeating-linear-gradient(to right, rgba(255,255,255,0.07) 0 1px, transparent 1px 14px);",
      "  background-size: 100% 16px, 100% 11px, 100% 5px;",
      "  background-position: left bottom, left bottom, left bottom;",
      "  background-repeat: no-repeat;",
      "}",
      "#siteScrollTimeline .site-scroll-timeline-fill {",
      "  position: absolute;",
      "  top: 0;",
      "  bottom: 0;",
      "  left: 9px;",
      "  width: calc(100% - 18px);",
      "  background: linear-gradient(90deg, transparent, var(--accent-soft, rgba(45,212,191,0.12)));",
      "  opacity: 0.9;",
      "  pointer-events: none;",
      "  transform-origin: left center;",
      "  transform: scaleX(var(--timeline-progress, 0));",
      "  will-change: transform;",
      "}",
      "#siteScrollTimeline .site-scroll-timeline-playhead {",
      "  position: absolute;",
      "  top: 0;",
      "  bottom: 0;",
      "  left: 9px;",
      "  right: 9px;",
      "  pointer-events: none;",
      "}",
      "#siteScrollTimeline .site-scroll-timeline-playhead-inner {",
      "  position: absolute;",
      "  top: 0;",
      "  bottom: 0;",
      "  left: calc(var(--timeline-progress, 0) * 100%);",
      "  width: 18px;",
      "  transform: translateX(-50%);",
      "  will-change: left;",
      "}",
      "#siteScrollTimeline .site-scroll-timeline-line {",
      "  position: absolute;",
      "  top: 0;",
      "  bottom: 0;",
      "  left: 50%;",
      "  width: 2px;",
      "  transform: translateX(-50%);",
      "  background-color: var(--accent, #2dd4bf);",
      "  opacity: 0.95;",
      "  box-shadow: 0 0 10px var(--accent, #2dd4bf);",
      "}",
      "#siteScrollTimeline .site-scroll-timeline-cap {",
      "  position: absolute;",
      "  top: 0;",
      "  left: 50%;",
      "  width: 0;",
      "  height: 0;",
      "  transform: translateX(-50%);",
      "  border-left: 5px solid transparent;",
      "  border-right: 5px solid transparent;",
      "  border-top: 7px solid var(--accent, #2dd4bf);",
      "  opacity: 0.95;",
      "  filter: drop-shadow(0 0 5px var(--accent, #2dd4bf));",
      "}"
    ].join("\n");
  }

  function getMaxScroll() {
    const root = document.documentElement;
    const bodyHeight = document.body ? document.body.scrollHeight : 0;
    return Math.max(0, Math.max(root.scrollHeight, bodyHeight) - root.clientHeight);
  }

  function setTimelineProgress(ratio) {
    const clamped = Math.min(1, Math.max(0, Number(ratio) || 0));
    document.documentElement.style.setProperty("--timeline-progress", clamped.toFixed(4));
    window.__siteScrollProgress = clamped;
    const bar = document.getElementById("siteScrollTimeline");
    if (bar) bar.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
  }

  function updateScrollTimeline() {
    const max = getMaxScroll();
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    setTimelineProgress(max > 0 ? y / max : 0);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function scrubTimelineTo(clientX) {
    const bar = document.getElementById("siteScrollTimeline");
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setTimelineProgress(ratio);
    window.scrollTo({ top: ratio * getMaxScroll(), behavior: "auto" });
  }

  function installSmoothAnchorScroll() {
    if (!document.body || document.body.dataset.smoothAnchorsReady) return;
    document.body.dataset.smoothAnchorsReady = "1";
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link || link.getAttribute("target") === "_blank") return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      let target = null;
      try { target = document.querySelector(href); } catch (_) { return; }
      if (!target) return;
      event.preventDefault();
      const header = document.querySelector("header");
      const headerH = header ? header.getBoundingClientRect().height : 0;
      const top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerH - 12;
      smoothScrollTo(top);
      const hash = href.slice(1);
      if (hash && window.history && window.history.pushState) window.history.pushState(null, "", href);
    });
  }

  function installSmoothWheelScroll() {
    if (!document.body || document.body.dataset.smoothWheelReady) return;
    if (prefersReducedMotion()) return;
    // Coarse pointer usually means touch; keep native momentum there.
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;

    document.body.dataset.smoothWheelReady = "1";
    let target = window.scrollY || document.documentElement.scrollTop || 0;
    let current = target;
    let raf = 0;
    let lastTouch = 0;

    const maxScroll = () => getMaxScroll();
    const clamp = (v) => Math.min(maxScroll(), Math.max(0, v));
    const isScrollable = (el) => {
      if (!el || el === document.body || el === document.documentElement) return false;
      const style = window.getComputedStyle(el);
      const oy = style.overflowY;
      const canScrollY = (oy === "auto" || oy === "scroll" || oy === "overlay") && el.scrollHeight > el.clientHeight + 1;
      return canScrollY;
    };
    const findScrollable = (node) => {
      let el = node instanceof Element ? node : null;
      while (el && el !== document.body) {
        if (isScrollable(el)) return el;
        el = el.parentElement;
      }
      return null;
    };
    const normalizeDelta = (event) => {
      let dy = event.deltaY;
      if (event.deltaMode === 1) dy *= 60; // lines (1.5x)
      else if (event.deltaMode === 2) dy *= window.innerHeight; // pages
      else dy *= 1.5; // pixel wheel deltas
      // Cap extreme deltas (some mice/drivers) to avoid big jumps.
      const cap = Math.max(180, window.innerHeight * 0.9);
      return Math.max(-cap, Math.min(cap, dy));
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      current = target = window.scrollY || document.documentElement.scrollTop || 0;
    };
    const animate = () => {
      raf = 0;
      const diff = target - current;
      if (Math.abs(diff) < 0.5) {
        current = target;
        window.scrollTo(0, current);
        return;
      }
      // Exponential ease-out gives a soft stop after a wheel tick.
      current += diff * 0.22;
      window.scrollTo(0, current);
      raf = requestAnimationFrame(animate);
    };

    window.addEventListener("touchstart", () => { lastTouch = Date.now(); stop(); }, { passive: true });
    window.addEventListener("wheel", (event) => {
      if (event.defaultPrevented || event.ctrlKey) return; // keep pinch-zoom/trackpad zoom native
      if (Date.now() - lastTouch < 800) return; // ignore synthetic/after-touch wheels
      if (findScrollable(event.target)) return; // don't hijack inner scrollers
      const delta = normalizeDelta(event);
      if (!delta) return;

      // Only apply to mouse-like wheel ticks; let high-precision trackpads keep native inertia.
      // deltaMode 1 is "lines" (classic mouse wheel). For pixel mode, treat large steps as mouse.
      const mouseLike = event.deltaMode === 1 || Math.abs(delta) >= 60;
      if (!mouseLike) return;

      event.preventDefault();
      const from = window.scrollY || document.documentElement.scrollTop || 0;
      if (!raf) {
        current = from;
        target = from;
      }
      target = clamp(target + delta);
      if (!raf) raf = requestAnimationFrame(animate);
    }, { passive: false });

    // Keep state in sync when user scrolls via scrollbar/keyboard/touch.
    window.addEventListener("scroll", () => {
      if (!raf) {
        current = target = window.scrollY || document.documentElement.scrollTop || 0;
      }
    }, { passive: true });
    window.addEventListener("keydown", (event) => {
      const keys = ["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", "Space"];
      if (keys.includes(event.key)) stop();
    });
    window.addEventListener("resize", () => { target = clamp(target); current = clamp(current); });
  }

  function smoothScrollTo(targetY) {
    const max = getMaxScroll();
    const endY = Math.min(max, Math.max(0, Number(targetY) || 0));
    window.scrollTo({ top: endY, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function installScrollTimeline() {
    if (!document.body) return;
    let bar = document.getElementById("siteScrollTimeline");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "siteScrollTimeline";
      bar.setAttribute("role", "slider");
      bar.setAttribute("aria-label", "Scroll timeline");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      bar.setAttribute("aria-valuenow", "0");
      bar.setAttribute("tabindex", "0");
      bar.innerHTML = '<div class="site-scroll-timeline-ticks"></div>' +
        '<div class="site-scroll-timeline-fill"></div>' +
        '<div class="site-scroll-timeline-playhead"><div class="site-scroll-timeline-playhead-inner"><span class="site-scroll-timeline-line"></span><span class="site-scroll-timeline-cap"></span></div></div>';
      const header = document.querySelector("header");
      const anchor = header && (header.querySelector("nav") || header.querySelector(".page-container"));
      if (header && anchor) anchor.insertAdjacentElement("afterend", bar);
      else document.body.appendChild(bar);
    }
    if (!bar.dataset.timelineReady) {
      bar.dataset.timelineReady = "1";
      let dragging = false;
      bar.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        dragging = true;
        try { bar.setPointerCapture(event.pointerId); } catch (_) {}
        scrubTimelineTo(event.clientX);
      });
      bar.addEventListener("pointermove", (event) => {
        if (dragging) scrubTimelineTo(event.clientX);
      });
      const endDrag = (event) => {
        if (!dragging) return;
        dragging = false;
        try { if (event && event.pointerId !== undefined) bar.releasePointerCapture(event.pointerId); } catch (_) {}
      };
      bar.addEventListener("pointerup", endDrag);
      bar.addEventListener("pointercancel", endDrag);
      bar.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 0.1 : 0.02;
        const current = window.__siteScrollProgress || 0;
        let next = current;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + step;
        else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - step;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = 1;
        else return;
        event.preventDefault();
        next = Math.min(1, Math.max(0, next));
        setTimelineProgress(next);
        smoothScrollTo(next * getMaxScroll());
      });
    }
    updateScrollTimeline();
  }

  let timelineTicking = false;
  function queueTimelineUpdate() {
    if (timelineTicking) return;
    timelineTicking = true;
    const run = () => {
      timelineTicking = false;
      updateScrollTimeline();
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else run();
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
    window.__siteAccent = parts.hex;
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

  installSiteSurface();
  const onReady = () => {
    installScrollTimeline();
    installSmoothAnchorScroll();
    installSmoothWheelScroll();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady, { once: true });
  } else {
    onReady();
  }
  window.addEventListener("scroll", queueTimelineUpdate, { passive: true });
  window.addEventListener("resize", queueTimelineUpdate);

  fetch(`site-settings.json?v=${Date.now()}`, { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Settings unavailable"))))
    .then((data) => apply(data))
    .catch(() => apply(DEFAULTS));
})();
