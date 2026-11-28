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
    seoDescription: "Portfolio of Atharva Muthal, a 3D artist and video editor creating cinematic animation, product visuals and post-production work."
  };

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
    const next = Object.assign({}, DEFAULTS, settings || {}, { socials: Object.assign({}, DEFAULTS.socials, (settings && settings.socials) || {}) });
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
