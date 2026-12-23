import { resolve } from "node:path";

/** A day without asking again, then a month of showing the kept one while asking. */
const KEEP_IMAGES = "public, max-age=86400, stale-while-revalidate=2592000";

export default defineNuxtConfig({
  compatibilityDate: "2026-06-12",
  devtools: { enabled: true },
  modules: [
    "@nuxt/eslint",
    "@nuxt/content",
    "@nuxthub/core",
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxt/ui",
    "nuxt-studio",
  ],
  css: ["~/assets/css/main.css"],
  ui: {
    fonts: false,
    colorMode: false,
    content: true,
    // Only the styles of the parts in use: the admin's sign-in, and what articles are made of.
    experimental: { componentDetection: true },
    theme: {
      colors: ["primary", "success", "error", "neutral"],
      defaultVariants: {
        color: "primary",
        size: "lg",
      },
    },
  },
  experimental: { viewTransition: true },
  // One stylesheet the browser keeps, instead of a copy inside every page.
  features: { inlineStyles: false },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1.0, user-scalable=yes" },
        { name: "author", content: "Kenya Tradex" },
        { name: "theme-color", content: "#fffaf3" },
      ],
      link: [
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/images/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "48x48", href: "/images/favicon-48.png" },
        { rel: "manifest", href: "/manifest.json" },
        { rel: "apple-touch-icon", href: "/images/kenya-tradex-logo.png" },
      ],
    },
  },
  fonts: {
    defaults: { subsets: ["latin"], styles: ["normal"], preload: true },
    families: [
      { name: "Inter", provider: "google", weights: ["400 900"] },
      { name: "Young Serif", provider: "google", weights: [400] },
    ],
  },
  image: {
    format: ["webp", "jpg", "png"],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
  },
  content: {
    experimental: { sqliteConnector: "native" },
    // His fourth-level headings are links themselves, and a link can't sit inside a link.
    renderer: { anchorLinks: { h2: true, h3: true, h4: false } },
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
      },
    },
  },
  studio: {
    route: "/_studio",
    repository: {
      provider: "github",
      owner: process.env.STUDIO_REPOSITORY_OWNER || "PrimalDjinn",
      repo: process.env.STUDIO_REPOSITORY_REPO || "kenyatradex",
      branch: process.env.STUDIO_REPOSITORY_BRANCH || "main",
    },
    git: {
      commit: {
        messagePrefix: "content:",
      },
    },
  },
  hub: {
    db: {
      dialect: "postgresql",
      driver: "postgres-js",
      applyMigrationsDuringBuild: false,
      applyMigrationsDuringDev: true,
      casing: "snake_case",
    },
  },
  // His live redirects for old addresses, plus this repo's earlier PDF paths.
  routeRules: {
    "/images/**": { headers: { "cache-control": KEEP_IMAGES } },
    "/_ipx/**": { headers: { "cache-control": KEEP_IMAGES } },
    "/index.html": { redirect: { to: "/", statusCode: 301 } },
    "/blog/kenya-import-duty-rates-2026": { redirect: { to: "/blog/kenya-import-duty-rates-2026.html", statusCode: 301 } },
    "/blog/kenya-import-duty-rates-kenya-east-african-community": { redirect: { to: "/blog/kenya-import-duty-rates-2026.html", statusCode: 301 } },
    "/blog/how-to-clear-customs-at-mombasa-port": { redirect: { to: "/blog/how-to-clear-customs-at-mombasa-port.html", statusCode: 301 } },
    "/blog/how-to-clear-goods-at-mombasa-port.html": { redirect: { to: "/blog/how-to-clear-customs-at-mombasa-port.html", statusCode: 301 } },
    "/jebel_ali_to_mombasa-transit-time": { redirect: { to: "/jebel-ali-to-mombasa-transit-time.html", statusCode: 301 } },
    "/overland-transit.html": { redirect: { to: "/overland-transport.html", statusCode: 301 } },
    "/vehicle-import-to-nxenya": { redirect: { to: "/vehicle-import-to-kenya.html", statusCode: 301 } },
    "/files/downloads/**": { redirect: { to: "/downloads/**", statusCode: 301 } },
  },
  nitro: {
    // The proxy in front only compresses pages.
    compressPublicAssets: { gzip: true, brotli: true },
    publicAssets: [
      { dir: resolve("public/images"), fallthrough: true, baseURL: "/images", maxAge: 60 * 60 * 24 * 30 },
      { dir: resolve("public/downloads"), fallthrough: true, baseURL: "/downloads", maxAge: 60 * 60 * 24 },
    ],
    serverAssets: [
      {
        baseName: "release",
        dir: resolve(".release"),
      },
      {
        baseName: "migrations",
        dir: resolve("server/db/migrations/postgresql"),
      },
    ],
  },
  runtimeConfig: {
    smtpHost: process.env.NUXT_SMTP_HOST,
    smtpPort: process.env.NUXT_SMTP_PORT,
    smtpSecure: process.env.NUXT_SMTP_SECURE,
    smtpUser: process.env.NUXT_SMTP_USER,
    smtpPass: process.env.NUXT_SMTP_PASS,
    recaptchaSecret: process.env.NUXT_RECAPTCHA_SECRET,
    adminEmail: process.env.NUXT_ADMIN_EMAIL,
    adminPassword: process.env.NUXT_ADMIN_PASSWORD,
    adminSessionSecret: process.env.NUXT_ADMIN_SESSION_SECRET,
    newsletterSecret: process.env.NUXT_NEWSLETTER_SECRET,
    newsletterPipelineSecret: process.env.NUXT_NEWSLETTER_PIPELINE_SECRET,
    newsletterFrom: process.env.NUXT_NEWSLETTER_FROM || process.env.NUXT_SMTP_USER,
    formRecipient: process.env.NUXT_FORM_RECIPIENT || "info@kenyatradex.africa",
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || process.env.SITE_URL || "",
      recaptchaSiteKey: process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || "6Lcm37EsAAAAAPg3fzL8Q44FCzMtEsvoQXKA2Xpo",
    },
  },
  telemetry: {
    enabled: false,
  },
});
