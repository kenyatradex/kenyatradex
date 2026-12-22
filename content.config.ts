import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
  icon: z.string().optional(),
  description: z.string().optional(),
  external: z.boolean().optional(),
});

const heroSchema = z
  .object({
    eyebrow: z.string().optional(),
    heading: z.string().optional(),
    lead: z.string().optional(),
    image: z.string().optional().editor({ input: "media" }),
    imageAlt: z.string().optional(),
    updated: z.string().optional(),
    reviewedBy: z.string().optional(),
    paragraphs: z.array(z.string()).optional(),
    items: z.array(z.string()).optional(),
    actions: z.array(linkSchema).optional(),
  })
  .passthrough();

const cardSchema = z.object({
  title: z.string(),
  body: z.string().optional(),
  items: z.array(z.string()).optional(),
  links: z.array(linkSchema).optional(),
  href: z.string().optional(),
  image: z.string().optional().editor({ input: "media" }),
  imageAlt: z.string().optional(),
  logos: z.array(z.object({ image: z.string().editor({ input: "media" }), imageAlt: z.string() })).optional(),
});

const blockSchema = z
  .object({
    type: z.string().optional(),
    title: z.string().optional(),
    eyebrow: z.string().optional(),
    body: z.string().optional(),
    paragraphs: z.array(z.string()).optional(),
    items: z.array(z.string()).optional(),
    steps: z.array(z.string()).optional(),
    links: z.array(linkSchema).optional(),
    image: z.string().optional().editor({ input: "media" }),
    imageAlt: z.string().optional(),
    note: z.string().optional(),
    id: z.string().optional(),
    level: z.number().optional(),
    ordered: z.boolean().optional(),
    cards: z.array(cardSchema).optional(),
    table: z.object({ head: z.array(z.string()), rows: z.array(z.array(z.string())) }).optional(),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
  })
  .passthrough();

/** The page's head tags, exactly as they should be sent. Text in titles and structured data is what search engines see. */
const headSchema = z
  .object({
    robots: z.string().optional(),
    og: z.record(z.string(), z.string()).optional(),
    twitter: z.record(z.string(), z.string()).optional(),
    article: z.record(z.string(), z.string()).optional(),
    meta: z.record(z.string(), z.string()).optional(),
    jsonLd: z.array(z.any()).optional(),
  })
  .passthrough();

const formFieldSchema = z.object({
  name: z.string(),
  label: z.string(),
  type: z.enum(["text", "email", "tel", "textarea", "select", "hidden"]),
  placeholder: z.string().optional(),
  value: z.string().optional(),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional(),
});

const formSchema = z
  .object({
    id: z.string(),
    pageName: z.string(),
    title: z.string().optional(),
    intro: z.string().optional(),
    submitLabel: z.string().optional(),
    successMessage: z.string().optional(),
    fields: z.array(formFieldSchema),
  })
  .passthrough();

const routeSchema = z
  .object({
    path: z.string().optional(),
    template: z.enum(["home", "about", "service", "calculator", "download", "blog-index", "blog-post"]).optional(),
    layout: z.string().optional(),
  })
  .passthrough();

const sitemapSchema = z
  .object({
    include: z.boolean().optional(),
    lastmod: z.string().optional(),
    changefreq: z.enum(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]).optional(),
    priority: z.union([z.string(), z.number()]).optional(),
    image: z.string().optional(),
    imageTitle: z.string().optional(),
    order: z.number().optional(),
  })
  .passthrough();

const navSchema = z
  .object({
    label: z.string().optional(),
    order: z.number().optional(),
    group: z.string().optional(),
    include: z.boolean().optional(),
  })
  .passthrough();

const editablePageSchema = z
  .object({
    path: z.string().optional(),
    slug: z.string(),
    title: z.string(),
    description: z.string().optional(),
    canonical: z.string().optional(),
    image: z.string().optional().editor({ input: "media" }),
    hero: heroSchema.optional(),
    heroBlocks: z.array(blockSchema).optional(),
    blocks: z.array(blockSchema).optional(),
    sidebar: z.array(blockSchema).optional(),
    contents: z.array(linkSchema).optional(),
    whatsapp: z.object({ label: z.string(), href: z.string() }).optional(),
    head: headSchema.optional(),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
    form: formSchema.optional(),
    related: z.array(linkSchema).optional(),
    pdf: z.string().optional(),
    route: routeSchema.optional(),
    sitemap: sitemapSchema.optional(),
    nav: navSchema.optional(),
  })
  .passthrough();

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: "data",
      source: "site/**/*.json",
      schema: z
        .object({
          slug: z.string(),
          brand: z.object({
            name: z.string(),
            tagline: z.string().optional(),
            headerTagline: z.string().optional(),
            logo: z.string().editor({ input: "media" }),
          }),
          contact: z.object({
            phone: z.string(),
            phoneHref: z.string(),
            email: z.string(),
            address: z.string(),
            whatsapp: z.string(),
          }),
          /** The button at the end of the menu, and the pages that have their own. */
          headerButton: linkSchema.optional(),
          headerButtons: z.array(linkSchema.extend({ path: z.string() })).optional(),
          navLinks: z.array(linkSchema),
          services: z.array(linkSchema),
          moreServiceLinks: z.array(linkSchema),
          coverage: z.array(z.string()).optional(),
          credentials: z.array(z.string()).optional(),
          proof: z.string().optional(),
        })
        .passthrough(),
    }),
    pages: defineCollection({
      type: "data",
      source: "pages/**/*.json",
      schema: editablePageSchema,
    }),
    services: defineCollection({
      type: "data",
      source: "services/**/*.json",
      schema: editablePageSchema,
    }),
    downloads: defineCollection({
      type: "data",
      source: "downloads/**/*.json",
      schema: editablePageSchema,
    }),
    blog: defineCollection({
      type: "page",
      source: "blog/**/*.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        heading: z.string().optional(),
        lead: z.string().optional(),
        category: z.string().optional(),
        author: z.string().optional(),
        byline: z.array(z.string()).optional(),
        contents: z.array(linkSchema).optional(),
        whatsapp: z.object({ label: z.string(), href: z.string() }).optional(),
        notes: z.array(z.string()).optional(),
        canonical: z.string().optional(),
        head: headSchema.optional(),
        sitemap: sitemapSchema.optional(),
        imageAlt: z.string().optional(),
        image: z.string().optional().editor({ input: "media" }),
        date: z.string().optional(),
        updated: z.string().optional(),
        newsletterVersion: z
          .number()
          .int()
          .min(0)
          .default(0)
          .editor({
            description: "Increase this number only when this article should appear in the next subscriber digest.",
          }),
        newsletterSubject: z
          .string()
          .optional()
          .editor({ description: "Optional email subject when this is the only article in a digest." }),
        newsletterSummary: z
          .string()
          .optional()
          .editor({
            input: "textarea",
            description: "Short subscriber-facing summary. The SEO description is used when empty.",
          }),
        canonical: z.string().optional(),
        route: routeSchema.optional(),
        sitemap: sitemapSchema.optional(),
        nav: navSchema.optional(),
      }),
    }),
  },
});
