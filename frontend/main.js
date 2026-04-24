const STRAPI_URL = "http://localhost:1337";
const API_BASE = `${STRAPI_URL}/api`;

const elements = {
  banner: document.getElementById("site-banner"),
  header: document.getElementById("site-header"),
  hero: document.getElementById("hero-section"),
  footer: document.getElementById("site-footer"),
  status: document.getElementById("status"),
};

const state = {
  global: null,
  landing: null,
};

function setStatus(message, isError = false) {
  if (!elements.status) {
    return;
  }

  elements.status.textContent = message;
  elements.status.classList.toggle("is-error", isError);
  elements.status.classList.toggle("is-visible", Boolean(message));
}

function escapeHtml(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char] || char;
  });
}

function safeUrl(value) {
  if (typeof value !== "string") {
    return "#";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "#";
  }

  if (trimmed.toLowerCase().startsWith("javascript:")) {
    return "#";
  }

  return trimmed;
}

function getAttributes(payload) {
  return payload?.data?.attributes || payload?.data || null;
}

function getImageUrl(media) {
  const url = media?.data?.attributes?.url || media?.url;
  if (!url) {
    return null;
  }

  if (url.startsWith("http")) {
    return url;
  }

  return `${STRAPI_URL}${url}`;
}

async function fetchJson(url) {
  const response = await fetch(url);
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || response.statusText;
    const error = new Error(message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function buildPopulateParams(slug) {
  if (slug === "global") {
    return {
      "populate[banner][populate]": "*",
      "populate[header][populate][logo][populate]": "*",
      "populate[header][populate][navItems][populate]": "*",
      "populate[header][populate][cta][populate]": "*",
      "populate[footer][populate][logo][populate]": "*",
      "populate[footer][populate][navItems][populate]": "*",
      "populate[footer][populate][socialLinks][populate]": "*",
    };
  }

  if (slug === "landing-page") {
    return {
      "populate[blocks][on][blocks.hero][populate]": "*",
    };
  }

  return { populate: "*" };
}

async function fetchEntity(slug) {
  const url = new URL(`${API_BASE}/${slug}`);
  const params = buildPopulateParams(slug);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  try {
    return await fetchJson(url.toString());
  } catch (error) {
    if (params.populate === "*") {
      throw error;
    }
    const fallbackUrl = new URL(`${API_BASE}/${slug}`);
    fallbackUrl.searchParams.set("populate", "*");
    return await fetchJson(fallbackUrl.toString());
  }
}

function renderLink(link, className) {
  if (!link) {
    return "";
  }

  const href = safeUrl(link.href);
  const label = escapeHtml(link.label || "Learn more");
  const isExternal = Boolean(link.isExternal);
  const attrs = isExternal ? ' target="_blank" rel="noopener"' : "";
  const classes = className ? ` class=\"${className}\"` : "";

  return `<a${classes} href=\"${href}\"${attrs}>${label}</a>`;
}

function renderButton(link) {
  if (!link) {
    return "";
  }

  const type = link.type === "SECONDARY" ? "btn--secondary" : "btn--primary";
  const className = `btn ${type}`;
  return renderLink(link, className);
}

function renderLogo(logo, className = "brand") {
  if (!logo) {
    return `<span class=\"${className}\">Brand</span>`;
  }

  const href = safeUrl(logo.href || "#");
  const label = escapeHtml(logo.label || "Brand");
  const imageUrl = getImageUrl(logo.image);

  if (imageUrl) {
    return `
      <a class=\"${className}\" href=\"${href}\">
        <img src=\"${imageUrl}\" alt=\"${label}\" />
        <span class=\"brand__label\">${label}</span>
      </a>
    `;
  }

  return `<a class=\"${className}\" href=\"${href}\">${label}</a>`;
}

function renderHeader(globalData) {
  const header = globalData?.header || null;

  const navItems = Array.isArray(header?.navItems) ? header.navItems : [];
  const navHtml = navItems.map((item) => renderLink(item, "nav__link")).join("");
  const ctaHtml = header?.cta ? renderButton(header.cta) : "";

  elements.header.innerHTML = `
    <div class=\"container header__inner\">
      ${renderLogo(header?.logo)}
      <nav class=\"nav\">${navHtml}</nav>
      <div class=\"header__cta\">${ctaHtml}</div>
    </div>
  `;
}

function renderBanner(globalData) {
  const banner = globalData?.banner;

  if (!banner?.isVisible) {
    elements.banner.classList.remove("is-visible");
    elements.banner.innerHTML = "";
    return;
  }

  const description = escapeHtml(banner.description || "");
  const linkHtml = banner.link ? renderLink(banner.link, "banner__link") : "";

  elements.banner.innerHTML = `
    <div class=\"container banner__inner\">
      <span>${description}</span>
      ${linkHtml}
    </div>
  `;
  elements.banner.classList.add("is-visible");
}

function renderHero(globalData, landingData) {
  const blocks = Array.isArray(landingData?.blocks) ? landingData.blocks : [];
  const heroBlock = blocks.find((block) => block.__component === "blocks.hero") || {};

  const heading = heroBlock.heading || landingData?.title || "Build a bold first impression";
  const fallbackText = landingData?.description || globalData?.description || "Update the hero copy in Strapi to tell your story.";
  const heroText = heroBlock.text ? heroBlock.text : `<p>${escapeHtml(fallbackText)}</p>`;

  const links = Array.isArray(heroBlock.links) ? heroBlock.links : [];
  const linkHtml = links.length
    ? links.map((link) => renderButton(link)).join("")
    : `<a class=\"btn btn--primary\" href=\"#hero-section\">Explore</a>`;

  const imageUrl = getImageUrl(heroBlock.image);
  const imageAlt = escapeHtml(
    heroBlock.image?.data?.attributes?.alternativeText || heroBlock.image?.alternativeText || "Hero image",
  );
  const mediaHtml = imageUrl
    ? `<img src=\"${imageUrl}\" alt=\"${imageAlt}\" />`
    : `<div class=\"placeholder\">Add a hero image in Strapi</div>`;

  elements.hero.innerHTML = `
    <div class=\"hero__content\">
      <p class=\"eyebrow\">${escapeHtml(globalData?.title || "Welcome")}</p>
      <h1>${escapeHtml(heading)}</h1>
      <div class=\"hero__text\">${heroText}</div>
      <div class=\"hero__actions\">${linkHtml}</div>
    </div>
    <div class=\"hero__media\">${mediaHtml}</div>
  `;
}


function renderFooter(globalData) {
  const footer = globalData?.footer || null;
  const navItems = Array.isArray(footer?.navItems) ? footer.navItems : [];
  const socials = Array.isArray(footer?.socialLinks) ? footer.socialLinks : [];

  const navHtml = navItems.map((item) => renderLink(item, "nav__link")).join("");
  const socialHtml = socials
    .map((item) => renderLogo(item, "nav__link"))
    .join("");
  const footerText = escapeHtml(footer?.text || globalData?.description || "Update footer text in Strapi.");

  elements.footer.innerHTML = `
    <div class=\"container footer__inner\">
      <div class=\"footer__brand\">
        ${renderLogo(footer?.logo)}
        <p>${footerText}</p>
      </div>
      <div class=\"footer__nav\">${navHtml}</div>
      <div class=\"footer__social\">${socialHtml}</div>
    </div>
  `;
}

function setMeta(globalData, landingData) {
  const title = landingData?.title || globalData?.title || "Strapi Landing";
  const description = landingData?.description || globalData?.description || "";

  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) {
    meta.setAttribute("content", description);
  }
}

function revealSections() {
  const nodes = document.querySelectorAll(".reveal");
  nodes.forEach((node, index) => {
    const delay = Number(node.dataset.delay || index * 120);
    node.style.animationDelay = `${delay}ms`;
    node.classList.add("is-visible");
  });
}

function renderPage() {
  const globalData = state.global;
  const landingData = state.landing;

  renderBanner(globalData);
  renderHeader(globalData);
  renderHero(globalData, landingData);
  renderFooter(globalData);
  setMeta(globalData, landingData);
  revealSections();

  setStatus("", false);
}

async function init() {
  setStatus("Loading content...");

  try {
    const [globalRes, landingRes] = await Promise.all([
      fetchEntity("global"),
      fetchEntity("landing-page"),
    ]);

    state.global = getAttributes(globalRes);
    state.landing = getAttributes(landingRes);

    renderPage();
  } catch (error) {
    console.error(error);
    if (error?.status === 401 || error?.status === 403) {
      setStatus("Strapi blocked public access. Enable Public permissions for Global and Landing Page.", true);
      return;
    }
    const details = error?.message ? ` (${error.message})` : "";
    setStatus(`Could not load Strapi content. Check the API URL.${details}`, true);
  }
}

init();
