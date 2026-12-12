import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { LINK_TEMPLATES } from "@/lib/link-templates";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { SEO_LAST_MODIFIED } from "./sections";
import type { TemplatePageData, TemplateSlug } from "./types";

const THEME_COUNT = BUILT_IN_THEMES.length;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;
const FREE_MAX_LINKS = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
const PRO_PRICE_LABEL = `${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly)`;
const PREMIUM_PRICE_LABEL = `${PLAN_CATALOG.premium.price.annual} annual (${PLAN_CATALOG.premium.price.month} monthly)`;
const PROMAX_PRICE_LABEL = `${PLAN_CATALOG.promax.price.annual} annual (${PLAN_CATALOG.promax.price.month} monthly)`;

export const TEMPLATE_PAGES: readonly TemplatePageData[] = [
  {
    slug: "consultant-booking-page",
    path: "/templates/consultant-booking-page",
    source: "template_consultant_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Consultant Booking Bio Page Setup Blueprint",
    description:
      "Build a high-converting consultant link-in-bio on GetAt.Me using the Mocha or Tokyo theme, Business link templates, native booking, and reviews.",
    eyebrow: "Setup Blueprint · Consultants & Coaches",
    h1: "Consultant Discovery-Call Bio Page Blueprint",
    lead: `Follow this step-by-step GetAt.Me layout recipe to pair the Mocha or Tokyo theme with your core offers, native Pro booking form (${PRO_PRICE_LABEL}), and client testimonials in under 5 minutes.`,
    shortName: "Consultant Booking Blueprint",
    shortSummary:
      "Mocha / Tokyo theme layout recipe combining core offers, native discovery-call booking, client reviews, and concierge custom domain.",
    bestFor: "Consultants, fractional executives, advisors, and 1:1 coaches",
    primaryTheme: "mocha",
    alternateTheme: "tokyo",
    mockHandle: "@alex_advises",
    mockHeadline: "Alex Rivera · Growth Advisor",
    mockBio: "Helping B2B founders tighten positioning & pipeline.",
    mockLinks: ["Book a 30-Min Discovery Call", "Client Case Studies", "Weekly Strategy Brief"],
    mockHighlightPill: "Native Booking · Client Reviews",
    recommendedLinkTemplateIds: ["website", "calendly", "linkedin", "email", "phone"],
    blueprintBlocks: [
      {
        title: "Executive Header & Mocha / Tokyo Theme",
        description:
          "Pair a clear headshot, cover banner, and one-sentence client outcome statement with your personal getat.me handle and QR code.",
        tier: "free",
      },
      {
        title: "Core Service & Case Study Links",
        description: `Lead with your ${FREE_LINK_LIMIT} primary links on Free (expandable to ${FREE_MAX_LINKS} via friend invites) or unlock unlimited categorized sections on ${PLAN_CATALOG.premium.name}+.`,
        tier: "free",
      },
      {
        title: "Native Discovery-Call Booking Form",
        description:
          "Capture 30-minute consultation requests directly on the page with owner .ics calendar export (default Mon–Fri 9–5).",
        tier: "pro",
      },
      {
        title: "Client Ratings, Testimonials & Live Chat",
        description:
          "Show client proof right beside your booking block and answer quick scope questions in live visitor messaging.",
        tier: "pro",
      },
      {
        title: "Concierge Custom Domain Setup",
        description:
          "Point links.yourfirm.example or yourname.example directly to your consulting page via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Custom Availability & Appointment Payment Settings",
        description:
          "Unlock custom booking hours, appointment pricing configuration, and Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Create your free page and select Mocha or Tokyo",
        description: `Sign up free, claim your handle, and choose Mocha (sapphire slate) or Tokyo (twilight cobalt) from the ${THEME_COUNT} built-in themes.`,
      },
      {
        title: "Insert your core Business & Social link templates",
        description:
          "Open the link template picker to add Website, LinkedIn, Email, and Booking links, then order them with drag-and-drop.",
      },
      {
        title: "Activate Pro bookings, reviews, and custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to turn on native booking forms, social proof reviews, 30-day analytics, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "Is this consultant blueprint a one-click clone or a guided setup recipe?",
        answer: `It is a guided setup blueprint built strictly from real GetAt.Me features — ${THEME_COUNT} built-in themes, ${LINK_TEMPLATE_COUNT} one-click link templates, collapsible sections, and Pro booking/review modules — that you assemble in your dashboard in under 5 minutes.`,
      },
      {
        question: "Which parts of the consultant blueprint work on the Free plan?",
        answer: `Your custom handle, Mocha or Tokyo theme, cover image, QR code, and ${FREE_LINK_LIMIT} base links (up to ${FREE_MAX_LINKS} with friend invites) are all included Free forever.`,
      },
      {
        question: "Which plan unlocks the native booking widget and client reviews?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) unlocks the native booking form with owner .ics export, client ratings and reviews, live messaging, referrals, 30-day analytics, and concierge custom domain setup.`,
      },
    ],
    relatedComparisonSlugs: ["linktree", "stan-store", "carrd"],
    relatedUseCaseSlugs: ["consultants", "coaches", "local-businesses"],
    relatedTemplateSlugs: ["freelancer-portfolio-hub", "creator-media-kit-bio"],
    relatedBlogSlugs: ["link-in-bio-for-consultants"],
  },
  {
    slug: "creator-media-kit-bio",
    path: "/templates/creator-media-kit-bio",
    source: "template_creator_media_kit",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Creator & Influencer Link-in-Bio Blueprint",
    description: `Assemble a dark-mode creator link-in-bio with Dracula or Frappe themes, ${LINK_TEMPLATE_COUNT} social & tip link templates, 30-day analytics, and sponsor bookings.`,
    eyebrow: "Setup Blueprint · Creators & Influencers",
    h1: "Creator & Brand-Collab Link-in-Bio Blueprint",
    lead: `Combine the Dracula or Frappe theme with GetAt.Me's Social and Payment link templates, scheduled drops, 30-day click analytics, and sponsor booking inquiries — starting Free forever and scaling to Pro (${PRO_PRICE_LABEL}).`,
    shortName: "Creator Bio Hub Blueprint",
    shortSummary:
      "Dracula / Frappe theme layout recipe featuring social channels, tip-jar templates, scheduled links, 30-day analytics, and live chat.",
    bestFor: "YouTubers, TikTok creators, podcasters, and newsletter writers",
    primaryTheme: "dracula",
    alternateTheme: "frappe",
    mockHandle: "@maya_creates",
    mockHeadline: "Maya Lin · Tech & Design Creator",
    mockBio: "Weekly studio breakdowns, gear links & sponsor inquiries.",
    mockLinks: ["Latest YouTube Breakdown", "Support on Buy Me a Coffee", "Brand Partnership Deck"],
    mockHighlightPill: "30-Day Analytics · Scheduled Drops",
    recommendedLinkTemplateIds: ["youtube", "instagram", "tiktok", "x-twitter", "buymeacoffee"],
    blueprintBlocks: [
      {
        title: "High-Contrast Dracula / Frappe Profile Header",
        description: `Pair your cover photo, avatar, and concise creator positioning line with one of GetAt.Me's ${THEME_COUNT} built-in dark themes.`,
        tier: "free",
      },
      {
        title: "Social, Drop & Supporter Link Stack",
        description:
          "Insert YouTube, Instagram, TikTok, X, Threads, and Buy Me a Coffee / Venmo / PayPal templates and schedule launch links with publish/unpublish times.",
        tier: "free",
      },
      {
        title: "Unlimited Affiliate & Sponsor Sections",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} invite bonuses) into unlimited collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "30-Day Trends & Daily Click Analytics",
        description:
          "Track daily profile views and link clicks on Pro so you can share real link performance with sponsors.",
        tier: "pro",
      },
      {
        title: "Sponsor Inquiry Booking, Live Chat & Custom Domain",
        description:
          "Let brands book an intro call, message directly on your page, and visit your own domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Rich Media Announcements & Badge Applications",
        description:
          "Publish visual creator updates and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Launch free with Dracula or Frappe",
        description:
          "Claim your handle on the Free plan, upload a crisp cover banner, and pick Dracula or Frappe in Theme Selector.",
      },
      {
        title: "Drop in Social & Payment link templates",
        description: `Add your primary channels and tip links from the ${LINK_TEMPLATE_COUNT} built-in templates and set optional schedule dates for upcoming launches.`,
      },
      {
        title: "Upgrade to Pro for 30-day analytics and branded domain",
        description: `Enable Pro (${PRO_PRICE_LABEL}) to track daily click breakdowns, accept sponsor call requests, and connect your custom domain.`,
      },
    ],
    faqs: [
      {
        question: "Does this creator blueprint auto-sync live Instagram or TikTok follower counts?",
        answer:
          "No. Instead of fragile third-party social API widgets, GetAt.Me focuses on fast link pages, scheduled drops, 30-day profile and link-click analytics on Pro, and direct sponsor booking/messaging.",
      },
      {
        question: "Can I schedule limited-time merch or video links on Free?",
        answer:
          "Yes. Link publish and unpublish scheduling is available directly in the link editor so time-sensitive offers go live and expire automatically.",
      },
      {
        question: "How do creators link tip jars or merch without paying platform seller fees?",
        answer:
          "Add outbound Buy Me a Coffee, Venmo, Cash App, PayPal, or store links directly on your page — GetAt.Me charges zero platform commission on outbound links.",
      },
    ],
    relatedComparisonSlugs: ["beacons", "linktree", "bio-link"],
    relatedUseCaseSlugs: ["creators", "coaches"],
    relatedTemplateSlugs: ["musician-artist-epk", "consultant-booking-page"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "freelancer-portfolio-hub",
    path: "/templates/freelancer-portfolio-hub",
    source: "template_freelancer_portfolio",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Freelancer Portfolio & Intake Bio Blueprint",
    description:
      "Build a freelancer link-in-bio portfolio using One or Macchiato themes, collapsible work sections, client reviews, live chat, and Pro bookings.",
    eyebrow: "Setup Blueprint · Freelancers & Agencies",
    h1: "Freelancer Portfolio & Client-Intake Blueprint",
    lead: `Replace slow multi-page portfolio maintenance with a focused GetAt.Me hub using the One or Macchiato theme, collapsible case-study sections, client testimonials, live chat, and Pro scoping-call booking (${PRO_PRICE_LABEL}).`,
    shortName: "Freelancer Portfolio Blueprint",
    shortSummary:
      "One / Macchiato theme layout recipe organizing case studies, client testimonials, live project chat, and custom domain.",
    bestFor: "Product designers, developers, copywriters, and solo studios",
    primaryTheme: "one",
    alternateTheme: "macchiato",
    mockHandle: "@jordan_studio",
    mockHeadline: "Jordan Hayes · Product Designer",
    mockBio: "Design systems & SaaS web apps for early-stage teams.",
    mockLinks: ["Selected SaaS Case Studies", "Request a Project Scope Call", "LinkedIn Profile"],
    mockHighlightPill: "Portfolio Sections · Live Chat",
    recommendedLinkTemplateIds: ["website", "linkedin", "email", "calendly", "paypal"],
    blueprintBlocks: [
      {
        title: "Clean Studio Identity with One / Macchiato Theme",
        description:
          "Present your specialty, availability status, and personal getat.me URL with a calm dark palette built for readability.",
        tier: "free",
      },
      {
        title: "Collapsible Work & Contact Sections",
        description:
          "Group Selected Work, Services, and Direct Contact cleanly with drag-and-drop link ordering.",
        tier: "free",
      },
      {
        title: "Unlimited Portfolio & Press Links",
        description: `Upgrade to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) or Pro to list every case study, repository, and speaking link without caps.`,
        tier: "premium",
      },
      {
        title: "Client Ratings, Scoping Bookings & Live Chat",
        description:
          "Capture scoping-call requests with owner .ics export, display verified client reviews, and reply to inquiries in real time on Pro.",
        tier: "pro",
      },
      {
        title: "Concierge Custom Domain DNS Setup",
        description:
          "Serve your freelancer hub on yourname.example with concierge DNS assistance included on Pro.",
        tier: "pro",
      },
      {
        title: "Rich Project Posts & Custom Booking Hours",
        description:
          "Publish visual release notes and set custom consultation hours plus appointment payment settings on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your handle and pick One or Macchiato",
        description:
          "Launch on the Free plan and choose One or Macchiato for a crisp developer- and design-friendly visual style.",
      },
      {
        title: "Add case studies, LinkedIn, email, and payment templates",
        description:
          "Use Website, LinkedIn, Email, and PayPal link templates and organize them into collapsible sections.",
      },
      {
        title: "Enable Pro bookings, reviews, and your personal domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to embed your booking form, showcase client testimonials, and request concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "How fast can a freelancer set up this portfolio blueprint?",
        answer:
          "Most freelancers go live in under 5 minutes: claim your handle, choose One or Macchiato, insert your top case-study and contact links, and toggle on Pro booking and reviews whenever you are ready.",
      },
      {
        question: "Can I showcase client testimonials without embedding a third-party widget?",
        answer: `Yes. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes native ratings and testimonials directly on your profile.`,
      },
      {
        question: "What if I want to publish longer visual case-study posts on my hub?",
        answer: `ProMax (${PROMAX_PRICE_LABEL}) adds rich media posts alongside custom booking availability, appointment payment settings, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["carrd", "linktree", "bio-link"],
    relatedUseCaseSlugs: ["freelancers", "consultants", "local-businesses"],
    relatedTemplateSlugs: ["consultant-booking-page", "creator-media-kit-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "musician-artist-epk",
    path: "/templates/musician-artist-epk",
    source: "template_musician_epk",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Musician & Artist Link-in-Bio EPK Blueprint",
    description:
      "Build a musician link-in-bio and EPK on GetAt.Me using Rosepine or Monokai themes, Spotify/Apple Music/Bandcamp templates, and gig bookings.",
    eyebrow: "Setup Blueprint · Musicians & Artists",
    h1: "Musician & Artist Streaming + Booking EPK Blueprint",
    lead: `Turn listeners into fans and booked shows using GetAt.Me's built-in Spotify, Apple Music, SoundCloud, and Bandcamp link templates paired with Rosepine or Monokai themes — Free forever to start, Pro (${PRO_PRICE_LABEL}) for gig booking requests, analytics, and custom domains.`,
    shortName: "Musician & Artist EPK Blueprint",
    shortSummary:
      "Rosepine / Monokai theme layout recipe featuring Spotify, Apple Music, SoundCloud, Bandcamp templates, merch links, and gig booking.",
    bestFor: "Independent musicians, DJs, bands, and touring performers",
    primaryTheme: "rosepine",
    alternateTheme: "monokai",
    mockHandle: "@nova_sound",
    mockHeadline: "Nova Sound · Electronic Duo",
    mockBio: "New EP out Friday · Tour dates, stems & booking inquiries.",
    mockLinks: ["Listen on Spotify", "Stream on Apple Music", "Vinyl & Digital on Bandcamp"],
    mockHighlightPill: "Music Templates · Gig Bookings",
    recommendedLinkTemplateIds: ["spotify", "apple-music", "soundcloud", "bandcamp", "youtube"],
    blueprintBlocks: [
      {
        title: "Album-Art Cover & Rosepine / Monokai Theme",
        description:
          "Upload your latest release artwork as your cover photo and pair it with Rosepine or Monokai plus a printable merch-table QR code.",
        tier: "free",
      },
      {
        title: "One-Click Music Streaming Link Templates",
        description:
          "Drop in Spotify, Apple Music, SoundCloud, Bandcamp, and YouTube links in seconds — plus schedule release links ahead of drop night.",
        tier: "free",
      },
      {
        title: "Unlimited Tour, Merch & Tip-Jar Links",
        description: `Unlock unlimited streaming, ticket, and supporter links (Venmo, Cash App, PayPal, Buy Me a Coffee) starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Promoter Booking Form & Live Messaging",
        description:
          "Let venues, promoters, and press request booking calls or message you directly from your EPK hub on Pro.",
        tier: "pro",
      },
      {
        title: "30-Day Release Click Analytics & Custom Domain",
        description:
          "See which streaming platform gets the most clicks over 30 days and serve your EPK on yourband.example via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Rich Tour Updates & Badge Applications",
        description:
          "Post tour recaps and studio updates and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your artist handle free and pick Rosepine or Monokai",
        description:
          "Create your free account, upload release cover art, and apply Rosepine or Monokai in Theme Selector.",
      },
      {
        title: "Add Spotify, Apple Music, SoundCloud & Bandcamp templates",
        description:
          "Select all 4 built-in Music templates (unlock bonus Free link slots via friend invites or upgrade to Premium/Pro for unlimited links).",
      },
      {
        title: "Enable Pro release analytics, gig bookings, and custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to track 30-day streaming clicks, capture venue booking inquiries, and connect your artist domain.`,
      },
    ],
    faqs: [
      {
        question: "Which music platforms have built-in link templates on GetAt.Me?",
        answer:
          "GetAt.Me ships one-click Music link templates for Spotify, Apple Music, SoundCloud, and Bandcamp, plus YouTube, Instagram, TikTok, and supporter payment links (Venmo, Cash App, PayPal, Buy Me a Coffee).",
      },
      {
        question: "Can artists schedule a new single link to appear on release day?",
        answer:
          "Yes. Every link supports optional publish and unpublish scheduling so your new release goes live automatically at launch time.",
      },
      {
        question:
          "Can venues and promoters request bookings directly from an artist's GetAt.Me page?",
        answer: `Yes. GetAt.Me Pro (${PRO_PRICE_LABEL}) adds a native booking request form with owner .ics calendar export, live messaging, 30-day click analytics, and concierge custom domain setup.`,
      },
    ],
    relatedComparisonSlugs: ["linktree", "beacons", "bio-link"],
    relatedUseCaseSlugs: ["creators", "freelancers"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "freelancer-portfolio-hub"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
] as const;

const TEMPLATE_BY_SLUG: ReadonlyMap<string, TemplatePageData> = new Map(
  TEMPLATE_PAGES.map((page) => [page.slug, page]),
);

export function getTemplateBySlug(slug: string): TemplatePageData | null {
  return TEMPLATE_BY_SLUG.get(slug) ?? null;
}

export function getTemplateSummaries(slugs: readonly TemplateSlug[]): TemplatePageData[] {
  const results: TemplatePageData[] = [];
  for (const slug of slugs) {
    const match = TEMPLATE_BY_SLUG.get(slug);
    if (match) results.push(match);
  }
  return results;
}
