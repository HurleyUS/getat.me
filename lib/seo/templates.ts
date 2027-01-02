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
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "linktree",
      "zaap",
      "pensight",
      "stan-store",
      "carrd",
    ],
    relatedUseCaseSlugs: [
      "consultants",
      "coaches",
      "educators-and-tutors",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "coach-discovery-call-bio",
      "tutor-music-teacher-booking-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "freelancer-portfolio-hub",
    ],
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
    relatedComparisonSlugs: [
      "beacons",
      "liinks",
      "allmylinks",
      "direct-me",
      "hopp",
      "solo-to",
      "komi",
      "zaap",
      "pensight",
      "pillar",
      "snipfeed",
      "hoo-be",
      "lnk-bio",
      "tap-bio",
      "koji",
      "later-linkinbio",
      "milkshake",
      "linktree",
    ],
    relatedUseCaseSlugs: ["creators", "podcasters-and-newsletter-writers", "coaches"],
    relatedTemplateSlugs: ["podcast-newsletter-bio", "musician-artist-epk"],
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
    relatedComparisonSlugs: ["liinks", "carrd", "linktree", "bio-link"],
    relatedUseCaseSlugs: [
      "freelancers",
      "consultants",
      "bookkeepers-and-tax-pros",
      "local-businesses",
      "auto-and-mobile-pros",
    ],
    relatedTemplateSlugs: [
      "auto-detailer-mobile-wash-booking-bio",
      "interior-designer-staging-booking-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "creator-media-kit-bio",
    ],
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
    relatedComparisonSlugs: [
      "direct-me",
      "solo-to",
      "komi",
      "linktree",
      "tap-bio",
      "beacons",
      "bio-link",
    ],
    relatedUseCaseSlugs: [
      "musicians-and-artists",
      "educators-and-tutors",
      "creators",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "tutor-music-teacher-booking-bio",
      "dj-event-booking-bio",
      "creator-media-kit-bio",
      "freelancer-portfolio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "coach-discovery-call-bio",
    path: "/templates/coach-discovery-call-bio",
    source: "template_coach_discovery_call",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Coach Discovery-Call Bio Page Blueprint",
    description:
      "Launch a coaching link-in-bio on GetAt.Me using Tomorrow or Macchiato themes, native intro-call booking, client reviews, and live chat.",
    eyebrow: "Setup Blueprint · Coaches & Advisors",
    h1: "Coach Discovery-Call & Client-Proof Bio Blueprint",
    lead: `Turn social followers into booked intro sessions using the Tomorrow or Macchiato theme paired with your coaching offers, native Pro booking form (${PRO_PRICE_LABEL}), client testimonials, and live Q&A messaging.`,
    shortName: "Coach Discovery-Call Blueprint",
    shortSummary:
      "Tomorrow / Macchiato layout recipe pairing coaching offers with native intro-call booking, client reviews, and live Q&A.",
    bestFor: "Business, career, executive, fitness, and life coaches",
    primaryTheme: "tomorrow",
    alternateTheme: "macchiato",
    mockHandle: "@sam_coaches",
    mockHeadline: "Sam Patel · Executive Coach",
    mockBio: "1:1 leadership coaching & career strategy for senior operators.",
    mockLinks: ["Book a 30-Min Intro Call", "Coaching Programs & FAQ", "Client Stories & Outcomes"],
    mockHighlightPill: "Intro-Call Booking · Reviews",
    recommendedLinkTemplateIds: ["calendly", "website", "linkedin", "instagram", "email"],
    blueprintBlocks: [
      {
        title: "Trust-First Coaching Header & Tomorrow / Macchiato Theme",
        description:
          "Lead with your portrait, cover photo, clear coaching outcome statement, and personal getat.me URL plus QR code.",
        tier: "free",
      },
      {
        title: "Core Program & Application Links",
        description: `Highlight your top ${FREE_LINK_LIMIT} links on Free (expandable to ${FREE_MAX_LINKS} via friend invites) using one-click Business & Social link templates.`,
        tier: "free",
      },
      {
        title: "Unlimited Program, Podcast & Resource Sections",
        description: `Group 1:1 coaching, group cohorts, podcasts, and free guides in collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native Intro-Call Booking Form & Owner .ics Export",
        description:
          "Let warm followers book a 30-minute discovery call directly on your page (default Mon–Fri 9–5) with one-click .ics export.",
        tier: "pro",
      },
      {
        title: "Client Testimonials, Live Q&A Chat & Custom Domain",
        description:
          "Display verified client ratings above your booking CTA, answer pre-call questions in live chat, and connect your domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening/Weekend Availability & Payment Settings",
        description:
          "Open custom weekly coaching hours, configure appointment payment settings, publish rich updates, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your coaching handle free and pick Tomorrow or Macchiato",
        description: `Sign up free with no credit card required and choose Tomorrow (editorial graphite) or Macchiato (calm indigo) from the ${THEME_COUNT} built-in themes.`,
      },
      {
        title: "Add coaching offer, social, and email templates",
        description: `Select Website, LinkedIn, Instagram, Email, and Booking links from the ${LINK_TEMPLATE_COUNT} templates and order your primary offer first.`,
      },
      {
        title: "Turn on Pro intro-call bookings, reviews, and live chat",
        description: `Activate Pro (${PRO_PRICE_LABEL}) to capture discovery calls, showcase client testimonials, track 30-day link clicks, and connect your own domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How is the Coach Discovery-Call Blueprint different from the Consultant Blueprint?",
        answer:
          "This blueprint pairs Tomorrow and Macchiato themes with social-to-coaching conversion blocks — connecting Instagram, LinkedIn, and program FAQs directly into Pro intro-call bookings, client reviews, and live Q&A messaging.",
      },
      {
        question: "Can coaches add evening or Saturday discovery-call slots?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly schedules for evenings and weekends.`,
      },
      {
        question: "Can I start using this coaching layout without paying upfront?",
        answer: `Yes. Launch free forever with your handle, Tomorrow or Macchiato theme, QR sharing, and ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), then upgrade to Pro when ready.`,
      },
    ],
    relatedComparisonSlugs: ["zaap", "pensight", "stan-store", "shorby", "taplink"],
    relatedUseCaseSlugs: [
      "coaches",
      "fitness-and-wellness-coaches",
      "educators-and-tutors",
      "pet-and-animal-pros",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "tutor-music-teacher-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "fitness-trainer-booking-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "consultant-booking-page",
    ],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "local-service-booking-hub",
    path: "/templates/local-service-booking-hub",
    source: "template_local_service_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Local Service Booking Bio Page Blueprint",
    description:
      "Build a local service link-in-bio on GetAt.Me with Frappe or Tokyo themes, counter QR codes, Maps directions, bookings, and reviews.",
    eyebrow: "Setup Blueprint · Local & Service Businesses",
    h1: "Local Service QR & Appointment-Booking Bio Blueprint",
    lead: `Bridge front-desk QR codes, business cards, and Instagram bios directly into booked appointments using Frappe or Tokyo themes, built-in Location/Phone templates, and Pro native bookings & reviews (${PRO_PRICE_LABEL}).`,
    shortName: "Local Service Booking Blueprint",
    shortSummary:
      "Frappe / Tokyo layout recipe pairing counter QR codes, Maps directions, tap-to-call phone, native bookings, and customer reviews.",
    bestFor: "Salons, barbers, studios, photographers, trainers & local pros",
    primaryTheme: "frappe",
    alternateTheme: "tokyo",
    mockHandle: "@oakst_studio",
    mockHeadline: "Oak Street Grooming Studio",
    mockBio: "Walk-ins welcome · Scan our counter QR to book your next visit.",
    mockLinks: ["Book Your Appointment", "Directions on Google Maps", "Call the Front Desk"],
    mockHighlightPill: "Counter QR · Native Bookings",
    recommendedLinkTemplateIds: ["location", "phone", "website", "instagram", "email"],
    blueprintBlocks: [
      {
        title: "Storefront Branding & Printable Counter QR Code",
        description:
          "Pair your shop cover photo, Frappe or Tokyo theme, and built-in QR code ready for checkout counters, flyers, and business cards.",
        tier: "free",
      },
      {
        title: "One-Click Google Maps, Phone & Email Links",
        description: `Insert Location, Phone, Website, and Instagram templates immediately within your ${FREE_LINK_LIMIT} Free base links (up to ${FREE_MAX_LINKS} via friend invites).`,
        tier: "free",
      },
      {
        title: "Unlimited Service Menus & Gallery Sections",
        description: `Organize services, pricing PDFs, galleries, and social channels into collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native Appointment Booking Form & .ics Export",
        description:
          "Capture 30-minute appointment requests directly on mobile with owner .ics calendar export and email reschedule/cancel controls on Pro.",
        tier: "pro",
      },
      {
        title: "Local Customer Reviews, Live Chat & Neighborhood Referrals",
        description:
          "Display verified customer ratings, answer quick availability questions in live messaging, and cross-refer trusted local partners on Pro.",
        tier: "pro",
      },
      {
        title: "Custom Shop Hours, Payment Settings & Concierge Domain",
        description:
          "Connect your shop domain via Pro concierge DNS setup, and unlock custom weekend/evening availability plus appointment payment settings on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your local business handle and pick Frappe or Tokyo",
        description:
          "Create your free GetAt.Me account, upload your storefront or logo banner, and apply Frappe or Tokyo in Theme Selector.",
      },
      {
        title: "Drop in Location, Phone, Website, and Instagram templates",
        description: `Use GetAt.Me's built-in Business and Social templates so walk-in and Instagram visitors get directions or tap-to-call in one click.`,
      },
      {
        title: "Print your QR code and activate Pro bookings & reviews",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to turn on native appointment bookings, local customer testimonials, live chat, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "How do local service businesses share this blueprint with walk-in customers?",
        answer:
          "Every GetAt.Me profile includes QR code sharing on Free, so you can place your QR code on front desks, receipts, flyers, and business cards to send customers straight to your directions, reviews, and booking form.",
      },
      {
        question: "Which built-in link templates work best for local shops and studios?",
        answer:
          "Start with the Location (Google Maps), Phone (tap-to-call), Email, Website, and Instagram templates, plus optional Venmo, Cash App, or PayPal tip/payment links.",
      },
      {
        question: "Can a local shop open Saturday or evening appointment hours on GetAt.Me?",
        answer: `Yes. Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9–5 booking slots, and ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly booking schedules and appointment payment settings.`,
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "allmylinks",
      "hopp",
      "taplink",
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "local-businesses",
      "beauty-and-grooming-pros",
      "event-and-wedding-pros",
      "home-and-design-pros",
      "pet-and-animal-pros",
      "auto-and-mobile-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "personal-chef-catering-booking-bio",
      "tutor-music-teacher-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "interior-designer-staging-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "esthetician-medspa-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "barber-shop-booking-bio",
      "hair-stylist-salon-booking-bio",
      "real-estate-agent-bio-hub",
      "dj-event-booking-bio",
      "coach-discovery-call-bio",
      "consultant-booking-page",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "podcast-newsletter-bio",
    path: "/templates/podcast-newsletter-bio",
    source: "template_podcast_newsletter",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Podcast & Newsletter Link-in-Bio Blueprint",
    description:
      "Build a podcast and newsletter link-in-bio on GetAt.Me with Tokyo or Tomorrow themes, scheduled episode drops, sponsor bookings, and 30-day analytics.",
    eyebrow: "Setup Blueprint · Podcasters & Writers",
    h1: "Podcast & Newsletter Bio Page Blueprint",
    lead: `Give listeners, readers, and brand sponsors one memorable URL you can read aloud on air. Pair the Tokyo or Tomorrow dark theme with scheduled episode and newsletter drop links on Free, then add Pro (${PRO_PRICE_LABEL}) sponsor booking calls, reviews, 30-day analytics, and a custom domain.`,
    shortName: "Podcast & Newsletter Blueprint",
    shortSummary:
      "Tokyo / Tomorrow layout recipe pairing scheduled episode and issue links with sponsor booking requests, reviews, and 30-day analytics.",
    bestFor: "Podcast hosts, independent newsletter writers, interviewers & media creators",
    primaryTheme: "tokyo",
    alternateTheme: "tomorrow",
    mockHandle: "@signal_weekly",
    mockHeadline: "Signal Weekly · Podcast & Newsletter",
    mockBio: "Weekly founder interviews, deep-dive essays & sponsor inquiries.",
    mockLinks: [
      "Listen to Latest Episode",
      "Subscribe to the Newsletter",
      "Sponsor & Guest Inquiries",
    ],
    mockHighlightPill: "Scheduled Drops · Sponsor Bookings",
    recommendedLinkTemplateIds: [
      "spotify",
      "apple-music",
      "youtube",
      "website",
      "email",
      "buymeacoffee",
    ],
    blueprintBlocks: [
      {
        title: "Memorable Show Header & Tokyo / Tomorrow Theme",
        description:
          "Upload your show artwork banner, claim a handle easy to speak on audio, and apply Tokyo (twilight cobalt) or Tomorrow (editorial graphite) with QR sharing on Free.",
        tier: "free",
      },
      {
        title: "Scheduled Episode & Newsletter Drop Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Spotify, Apple Music, YouTube, Website, Email, and Buy Me a Coffee templates with publish/unpublish windows.`,
        tier: "free",
      },
      {
        title: "Unlimited Archive, Guest & Partner Sections",
        description: `Organize featured episodes, newsletter archives, affiliate picks, and media kit links into collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native Guest & Sponsor Booking Form",
        description:
          "Capture 30-minute sponsor or guest intro-call requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "30-Day Click Trends, Reviews & Custom Domain",
        description:
          "Share listener/sponsor ratings, track daily link clicks across 30 days, chat live with partners, and connect yourshow.example via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Custom Recording Hours, Payment Settings & Rich Posts",
        description:
          "Unlock custom weekly guest/sponsor booking hours, appointment payment settings, rich media episode notes, and Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your show handle free and apply Tokyo or Tomorrow",
        description: `Sign up free with no credit card required, upload your podcast or publication banner, and choose Tokyo or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Drop in Spotify, Apple Music, YouTube, Website & Email links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click link templates to connect your podcast feeds, newsletter landing page, and Buy Me a Coffee tip link with optional drop schedules.`,
      },
      {
        title: "Activate Pro for sponsor bookings, 30-day analytics & custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to book sponsor/guest calls natively, showcase testimonials, measure 30-day click performance, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Does this podcast and newsletter blueprint host audio files or send email issues?",
        answer:
          "No. Keep your existing podcast host and email newsletter provider — this blueprint turns GetAt.Me into your fast, memorable destination hub with scheduled drop links, outbound audio and newsletter links, and Pro conversion tools.",
      },
      {
        question: "Which built-in GetAt.Me templates pair best with a podcast and newsletter bio?",
        answer:
          "Start with Spotify, Apple Music, YouTube, Website (for your newsletter sign-up or archive), Email, and Buy Me a Coffee — then organize back-catalog and partner links into collapsible sections as your library grows.",
      },
      {
        question: "How do sponsors and podcast guests book time from this blueprint?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) adds a native 30-minute booking form with owner .ics calendar export alongside live visitor messaging, social proof reviews, 30-day analytics, and concierge custom domain setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly recording windows.`,
      },
    ],
    relatedComparisonSlugs: ["later-linkinbio", "beacons", "linktree"],
    relatedUseCaseSlugs: ["podcasters-and-newsletter-writers", "creators"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "fitness-trainer-booking-bio",
    path: "/templates/fitness-trainer-booking-bio",
    source: "template_fitness_trainer_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Fitness Trainer & Coach Booking Blueprint",
    description:
      "Build a fitness trainer link-in-bio on GetAt.Me with Monokai or Macchiato themes, gym directions, native bookings, client reviews, and QR codes.",
    eyebrow: "Setup Blueprint · Fitness & Coaching",
    h1: "Fitness Trainer & Personal Coach Booking Bio Blueprint",
    lead: `Turn Instagram Reels, gym floor QR codes, and client referrals into booked training assessments. Pair Monokai or Macchiato dark themes with Location, Phone, and payment links on Free, then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client reviews, live chat, and a custom domain.`,
    shortName: "Fitness Trainer Booking Blueprint",
    shortSummary:
      "Monokai / Macchiato layout recipe pairing gym QR codes, training offers, native bookings, client reviews, and live chat.",
    bestFor: "Personal trainers, strength coaches, nutrition coaches & boutique gym studios",
    primaryTheme: "monokai",
    alternateTheme: "macchiato",
    mockHandle: "@peak_training",
    mockHeadline: "Peak Training · Personal Coaching",
    mockBio: "1:1 strength coaching, mobility plans & local gym sessions.",
    mockLinks: ["Book a 30-Min Fitness Consult", "1:1 Training Programs", "Gym Directions & Hours"],
    mockHighlightPill: "Native Bookings · Client Reviews",
    recommendedLinkTemplateIds: ["instagram", "youtube", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "High-Contrast Coach Header & Monokai / Macchiato Theme",
        description:
          "Pair your training photo banner, specialization tagline, and gym-ready QR code with Monokai or Macchiato on Free forever.",
        tier: "free",
      },
      {
        title: "Gym Directions, Programs & Payment Templates",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, YouTube, Location, Phone, Website, and Venmo templates.`,
        tier: "free",
      },
      {
        title: "Unlimited Program, Challenge & Social Sections",
        description: `Group 1:1 coaching, nutrition guides, workout clips, and seasonal challenges into collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Assessment Booking Form",
        description:
          "Capture intro fitness assessments directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Reviews, Live Chat, Analytics & Custom Domain",
        description:
          "Showcase client transformation ratings, answer program questions via live messaging, track 30-day clicks, and connect your domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning / Weekend Hours & Payment Settings",
        description:
          "Open 6:00 AM or Saturday coaching slots with custom weekly schedules, appointment payment settings, rich workout updates, and badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your trainer handle free and apply Monokai or Macchiato",
        description: `Sign up free with no credit card required, upload your studio or training banner, and pick Monokai or Macchiato from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Instagram, Location, Phone, Website & Venmo link templates",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates so followers and walk-in clients get directions, tap-to-call, and coaching details in seconds.`,
      },
      {
        title: "Activate Pro bookings, reviews, and live chat",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute assessment requests, feature client ratings, chat live with prospects, and print your QR code for the gym desk.`,
      },
    ],
    faqs: [
      {
        question: "Can personal trainers open early-morning or Saturday booking hours on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) unlocks fully custom weekly booking schedules for early mornings, evenings, and weekends.`,
      },
      {
        question: "How can a fitness trainer share this bio page inside a gym or studio?",
        answer:
          "Every Free GetAt.Me account includes built-in QR code sharing alongside Location and Phone link templates — print your QR code on gym signage, water bottles, or cards to send prospects straight to your reviews and booking form.",
      },
      {
        question: "Does GetAt.Me charge a cut on outbound coaching payment or Venmo links?",
        answer:
          "No. Outbound links to Venmo, Cash App, PayPal, or your training checkout URL carry zero GetAt.Me commissions, and ProMax lets you configure appointment payment settings directly.",
      },
    ],
    relatedComparisonSlugs: ["shorby", "taplink", "stan-store"],
    relatedUseCaseSlugs: ["fitness-and-wellness-coaches", "coaches", "local-businesses"],
    relatedTemplateSlugs: [
      "coach-discovery-call-bio",
      "massage-therapist-wellness-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "photographer-booking-portfolio",
    path: "/templates/photographer-booking-portfolio",
    source: "template_photographer_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Photographer & Video Booking Bio Blueprint",
    description:
      "Build a photographer & videographer link-in-bio on GetAt.Me with Rosepine or Tokyo themes, portfolio links, shoot bookings, and client reviews.",
    eyebrow: "Setup Blueprint · Photo & Video",
    h1: "Photographer & Videographer Booking Portfolio Bio Blueprint",
    lead: `Turn Instagram galleries, Pinterest boards, and wedding referrals into booked client shoots. Pair Rosepine or Tokyo dark themes with portfolio and PayPal links on Free, then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute consult bookings, client reviews, live chat, and a custom domain.`,
    shortName: "Photographer Booking Blueprint",
    shortSummary:
      "Rosepine / Tokyo layout recipe pairing portfolio galleries, shoot packages, native 30-min consult bookings, client reviews, and custom domains.",
    bestFor: "Photographers, videographers, wedding shooters & creative studios",
    primaryTheme: "rosepine",
    alternateTheme: "tokyo",
    mockHandle: "@frame_and_light",
    mockHeadline: "Frame & Light · Photo + Film",
    mockBio: "Editorial portraits, weddings & brand films — book a shoot.",
    mockLinks: [
      "Book a 30-Min Shoot Consult",
      "Selected Portfolio Galleries",
      "Session Packages & FAQ",
    ],
    mockHighlightPill: "Shoot Bookings · Client Reviews",
    recommendedLinkTemplateIds: ["instagram", "youtube", "pinterest", "website", "email", "paypal"],
    blueprintBlocks: [
      {
        title: "Gallery-First Header & Rosepine / Tokyo Theme",
        description:
          "Pair a signature cover photo, studio tagline, and event-ready QR code with Rosepine or Tokyo dark themes on Free forever so your imagery stands out.",
        tier: "free",
      },
      {
        title: "Portfolio, Social & Invoice Link Templates",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, YouTube, Pinterest, Website, Email, and PayPal templates.`,
        tier: "free",
      },
      {
        title: "Unlimited Gallery, Package & Mini-Session Sections",
        description: `Organize weddings, editorial portraits, brand reels, pricing guides, and seasonal mini-sessions into collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Shoot Consult Booking Form",
        description:
          "Capture shoot consultation requests directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Reviews, Live Chat, Analytics & Custom Domain",
        description:
          "Feature couple and brand testimonials beside your packages, answer date questions via live messaging, track 30-day clicks, and connect your domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Weekend Shoot Windows, Payment Settings & Rich Posts",
        description:
          "Open golden-hour or weekend consult schedules with custom weekly availability, configure appointment payment settings, publish rich showcase posts, and apply for badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Rosepine or Tokyo",
        description: `Sign up free with no credit card required, upload your hero photograph as your cover banner, and select Rosepine or Tokyo from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Instagram, YouTube, Pinterest, Website, Email & PayPal templates",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to send prospective clients directly to your best galleries, video reels, and deposit links without friction.`,
      },
      {
        title: "Activate Pro shoot bookings, client reviews & custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute shoot consult requests, display verified client ratings, answer date inquiries in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question: "Can photographers open weekend or evening shoot consult slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics calendar export, and ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly booking availability for evenings, golden-hour windows, and weekends.`,
      },
      {
        question: "Should I host full high-resolution photo galleries directly inside GetAt.Me?",
        answer:
          "Keep your existing high-resolution gallery or proofing provider (such as Pixieset, Pic-Time, or your portfolio site) and link directly to it from GetAt.Me — your dark-themed hub stays fast on mobile while converting visitors with reviews, live chat, and shoot bookings.",
      },
      {
        question: "Does GetAt.Me take a commission on outbound PayPal or shoot deposit links?",
        answer:
          "No. Outbound links to PayPal, Venmo, Cash App, or your client invoicing portal carry zero GetAt.Me commissions, and ProMax lets you configure appointment payment settings directly from your dashboard.",
      },
    ],
    relatedComparisonSlugs: ["bio-site", "milkshake", "carrd", "linktree"],
    relatedUseCaseSlugs: [
      "event-and-wedding-pros",
      "home-and-design-pros",
      "pet-and-animal-pros",
      "auto-and-mobile-pros",
      "freelancers",
      "creators",
    ],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "interior-designer-staging-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "freelancer-portfolio-hub",
      "creator-media-kit-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "real-estate-agent-bio-hub",
    path: "/templates/real-estate-agent-bio-hub",
    source: "template_real_estate_agent_bio_hub",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Real Estate Agent Bio Page Blueprint",
    description:
      "Build a real estate agent link-in-bio on GetAt.Me with Mocha or Tokyo themes, active listing links, buyer & seller consult booking, and client reviews.",
    eyebrow: "Setup Blueprint · Real Estate",
    h1: "Real Estate Agent Listings & Consultation Bio Hub Blueprint",
    lead: `Turn yard-sign QR scans, Instagram Reels, and neighborhood referrals into booked buyer and seller consultations. Pair Mocha or Tokyo dark themes with active listing, office map, and tap-to-call links on Free, then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation bookings, verified client reviews, live chat, and a custom domain.`,
    shortName: "Real Estate Agent Blueprint",
    shortSummary:
      "Mocha / Tokyo layout recipe for active listing links, buyer & seller consult bookings, verified client reviews, and yard-sign QR codes.",
    bestFor: "Real estate agents, brokers, buyer specialists & listing teams",
    primaryTheme: "mocha",
    alternateTheme: "tokyo",
    mockHandle: "@harbor_realty",
    mockHeadline: "Harbor Realty · Residential Advisor",
    mockBio: "Active listings, neighborhood guides & buyer/seller consults.",
    mockLinks: [
      "Book a 30-Min Buyer/Seller Consult",
      "Browse Active MLS Listings",
      "Request a Home Valuation",
    ],
    mockHighlightPill: "Listing Links · Consult Bookings",
    recommendedLinkTemplateIds: ["website", "location", "phone", "email", "instagram", "youtube"],
    blueprintBlocks: [
      {
        title: "Broker Header, Yard-Sign QR & Mocha / Tokyo Theme",
        description:
          "Pair a crisp headshot or neighborhood cover photo, brokerage tagline, and built-in QR code for yard signs and open-house flyers with Mocha or Tokyo on Free forever.",
        tier: "free",
      },
      {
        title: "Active Listings, Office Map & Tap-to-Call Templates",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Website, Location, Phone, Email, Instagram, and YouTube one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited Active Listings & Neighborhood Sections",
        description: `Organize active listings, recently sold case studies, open-house details, and buyer or seller guides into collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Buyer & Seller Consultation Booking",
        description:
          "Capture buyer and seller consultation requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Reviews, Live Buyer Q&A, Analytics & Custom Domain",
        description:
          "Display verified client ratings beside your listings, answer neighborhood questions via live chat, track 30-day clicks, and connect your domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Weekend Open-House Hours, Rich Listing Updates & Badges",
        description:
          "Open Saturday and Sunday consultation windows with custom weekly schedules, configure appointment payment settings, publish rich listing updates, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your agent handle free and apply Mocha or Tokyo",
        description: `Sign up free with no credit card required, upload your headshot and local market banner, and select Mocha or Tokyo from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add active listing, office Location, Phone, Email & social links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to link your brokerage MLS search, office map, tap-to-call number, and walkthrough videos — and download your QR code for yard signs and flyers.`,
      },
      {
        title: "Activate Pro consult bookings, client reviews & custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute buyer and seller consultations, showcase verified client reviews, chat live with prospects, and host your hub on your branded real estate domain.`,
      },
    ],
    faqs: [
      {
        question: "Can real estate agents open weekend booking slots for open houses and showings?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics calendar export, and ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly booking availability for evenings and weekend showing windows.`,
      },
      {
        question:
          "How can agents use this bio hub on yard signs, open-house flyers, and Instagram?",
        answer:
          "Every Free GetAt.Me account includes built-in QR code sharing alongside Website, Location, Phone, and Email templates — print your QR code on yard riders, open-house sign-in sheets, and mailers to send neighbors straight to active listings, client reviews, and consult bookings.",
      },
      {
        question:
          "Does GetAt.Me host MLS/IDX feeds or link to my existing brokerage listing pages?",
        answer:
          "Keep your existing brokerage website or MLS/IDX search portal and link directly to active listings and home-valuation forms from GetAt.Me — your mobile-first dark hub loads fast on cellular connections while converting leads with reviews, live chat, and consultation booking.",
      },
    ],
    relatedComparisonSlugs: ["mobilo", "linq", "dot-card", "linktree", "carrd", "taplink"],
    relatedUseCaseSlugs: [
      "home-and-design-pros",
      "notaries-and-mobile-signing-pros",
      "local-businesses",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "interior-designer-staging-booking-bio",
      "notary-mobile-signing-agent-bio",
      "insurance-broker-financial-advisor-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "consultant-booking-page",
    ],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "hair-stylist-salon-booking-bio",
    path: "/templates/hair-stylist-salon-booking-bio",
    source: "template_hair_stylist_salon_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Hair Stylist & Salon Booking Bio Blueprint",
    description:
      "Build a hair stylist, barber, or salon suite link-in-bio on GetAt.Me with Rosepine or Frappe themes, service menu links, bookings, and reviews.",
    eyebrow: "Setup Blueprint · Hair & Salon",
    h1: "Hair Stylist, Barber & Salon Suite Booking Bio Blueprint",
    lead: `Turn Instagram transformation reels, TikTok hair tutorials, and salon-chair referrals into booked appointments. Launch Free forever with Rosepine or Frappe dark themes, collapsible service sections, Maps directions, and station QR codes — then unlock Pro (${PRO_PRICE_LABEL}) for native 30-minute consult & chair booking requests, client star ratings & testimonials, live visitor chat, and a custom salon domain.`,
    shortName: "Hair Stylist & Salon Blueprint",
    shortSummary:
      "Rosepine / Frappe layout recipe pairing service menus, portfolio links, 30-min consult bookings, client star ratings, and station QR codes.",
    bestFor: "Hair stylists, colorists, barbers & independent salon suites",
    primaryTheme: "rosepine",
    alternateTheme: "frappe",
    mockHandle: "@velvet_shears",
    mockHeadline: "Velvet Shears · Hair & Color Studio",
    mockBio: "Custom cuts, color & salon suite appointments — book online.",
    mockLinks: [
      "Book a 30-Min Hair Consult",
      "Service Menu & Pricing Guide",
      "Before & After Hair Portfolio",
    ],
    mockHighlightPill: "Chair Bookings · Client Reviews",
    recommendedLinkTemplateIds: ["instagram", "tiktok", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "Salon Header, Mirror QR Code & Rosepine / Frappe Theme",
        description:
          "Pair your signature hair lookbook banner, suite bio, collapsible sections, and printable QR code for mirrors, business cards, and retail shelves with Rosepine or Frappe on Free forever.",
        tier: "free",
      },
      {
        title: "Portfolio, Maps Directions, Phone & Tip Link Templates",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, TikTok, Location (Google Maps), Phone, Website, and zero-commission Venmo templates.`,
        tier: "free",
      },
      {
        title: "Unlimited Service Menu, Aftercare & Portfolio Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for cuts, color prep, bridal inquiries, and aftercare products.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Consult & Appointment Slot Requests",
        description:
          "Accept 30-minute color consultation, barber cut, or new-client slot requests right on your mobile hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Live Chat, Analytics & Custom Domain",
        description:
          "Showcase client star ratings & written testimonials beside your service menu, answer hair-history questions in live visitor chat, track 30-day clicks, and connect your suite domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Hours, Payment Settings & Badge Applications",
        description:
          "Open Saturday or evening salon consultation windows with custom weekly availability, configure appointment payment settings, publish rich transformation posts, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your stylist handle free and apply Rosepine or Frappe",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your signature salon cover photo, and select Rosepine or Frappe from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Instagram, TikTok, Maps Location, Phone, Website & Venmo links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates and collapsible sections to organize your service menu, suite directions, tap-to-call line, and tip or existing salon booking URLs — and print your free QR code for your styling station.`,
      },
      {
        title: "Activate Pro bookings, client ratings & custom salon domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute consultation and chair booking requests, display client star ratings & testimonials, answer DMs via live chat, and launch on your branded salon domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can hair stylists and barbers open evening or Saturday booking slots on GetAt.Me?",
        answer: `Yes. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics calendar export, and ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly booking availability for evening and weekend salon hours alongside appointment payment settings.`,
      },
      {
        question:
          "What if my salon needs multi-hour color appointments, multi-chair calendars, or deposit checkout?",
        answer:
          "GetAt.Me's native booking form is built for fast 30-minute consultation and appointment slot requests with owner .ics export. If you rely on dedicated salon software for 2-hour balayage formulas, multi-stylist calendars, or upfront deposit checkout, link directly to that booking page from GetAt.Me with zero GetAt.Me commission while using your dark hub for reviews, directions, and live chat.",
      },
      {
        question: "Does GetAt.Me take a commission on outbound Venmo tips or salon booking links?",
        answer:
          "No. Outbound links to Venmo, Cash App, PayPal, retail affiliate shops, or your existing salon booking URL carry zero GetAt.Me commissions on Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: ["linktree", "milkshake", "taplink"],
    relatedUseCaseSlugs: ["beauty-and-grooming-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "barber-shop-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "esthetician-medspa-booking-bio",
      "tattoo-artist-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "local-service-booking-hub",
      "fitness-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "tattoo-artist-booking-bio",
    path: "/templates/tattoo-artist-booking-bio",
    source: "template_tattoo_artist_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Tattoo Artist Booking Bio Page Blueprint",
    description:
      "Build a tattoo artist or studio link-in-bio on GetAt.Me with Dracula or Rosepine themes, flash & deposit links, consult bookings, and client reviews.",
    eyebrow: "Setup Blueprint · Tattoo & Ink",
    h1: "Tattoo Artist & Studio Booking, Flash & Portfolio Bio Blueprint",
    lead: `Turn Instagram healed-work reels, convention booth QR scans, and client referrals into booked tattoo consultations. Launch Free forever with Dracula or Rosepine dark themes, scheduled flash-drop links, collapsible sections, Maps directions, and printable QR codes — then unlock Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation bookings, client star ratings & testimonials, live visitor chat, and a custom studio domain.`,
    shortName: "Tattoo Artist Booking Blueprint",
    shortSummary:
      "Dracula / Rosepine recipe pairing portfolio & flash drop links, deposit URLs, 30-min consult bookings, client star ratings, and studio QR codes.",
    bestFor: "Tattoo artists, flash illustrators, guest-spot artists & private studios",
    primaryTheme: "dracula",
    alternateTheme: "rosepine",
    mockHandle: "@ironwood_ink",
    mockHeadline: "Ironwood Ink · Custom Tattoo Studio",
    mockBio: "Custom blackwork, flash drops, consults & guest spots.",
    mockLinks: [
      "Book a 30-Min Tattoo Consult",
      "Available Flash & Portfolio",
      "Aftercare & Deposit Policy",
    ],
    mockHighlightPill: "Consult Bookings · Flash Drops",
    recommendedLinkTemplateIds: ["instagram", "tiktok", "location", "website", "venmo", "cashapp"],
    blueprintBlocks: [
      {
        title: "Studio Header, Booth QR Code & Dracula / Rosepine Theme",
        description:
          "Showcase your signature artwork banner, shop tagline, collapsible sections, and printable QR code for studio booths, tattoo conventions, and aftercare cards with Dracula or Rosepine on Free forever.",
        tier: "free",
      },
      {
        title: "Portfolio, Flash Drop Schedule, Shop Map & Deposit Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, TikTok, Location (Google Maps), Website, and zero-commission Venmo or Cash App templates — plus scheduled links for books-open and flash-drop windows.`,
        tier: "free",
      },
      {
        title: "Unlimited Flash Sheets, Aftercare, Merch & Guest-Spot Sections",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for flash sheets, healed work, aftercare guides, and guest-spot travel dates.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Tattoo Consultation Slot Requests",
        description:
          "Capture 30-minute custom piece consultation and placement scoping requests right on your mobile hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Live Chat, 30-Day Analytics & Custom Domain",
        description:
          "Display client star ratings & written testimonials beside your portfolio, answer sizing or healing questions in live visitor chat, track 30-day flash-drop clicks, and connect your studio domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Hours, Payment Settings & Badge Applications",
        description:
          "Open Saturday or evening studio consultation slots with custom weekly availability, configure appointment payment settings, publish rich healed-work posts, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your artist handle free and apply Dracula or Rosepine",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your signature flash or portfolio banner, and select Dracula or Rosepine from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Instagram, TikTok, Maps Location, Website & Deposit links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled links to share your portfolio, timed flash drops, shop map, and outbound Venmo/Cash App deposit URLs — and print your free QR code for studio booths and conventions.`,
      },
      {
        title: "Activate Pro consult bookings, client ratings & studio domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute tattoo consultation requests, feature client star ratings & testimonials, answer pre-consult DMs in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can tattoo artists schedule limited flash drops or books-open windows on GetAt.Me?",
        answer: `Yes. Every Free GetAt.Me account includes scheduled link publish and unpublish windows alongside ${THEME_COUNT} built-in dark themes, collapsible sections, and printable QR codes — so your books-open intake form or flash sheet link goes live and closes automatically.`,
      },
      {
        question:
          "How do tattoo artists handle full-day sessions and deposits alongside GetAt.Me bookings?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9–5) with owner .ics calendar export that works cleanly for custom tattoo consultations, while ProMax (${PROMAX_PRICE_LABEL}) unlocks evening/weekend custom weekly hours and appointment payment settings. For full-day tattoo sessions or third-party deposit checkouts, link straight to your studio portal, Venmo, Cash App, or PayPal with zero GetAt.Me commission.`,
      },
      {
        question:
          "Does GetAt.Me take a commission on outbound tattoo deposits, flash sales, or tips?",
        answer:
          "No. Outbound links to Venmo, Cash App, PayPal, print or merch stores, and external studio booking portals carry zero GetAt.Me commissions on Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: ["linktree", "lnk-bio", "taplink"],
    relatedUseCaseSlugs: ["beauty-and-grooming-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "barber-shop-booking-bio",
      "hair-stylist-salon-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "dj-event-booking-bio",
    path: "/templates/dj-event-booking-bio",
    source: "template_dj_event_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "DJ & Event Performer Booking Bio Blueprint",
    description:
      "Build a DJ & live event performer link-in-bio on GetAt.Me with live mixes, EPK, scheduled gig links, 30-min inquiry bookings, reviews & deposit URLs.",
    eyebrow: "Setup Blueprint · DJs & Event Performers",
    h1: "DJ & Live Event Performer Booking, Mixes & EPK Blueprint",
    lead: `Turn club crowds, wedding planners, and talent buyers into booked sets on one fast dark-mode hub. Launch Free forever with Tokyo or Dracula themes, SoundCloud/Spotify live mixes, scheduled upcoming gig links, collapsible EPK sections, zero-commission deposit URLs, and a booth QR code — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute event booking inquiries, client star ratings & written testimonials, live visitor chat, 30-day click analytics, and concierge custom domain setup.`,
    shortName: "DJ & Event Booking Blueprint",
    shortSummary:
      "Tokyo / Dracula layout recipe pairing live mixes, press kit EPK, scheduled gig dates, deposit links, 30-min consult bookings & client star ratings.",
    bestFor: "Club DJs, wedding & corporate event DJs, and live performers",
    primaryTheme: "tokyo",
    alternateTheme: "dracula",
    mockHandle: "@pulse_decks",
    mockHeadline: "Pulse Decks · Live Event DJ",
    mockBio: "Club sets, weddings & corporate events · Live mixes & EPK.",
    mockLinks: [
      "Live Mixes on SoundCloud",
      "DJ Press Kit & Tech Rider EPK",
      "Upcoming Gigs & Event Deposits",
    ],
    mockHighlightPill: "Live Mixes · Event Bookings",
    recommendedLinkTemplateIds: [
      "soundcloud",
      "spotify",
      "instagram",
      "youtube",
      "website",
      "venmo",
    ],
    blueprintBlocks: [
      {
        title: "Nightlife Cover Art, Booth QR Code & Tokyo / Dracula Theme",
        description: `Pair live-set photography with the Tokyo or Dracula dark theme (from ${THEME_COUNT} built-in themes Free) and print your built-in QR code for DJ booths, flyers, and event signage.`,
        tier: "free",
      },
      {
        title: "Live Mixes, Press Kit EPK & Scheduled Upcoming Gig Links",
        description:
          "Drop in SoundCloud, Spotify, YouTube, Instagram, and Website EPK links, organize Press Kit, Tech Rider, and Mixes inside collapsible sections, and use scheduled link publish/unpublish windows for upcoming gig tickets.",
        tier: "free",
      },
      {
        title: "Unlimited Gig Dates, Mix Archives & Deposit Links",
        description: `Move beyond the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — including outbound Venmo, Cash App, or PayPal event deposit links with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Event & Wedding Booking Consults",
        description:
          "Let couples, venues, and event planners request a 30-minute booking inquiry call right on your bio page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Live Chat, 30-Day Analytics & Domain",
        description:
          "Showcase client star ratings & written testimonials from past events, answer date-availability questions in live visitor chat, track 30-day mix and booking clicks, and connect your DJ domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening/Weekend Consult Hours, Payment Settings & Badges",
        description:
          "Configure evening or weekend custom weekly consultation availability, set up appointment payment settings, publish rich live-set recap posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your DJ handle free and apply Tokyo or Dracula",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a live-set banner photo, and select Tokyo or Dracula from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Live Mixes, Press Kit EPK, Scheduled Gigs & Deposit Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to feature SoundCloud/Spotify mixes, your press kit/EPK URL, upcoming gig tickets, and zero-commission Venmo/Cash App deposit links — plus print your free QR code for gigs.`,
      },
      {
        title: "Activate Pro booking inquiries, client ratings & custom domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute event inquiry calls with .ics export, showcase client star ratings & written testimonials, chat live with planners, and launch on your branded DJ domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can DJs schedule upcoming gig ticket links to expire automatically after a show?",
        answer: `Yes. Every Free GetAt.Me account includes scheduled link publish and unpublish windows alongside ${THEME_COUNT} built-in dark themes, collapsible sections, and printable QR codes — so each club night or ticket link goes live and retires on schedule.`,
      },
      {
        question:
          "How do DJs handle multi-hour event bookings and deposits alongside GetAt.Me bookings?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9–5) with owner .ics calendar export ideal for wedding, corporate, or promoter scoping calls, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly consultation hours and appointment payment settings. For full-event retainers or deposits, link directly to Venmo, Cash App, PayPal, or your contract portal with zero GetAt.Me commission.`,
      },
      {
        question:
          "Does GetAt.Me take a commission on outbound DJ deposit links, tips, or ticket URLs?",
        answer:
          "No. Outbound links to Venmo, Cash App, PayPal, Buy Me a Coffee, ticketing platforms, and external booking portals carry zero GetAt.Me commissions on Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: ["linktree", "tap-bio", "beacons"],
    relatedUseCaseSlugs: ["event-and-wedding-pros", "musicians-and-artists", "local-businesses"],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "personal-chef-catering-booking-bio",
      "musician-artist-epk",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "wedding-planner-booking-bio",
    path: "/templates/wedding-planner-booking-bio",
    source: "template_wedding_planner_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Wedding Planner Booking Bio Page Blueprint",
    description:
      "Build a wedding planner & event coordinator bio on GetAt.Me with Rosepine or Mocha themes, portfolio & vendor guides, consult bookings & reviews.",
    eyebrow: "Setup Blueprint · Weddings & Events",
    h1: "Wedding Planner & Event Coordinator Booking & Portfolio Blueprint",
    lead: `Turn Instagram real-wedding galleries, Pinterest inspiration boards, and bridal-expo QR scans into booked couple consultations. Launch Free forever with Rosepine or Mocha dark themes, editorial portfolio links, collapsible seasonal inquiry sections, preferred vendor guides, and a printable expo QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation bookings, client star ratings & written testimonials, partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Wedding Planner Blueprint",
    shortSummary:
      "Rosepine / Mocha recipe pairing editorial portfolios, vendor guides, seasonal inquiry sections, 30-min consult bookings, reviews & expo QR codes.",
    bestFor: "Wedding planners, bridal stylists & event coordinators",
    primaryTheme: "rosepine",
    alternateTheme: "mocha",
    mockHandle: "@ivory_aisle",
    mockHeadline: "Ivory Aisle · Wedding Planning",
    mockBio: "Editorial weddings, vendor guides & 2027 consult bookings.",
    mockLinks: [
      "Book a 30-Min Wedding Consult",
      "Editorial Wedding Portfolio",
      "Preferred Venue & Vendor Guide",
    ],
    mockHighlightPill: "Consult Bookings · Vendor Guide",
    recommendedLinkTemplateIds: ["instagram", "pinterest", "website", "calendly", "email", "phone"],
    blueprintBlocks: [
      {
        title: "Editorial Header, Expo QR Card & Rosepine / Mocha Theme",
        description: `Pair your signature real-wedding cover banner and planning philosophy with Rosepine or Mocha (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR code for bridal expos, venue open houses, and stationery cards.`,
        tier: "free",
      },
      {
        title: "Portfolio, Pinterest Boards & Seasonal Inquiry Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, Pinterest, Website, Calendly / Booking, Email, and Phone templates — plus scheduled link publish/unpublish windows for seasonal booking openings.`,
        tier: "free",
      },
      {
        title: "Unlimited Preferred Vendor Guides & Event Sections",
        description: `Move beyond the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — neatly grouped inside collapsible sections for Full Planning, Coordination, Real Weddings, and Preferred Venues & Vendors.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Wedding Consultation Slot Requests",
        description:
          "Let newly engaged couples book a 30-minute planning discovery call directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Partner Referrals, Live Chat & Domain",
        description:
          "Feature client star ratings & written testimonials from past couples, cross-refer trusted photographers, florists, and DJs via the client referral network, answer date-availability questions in live chat, track 30-day clicks, and connect your studio domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Consult Hours, Payment Settings & Badges",
        description:
          "Open evening or weekend couple consultation windows with custom weekly availability, configure appointment payment settings, publish rich real-wedding recap posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Rosepine or Mocha",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload an editorial wedding cover banner, and choose Rosepine or Mocha from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Portfolio, Seasonal Inquiry & Preferred Vendor Guide links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share Instagram, Pinterest boards, your editorial portfolio, seasonal availability inquiries, and preferred vendor guide — and print your free QR code for bridal expos and venue showcases.`,
      },
      {
        title: "Activate Pro consult bookings, reviews, referrals & studio domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute couple consult requests with .ics export, showcase client star ratings & written testimonials, cross-refer trusted venues and vendors, chat live with couples, and launch on your branded planning domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can wedding planners schedule seasonal availability or inquiry links on GetAt.Me?",
        answer: `Yes. Every Free GetAt.Me account includes scheduled link publish and unpublish windows alongside ${THEME_COUNT} built-in dark themes, collapsible sections, and a printable bridal-expo QR code — so your peak-season inquiry link opens and closes automatically.`,
      },
      {
        question:
          "How do wedding planners handle weekend couple consultations and retainers on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9–5) with owner .ics calendar export ideal for initial couple discovery calls, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening/weekend consultation hours and appointment payment settings. For full wedding planning retainers or proposal portals, link straight to your client CRM or payment URL with zero GetAt.Me commission.`,
      },
      {
        question:
          "Can event coordinators share preferred vendor guides and partner referrals on one hub?",
        answer: `Yes. Organize preferred venues, florists, photographers, and DJs inside collapsible sections (with unlimited links on ${PLAN_CATALOG.premium.name}+), and use GetAt.Me Pro's built-in client referral network, client star ratings & written testimonials, live visitor chat, and concierge custom domain setup to convert referrals on one branded URL.`,
      },
    ],
    relatedComparisonSlugs: ["bio-site", "linktree", "carrd"],
    relatedUseCaseSlugs: ["event-and-wedding-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "florist-event-design-booking-bio",
      "personal-chef-catering-booking-bio",
      "photographer-booking-portfolio",
      "dj-event-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "esthetician-medspa-booking-bio",
    path: "/templates/esthetician-medspa-booking-bio",
    source: "template_esthetician_medspa_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Esthetician & Med-Spa Booking Bio Blueprint",
    description:
      "Build an esthetician or med-spa link-in-bio on GetAt.Me with Rosepine or Macchiato themes, treatment menus, pre-/post-care guides & consult booking.",
    eyebrow: "Setup Blueprint · Skincare & Esthetics",
    h1: "Esthetician & Boutique Med-Spa Booking Bio Blueprint",
    lead: `Turn Instagram skincare reels, client referrals, and treatment-room QR scans into booked initial skin consultations. Launch Free forever with Rosepine or Macchiato dark themes, collapsible facial & peel menu sections, pre-/post-care prep links, Maps directions, and a printable treatment-room QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute skin-consultation booking requests, client star ratings & written testimonials, partner referrals, live visitor chat for general service questions, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Esthetician Med-Spa Blueprint",
    shortSummary:
      "Rosepine / Macchiato recipe pairing facial menus, collapsible pre-/post-care guides, 30-min skin consults, client star ratings & room QR cards.",
    bestFor: "Solo estheticians, licensed facialists & boutique med-spa providers",
    primaryTheme: "rosepine",
    alternateTheme: "macchiato",
    mockHandle: "@lumen_skin",
    mockHeadline: "Lumen Skin · Esthetics Studio",
    mockBio: "Custom facials, peels & skin consults — book your visit.",
    mockLinks: [
      "Book a 30-Min Skin Consult",
      "Facial & Peel Treatment Menu",
      "Pre- & Post-Care Prep Guide",
    ],
    mockHighlightPill: "Skin Consults · Client Reviews",
    recommendedLinkTemplateIds: ["instagram", "tiktok", "location", "phone", "website", "calendly"],
    blueprintBlocks: [
      {
        title: "Studio Header, Treatment-Room QR Card & Rosepine / Macchiato Theme",
        description: `Pair your serene studio cover banner and service specialty with Rosepine or Macchiato (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for treatment rooms, front desks, and aftercare bags.`,
        tier: "free",
      },
      {
        title: "Treatment Menu, Clinical Portal & Seasonal Promo Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, TikTok, Location (Google Maps), Phone, Website, and Calendly / Booking templates — plus scheduled link publish/unpublish windows for seasonal facial specials.`,
        tier: "free",
      },
      {
        title: "Unlimited Facial Menus & Collapsible Pre-/Post-Care Guides",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Facials & Peels, Pre- & Post-Care Guides, Homecare Links, and your external clinical intake portal.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min General Skin-Consultation Slot Requests",
        description:
          "Capture 30-minute initial skin-consultation and service-intro requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro, while routing any clinical health-history or consent forms to your practice's dedicated portal.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Live Service Q&A, Analytics & Custom Domain",
        description:
          "Showcase client star ratings & written testimonials beside your service menu, answer general booking or prep questions in live visitor chat (no medical records collected), track 30-day clicks, and connect your studio domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Saturday Consult Hours, Payment Settings & Badges",
        description:
          "Open evening or Saturday consultation windows with custom weekly availability, configure appointment payment settings, publish rich studio update posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Rosepine or Macchiato",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your studio cover banner, and choose Rosepine or Macchiato from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Treatment Menu, Pre-/Post-Care Guides & Booking Portal Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share your facial & peel menu, pre-/post-care prep links, Maps directions, tap-to-call line, and external clinical booking/intake URL — and print your free QR card for treatment rooms.`,
      },
      {
        title: "Activate Pro skin-consult bookings, ratings, chat & studio domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute general skin-consultation requests with .ics export, feature client star ratings & written testimonials, answer general service questions in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should estheticians and med-spas handle clinical intake forms or health histories alongside GetAt.Me?",
        answer:
          "Use GetAt.Me's native 30-minute booking form and live visitor chat strictly for general skincare service inquiries and initial consultation scheduling — never for collecting protected health information (PHI) or medical histories. Link straight to your clinic's dedicated EMR, consent, or med-spa intake portal with zero GetAt.Me commission.",
      },
      {
        question:
          "Can estheticians organize treatment menus and pre-/post-care guides cleanly on GetAt.Me?",
        answer: `Yes. Every Free account includes collapsible sections, scheduled link windows for seasonal promotions, all ${THEME_COUNT} built-in dark themes, and a printable treatment-room QR card. Upgrade to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) or ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}) for unlimited links across every facial, peel, and prep guide.`,
      },
      {
        question: "Can solo facialists open evening or Saturday consultation slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics calendar export, client star ratings & written testimonials, live visitor chat, 30-day analytics, and concierge custom domain setup — while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening/weekend hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["snipfeed", "linktree", "bio-site"],
    relatedUseCaseSlugs: [
      "beauty-and-grooming-pros",
      "fitness-and-wellness-coaches",
      "local-businesses",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "massage-therapist-wellness-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "hair-stylist-salon-booking-bio",
      "local-service-booking-hub",
      "tattoo-artist-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "nail-tech-lash-studio-booking-bio",
    path: "/templates/nail-tech-lash-studio-booking-bio",
    source: "template_nail_tech_lash_studio_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Nail Tech & Lash Studio Booking Bio Blueprint",
    description:
      "Build a nail tech or lash studio link-in-bio on GetAt.Me with Rosepine or Dracula themes, service menus, deposit & aftercare links & booking.",
    eyebrow: "Setup Blueprint · Nails & Lashes",
    h1: "Nail Tech & Lash Studio Booking, Menu & Aftercare Bio Blueprint",
    lead: `Turn Instagram nail-art reels, lash-set galleries, and station QR scans into booked seats with clear deposit and aftercare rules upfront. Launch Free forever with Rosepine or Dracula dark themes, collapsible service-menu and aftercare sections, zero-commission Venmo/Cash App deposit links, scheduled last-minute squeeze-in slots, and a printable station QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation/fill-intro booking requests, client star ratings & written testimonials, beauty-partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Nail & Lash Studio Blueprint",
    shortSummary:
      "Rosepine / Dracula recipe pairing service menus, deposit & aftercare links, 30-min consults, client star ratings & station QR cards.",
    bestFor: "Independent nail technicians, Gel-X artists & lash extension studios",
    primaryTheme: "rosepine",
    alternateTheme: "dracula",
    mockHandle: "@gloss_lash",
    mockHeadline: "Gloss Studio · Nails & Lashes",
    mockBio: "Gel-X sets, lash extensions & studio bookings — book today.",
    mockLinks: [
      "Book a 30-Min Set Consult",
      "Nail & Lash Service Menu",
      "Deposit & Aftercare Guide",
    ],
    mockHighlightPill: "Nails & Lashes · Reviews",
    recommendedLinkTemplateIds: ["instagram", "tiktok", "location", "venmo", "cashapp", "calendly"],
    blueprintBlocks: [
      {
        title: "Studio Header, Station QR Card & Rosepine / Dracula Theme",
        description: `Pair your nail-art or lash-studio cover photo and specialty tagline with Rosepine or Dracula (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for your manicure table, lash bed, or mirror stand.`,
        tier: "free",
      },
      {
        title: "Portfolio, Deposit & Scheduled Squeeze-In Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, TikTok, Location (Google Maps), Venmo, Cash App, and Calendly / Booking templates — with zero GetAt.Me commission on deposit URLs and scheduled link windows for flash openings or seasonal nail sets.`,
        tier: "free",
      },
      {
        title: "Unlimited Service Menus & Collapsible Aftercare Policies",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Gel-X & Acrylic Menus, Classic/Volume Lash Sets, Deposit & Cancellation Policies, and Lash/Nail Aftercare Guides.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Consultation & New-Client Slot Requests",
        description:
          "Capture 30-minute bridal-nail consults, lash patch-test visits, or quick fill-intro slot requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while linking full 2-hour set calendars straight to your existing salon scheduler.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Beauty Referrals, Live Chat & Domain",
        description:
          "Showcase client star ratings & written testimonials right beside your nail and lash menu, cross-refer neighboring brow artists, estheticians, and hair stylists via the client referral network, answer shade or fill-timing questions in live chat, track 30-day clicks, and launch your studio domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Studio Hours, Payment Settings & Badges",
        description:
          "Open evening or Saturday consultation windows with custom weekly availability, configure appointment payment settings, publish rich nail-set & lash-reveal posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Rosepine or Dracula",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a close-up nail or lash cover banner, and choose Rosepine or Dracula from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Service Menu, Deposit, Aftercare & Portfolio Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share Instagram, TikTok, Maps directions, your booking link, aftercare rules, and zero-commission Venmo or Cash App deposit URLs — and print your free QR code for your station.`,
      },
      {
        title: "Activate Pro bookings, star ratings, chat & studio domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute consult requests with .ics export, display client star ratings & written testimonials, cross-refer local beauty pros, answer quick client questions in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can nail techs and lash artists link deposits and booking policies with zero fees?",
        answer:
          "Yes. Outbound links to Venmo, Cash App, PayPal, or your existing salon deposit and booking portal carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — and collapsible sections keep deposit, late-arrival, and lash/nail aftercare policies tidy right beside your booking link.",
      },
      {
        question:
          "How should independent nail techs schedule last-minute openings or seasonal flash sets?",
        answer: `Every Free GetAt.Me account includes scheduled link publish and unpublish windows alongside ${THEME_COUNT} built-in dark themes, collapsible sections, and a printable station QR code — so holiday nail specials or same-week squeeze-in links go live and expire automatically.`,
      },
      {
        question: "Can a lash studio book full 2-hour sets or weekend hours alongside GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9–5) with owner .ics calendar export ideal for bridal consultations, lash patch tests, or quick fill intros, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening/weekend hours, appointment payment settings, rich posts, and Verified & Vetted badge applications. For multi-hour full sets, link straight to your dedicated salon scheduler with zero commission.`,
      },
    ],
    relatedComparisonSlugs: ["pillar", "linktree", "milkshake"],
    relatedUseCaseSlugs: ["beauty-and-grooming-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "barber-shop-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "esthetician-medspa-booking-bio",
      "hair-stylist-salon-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "barber-shop-booking-bio",
    path: "/templates/barber-shop-booking-bio",
    source: "template_barber_shop_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Barber Shop & Grooming Booking Bio Blueprint",
    description:
      "Build a barber shop or grooming studio link-in-bio on GetAt.Me with Monokai or Tomorrow themes, cut menus, walk-in hours & chair booking.",
    eyebrow: "Setup Blueprint · Barbers & Grooming",
    h1: "Barber Shop & Independent Barber Chair Booking Bio Blueprint",
    lead: `Turn Instagram fade reels, Maps taps, and mirror QR scans into booked chairs with walk-in hours and deposit rules clear upfront. Launch Free forever with Monokai or Tomorrow dark themes, collapsible cut-and-beard menu and cancellation-policy sections, zero-commission Venmo/Cash App deposit links, scheduled same-day chair openings, and a printable station QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute chair-booking requests, client star ratings & written testimonials, neighborhood partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Barber Shop Booking Blueprint",
    shortSummary:
      "Monokai / Tomorrow recipe pairing cut & beard menus, walk-in hours, deposit policies, 30-min chair bookings, reviews & mirror QR cards.",
    bestFor: "Independent barbers, fade specialists & grooming studios",
    primaryTheme: "monokai",
    alternateTheme: "tomorrow",
    mockHandle: "@blade_studio",
    mockHeadline: "Blade Studio · Cuts & Fades",
    mockBio: "Skin fades, beard trims & walk-in hours — grab your chair.",
    mockLinks: [
      "Book a 30-Min Cut or Trim",
      "Cut, Fade & Beard Service Menu",
      "Walk-In Hours & Deposit Policy",
    ],
    mockHighlightPill: "Barbers · Chair Bookings",
    recommendedLinkTemplateIds: ["instagram", "location", "phone", "venmo", "cashapp", "calendly"],
    blueprintBlocks: [
      {
        title: "Shop Header, Mirror QR Card & Monokai / Tomorrow Theme",
        description: `Pair a crisp fade or barbershop cover banner and specialty tagline with Monokai or Tomorrow (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for your barber station mirror, front counter, and shop window.`,
        tier: "free",
      },
      {
        title: "Cut Portfolio, Walk-In Hours, Deposit & Review Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, Location (Google Maps), tap-to-call Phone, Venmo, Cash App, and Calendly / Booking templates — with zero GetAt.Me commission on deposit URLs and scheduled link windows for holiday or same-day chair openings.`,
        tier: "free",
      },
      {
        title: "Unlimited Cut & Beard Menus + Collapsible Policy Sections",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Skin Fades & Scissor Cuts, Beard Trims & Hot Towel Shaves, Walk-In Hours, Deposit & Cancellation Policies, and outbound Google or Yelp client review links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Chair Booking & Beard-Trim Slot Requests",
        description:
          "Capture 30-minute haircut, lineup, beard-trim, or new-client consult requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while linking multi-barber shop rosters or hour-long grooming combos to your existing shop scheduler with zero commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Local Referrals, Live Chat & Shop Domain",
        description:
          "Feature native client star ratings & written testimonials right beside your cut menu, cross-refer neighboring hair stylists, tattoo artists, or tailors via the client referral network, answer walk-in or hair-type questions in live visitor chat, track 30-day clicks, and launch your shop domain via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Barber Hours, Payment Settings & Badges",
        description:
          "Open evening or Saturday and Sunday chair windows with custom weekly availability, configure appointment payment settings, publish rich fresh-cut portfolio posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your barber handle free and apply Monokai or Tomorrow",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a sharp shop or fade-work cover banner, and choose Monokai or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Cut Menu, Walk-In Hours, Deposit Policy & Portfolio Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share Instagram cut reels, Google Maps directions, tap-to-call Phone, walk-in hours, deposit/cancellation rules, and zero-commission Venmo or Cash App links — and print your free QR card for your mirror.`,
      },
      {
        title: "Activate Pro chair bookings, client star ratings, chat & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute chair-booking requests with .ics export, showcase native client star ratings & written testimonials, cross-refer local pros, answer quick walk-in questions in live chat, and launch on your branded shop domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can independent barbers share walk-in hours, cut menus, and deposit rules with zero fees?",
        answer:
          "Yes. Outbound links to Venmo, Cash App, PayPal, or your existing barbershop deposit and booking system carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — and collapsible sections keep cut/beard menus, walk-in hours, and no-show cancellation policies organized right beside your chair booking link.",
      },
      {
        question:
          "How should a barber studio promote same-day chair openings or holiday hours on GetAt.Me?",
        answer: `Every Free GetAt.Me account includes scheduled link publish and unpublish windows alongside ${THEME_COUNT} built-in dark themes, collapsible sections, and a printable mirror QR code — so same-day squeeze-in slots, holiday cut hours, or grooming promos appear and expire automatically.`,
      },
      {
        question: "Can a barbershop open evening or Saturday chair bookings alongside GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9–5) with owner .ics calendar export that fits standard haircuts, lineups, and beard trims, plus native client star ratings, live chat, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and weekend chair availability, appointment payment settings, rich portfolio posts, and Verified & Vetted badge applications — or you can link multi-barber calendars straight out with zero fees.`,
      },
    ],
    relatedComparisonSlugs: ["pensight", "linktree", "bio-site"],
    relatedUseCaseSlugs: ["beauty-and-grooming-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "massage-therapist-wellness-booking-bio",
      "hair-stylist-salon-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "tattoo-artist-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "massage-therapist-wellness-booking-bio",
    path: "/templates/massage-therapist-wellness-booking-bio",
    source: "template_massage_therapist_wellness_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Massage Therapist & Wellness Booking Bio",
    description:
      "Build a massage therapist or wellness studio link-in-bio on GetAt.Me with Macchiato or Frappe themes, modality menus, waivers & bookings.",
    eyebrow: "Setup Blueprint · Massage & Wellness",
    h1: "Massage Therapist & Wellness Studio Booking Bio Blueprint",
    lead: `Turn local searches, client referrals, and treatment-room QR scans into calm, well-prepared bodywork bookings. Launch Free forever with Macchiato or Frappe dark themes, collapsible modality menu and arrival/cancellation policy sections, zero-commission outbound links to your dedicated intake/health waiver portal and gift-certificate checkout, scheduled seasonal gift-voucher promos, and a printable studio QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute new-client consult or express-session requests, native client star ratings & written testimonials, local wellness referrals, live visitor chat for general service questions, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Massage & Wellness Blueprint",
    shortSummary:
      "Macchiato / Frappe recipe pairing modality menus, outbound waiver & gift-card links, 30-min intake bookings, star ratings & room QR cards.",
    bestFor: "Licensed massage therapists, bodywork practitioners & wellness studios",
    primaryTheme: "macchiato",
    alternateTheme: "frappe",
    mockHandle: "@haven_massage",
    mockHeadline: "Haven Massage · Bodywork Spa",
    mockBio: "Therapeutic bodywork, modality menu & calm studio booking.",
    mockLinks: [
      "Book a 30-Min Session Intro",
      "Modality Menu & Gift Links",
      "Intake Waiver & Studio Policy",
    ],
    mockHighlightPill: "Massage · Wellness Studio",
    recommendedLinkTemplateIds: ["website", "calendly", "location", "phone", "instagram", "venmo"],
    blueprintBlocks: [
      {
        title: "Calm Studio Header, Room QR Card & Macchiato / Frappe Theme",
        description: `Pair a serene treatment-room cover banner and modality focus with Macchiato or Frappe (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for reception desks, treatment tables, and client aftercare cards.`,
        tier: "free",
      },
      {
        title: "Session Booking, Intake Waiver & Gift-Certificate Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Website, Calendly / Booking, Location (Google Maps), Phone, Instagram, and Venmo templates — pairing zero-commission outbound links to your dedicated health-intake/waiver portal, 60/90-minute bodywork scheduler, and gift-certificate checkout with scheduled holiday gift promo windows.`,
        tier: "free",
      },
      {
        title: "Unlimited Modality Menus & Arrival / Cancellation Policies",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Deep Tissue, Swedish & Sports Recovery Modalities, Add-On Enhancements, Outbound Gift-Certificate Links, and Arrival, Late-Check-In & Cancellation Policies.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min General Intro & Express-Session Requests",
        description:
          "Capture 30-minute new-client intake calls, chair-massage event inquiries, or express bodywork slot requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping health-history forms, contraindication disclosures, and signed liability waivers on your dedicated external intake portal.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Wellness Referrals, Live Chat & Domain",
        description:
          "Display native client star ratings & written testimonials beside your modality menu, cross-refer local physical therapists, estheticians, or yoga studios via the client referral network, answer general parking or session-length questions in live visitor chat (never collecting medical records or PHI), track 30-day clicks, and launch your studio domain (such as haven-massage.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Studio Hours, Payment Settings & Badges",
        description:
          "Open evening or Saturday/Sunday session windows with custom weekly availability, configure appointment payment settings, publish rich studio seasonal announcements, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Macchiato or Frappe",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a calm treatment-room cover photo, and choose Macchiato or Frappe from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Modality Menu, Outbound Waiver, Gift & Policy Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share your modality menu, arrival/cancellation policy, Google Maps parking directions, tap-to-call studio line, zero-commission outbound intake/health-waiver URL, and outbound gift-certificate link — and print your free studio QR card.`,
      },
      {
        title: "Activate Pro bookings, star ratings, live chat & studio domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute general intake or express-session requests with .ics export, showcase native client star ratings & written testimonials, cross-refer local wellness pros, answer general service questions in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should massage therapists handle health intake forms and liability waivers alongside GetAt.Me?",
        answer:
          "Use GetAt.Me's native 30-minute booking form and live visitor chat strictly for general appointment inquiries, parking, and modality questions — never for collecting protected health information (PHI), medical or injury histories, contraindication disclosures, or signed health/liability waivers. Place a zero-commission outbound link straight to your dedicated intake or EHR waiver portal right inside your collapsible New-Client section.",
      },
      {
        question:
          "Can bodywork studios share modality menus, arrival policies, and outbound gift-certificate links with zero fees?",
        answer: `Yes. Outbound links to your external gift-certificate checkout, 60/90-minute bodywork scheduler, Venmo, Cash App, or PayPal carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — and collapsible sections plus scheduled link windows keep modality menus, arrival/cancellation policies, and seasonal gift promos tidy on one dark hub with all ${THEME_COUNT} built-in themes and a printable studio QR card.`,
      },
      {
        question:
          "Can licensed massage therapists open evening or weekend booking slots alongside GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form (default Mon–Fri 9:00 AM–5:00 PM) with owner .ics calendar export, native client star ratings & written testimonials, wellness partner referrals, live visitor chat for general service questions, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and weekend booking hours, appointment payment settings, rich posts, and Verified & Vetted badge applications — or link out to your 60/90-minute bodywork calendar with zero commission.`,
      },
    ],
    relatedComparisonSlugs: ["zaap", "bio-site", "linktree"],
    relatedUseCaseSlugs: [
      "beauty-and-grooming-pros",
      "fitness-and-wellness-coaches",
      "local-businesses",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "esthetician-medspa-booking-bio",
      "hair-stylist-salon-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "barber-shop-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "florist-event-design-booking-bio",
    path: "/templates/florist-event-design-booking-bio",
    source: "template_florist_event_design_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Florist & Event Design Booking Bio Blueprint",
    description:
      "Build a florist & event floral design link-in-bio on GetAt.Me with Rosepine or Macchiato themes, seasonal lookbooks, packages & bookings.",
    eyebrow: "Setup Blueprint · Florists & Styling",
    h1: "Florist & Event Floral Design Booking & Lookbook Bio Blueprint",
    lead: `Turn Instagram stem reels, Pinterest floral boards, and venue-showcase QR scans into booked design consultations. Launch Free forever with Rosepine or Macchiato dark themes, seasonal lookbook galleries, collapsible wedding and event floral package sections, preferred venue collaborations, delivery and setup/strike FAQ links, zero-commission outbound proposal or retainer URLs, scheduled holiday bouquet drops, and a printable studio QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute floral consultation booking requests, native client star ratings & written testimonials, wedding-vendor referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Florist & Event Blueprint",
    shortSummary:
      "Rosepine / Macchiato recipe pairing seasonal lookbooks, floral packages, venue collabs, delivery/setup FAQ, 30-min consults & star ratings.",
    bestFor: "Independent florists, wedding floral designers & event-styling studios",
    primaryTheme: "rosepine",
    alternateTheme: "macchiato",
    mockHandle: "@petal_studio",
    mockHeadline: "Petal Studio · Floral Design",
    mockBio: "Wedding florals, seasonal lookbooks & event styling studio.",
    mockLinks: [
      "Book a 30-Min Floral Consult",
      "Seasonal Lookbook & Packages",
      "Venue Collabs & Delivery FAQ",
    ],
    mockHighlightPill: "Floral Consults · Lookbook",
    recommendedLinkTemplateIds: ["instagram", "pinterest", "website", "calendly", "email", "venmo"],
    blueprintBlocks: [
      {
        title: "Floral Studio Header, Showcase QR Card & Rosepine / Macchiato Theme",
        description: `Pair a signature installation or seasonal bouquet cover banner with Rosepine or Macchiato (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for bridal showcases, flower bars, venue open houses, and ribbon tags.`,
        tier: "free",
      },
      {
        title: "Seasonal Lookbook, Outbound Questionnaire & Holiday Drop Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, Pinterest, Website, Calendly / Booking, Email, and Venmo templates — linking directly to your seasonal portfolio, external multi-field wedding floral questionnaire, and zero-commission retainer URLs with scheduled link windows for Valentine's, Mother's Day, or seasonal bouquet pre-orders.`,
        tier: "free",
      },
      {
        title: "Unlimited Floral Packages, Venue Collaborations & Delivery FAQ",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Wedding & Ceremony Florals, Reception & Tablescape Packages, Preferred Venue Collaborations, and Delivery, Setup, Strike & Stem-Seasonality FAQs.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Floral Design Consultation Booking Form",
        description:
          "Capture 30-minute couple or corporate floral consultation requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while routing detailed multi-field floral proposals, moodboards, and invoice contracts to your external event CRM with zero commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Venue Referrals, Live Chat & Studio Domain",
        description:
          "Showcase native client star ratings & written testimonials next to your lookbook, cross-refer trusted wedding planners, photographers, and DJs via the client referral network, answer date-availability or delivery-minimum questions in live visitor chat, track 30-day lookbook clicks, and connect your studio domain (such as petal-studio.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Consult Hours, Payment Settings & Badges",
        description:
          "Open evening or Sunday consultation windows around weekend wedding installations with custom weekly availability, configure appointment payment settings, publish rich seasonal installation recap posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your floral studio handle free and apply Rosepine or Macchiato",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload an editorial centerpiece or ceremony-arch cover banner, and choose Rosepine or Macchiato from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Lookbook, Floral Packages, Venue Collabs & Delivery FAQ Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to share Instagram and Pinterest lookbooks, wedding & event floral package guides, preferred venue collaborations, delivery/setup/strike FAQ policies, and zero-commission external questionnaire or deposit links — and print your free studio QR card.`,
      },
      {
        title: "Activate Pro floral consults, star ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute floral consultation booking requests with .ics export, feature native client star ratings & written testimonials, cross-refer local wedding planners and venues, answer quick date questions in live chat, and launch on your branded floral studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should florists handle detailed wedding inquiry questionnaires and proposals alongside GetAt.Me?",
        answer:
          "Use GetAt.Me Pro's native 30-minute booking form (with owner .ics calendar export) and live visitor chat to book initial floral design consultations and answer quick date or minimum-spend questions, while linking out with zero commission to your external multi-field wedding inquiry questionnaire, floral proposal software, or invoice portal inside a collapsible Inquiry section.",
      },
      {
        question:
          "Can event florists organize seasonal lookbooks, venue collaborations, and delivery/setup FAQs cleanly?",
        answer: `Yes. Every Free GetAt.Me account includes all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link publish/unpublish windows for seasonal bouquet pre-orders or booking windows, and a printable showcase QR card — with unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) so floral packages, preferred venue galleries, and delivery/setup/strike policies stay neatly structured.`,
      },
      {
        question:
          "Can wedding floral studios open evening or off-peak consultation hours around weekend installs?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, venue/planner partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly consultation schedules for evenings or Sundays, appointment payment settings, rich visual posts, and Verified & Vetted badge applications — while outbound Venmo, PayPal, or floral retainer links always carry zero GetAt.Me commission.`,
      },
    ],
    relatedComparisonSlugs: ["komi", "bio-site", "linktree"],
    relatedUseCaseSlugs: ["event-and-wedding-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "personal-chef-catering-booking-bio",
      "photographer-booking-portfolio",
      "dj-event-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "interior-designer-staging-booking-bio",
    path: "/templates/interior-designer-staging-booking-bio",
    source: "template_interior_designer_staging_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Interior Designer & Home Staging Bio Blueprint",
    description:
      "Build an interior designer or home stager link-in-bio on GetAt.Me with Mocha or Rosepine themes, room lookbooks, packages & consults.",
    eyebrow: "Setup Blueprint · Interiors & Staging",
    h1: "Interior Designer & Home Staging Booking & Lookbook Bio Blueprint",
    lead: `Turn Instagram room reveals, Pinterest moodboards, and open-house or showhouse QR scans into booked residential design and home-staging discovery calls. Launch Free forever with Mocha or Rosepine dark themes, room-by-room portfolio lookbooks, collapsible staging vs full-service design package guides, trade and vendor moodboard links, process and timeline FAQs, zero-commission outbound inquiry questionnaires or retainer URLs, scheduled seasonal booking-window links, and a printable studio QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute project discovery calls, native client star ratings & written testimonials, partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Interior & Staging Blueprint",
    shortSummary:
      "Mocha / Rosepine recipe for room lookbooks, staging vs design packages, trade moodboards, process FAQ, 30-min consults & star ratings.",
    bestFor: "Independent interior designers, home stagers & residential design studios",
    primaryTheme: "mocha",
    alternateTheme: "rosepine",
    mockHandle: "@linen_design",
    mockHeadline: "Linen Design · Interiors",
    mockBio: "Residential interiors, staging packages & project consults.",
    mockLinks: [
      "Book a 30-Min Design Consult",
      "Room Lookbook & Packages",
      "Trade Moodboards & Process FAQ",
    ],
    mockHighlightPill: "Design Consults · Lookbook",
    recommendedLinkTemplateIds: [
      "instagram",
      "pinterest",
      "website",
      "calendly",
      "email",
      "linkedin",
    ],
    blueprintBlocks: [
      {
        title: "Studio Header, Showhouse QR Card & Mocha / Rosepine Theme",
        description: `Pair a signature room-reveal cover banner and studio focus with Mocha or Rosepine (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR card for staged homes, showroom visits, client welcome binders, and trade events.`,
        tier: "free",
      },
      {
        title: "Room-by-Room Lookbook, Project Questionnaire & Booking Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, Pinterest, Website, Calendly / Booking, Email, and LinkedIn templates — pairing room-by-room portfolio galleries with zero-commission outbound project-intake questionnaires and scheduled quarterly design-slot openings.`,
        tier: "free",
      },
      {
        title: "Unlimited Staging vs Full-Service Packages, Trade & Process FAQ",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Occupied & Vacant Home Staging Packages, Full-Service Residential Design, Trade & Vendor Moodboard Links, and Design Process, Lead-Time & Procurement FAQs.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Project Inquiry & Discovery Call Form",
        description:
          "Capture 30-minute homeowner discovery calls or listing-agent staging walk-through requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while routing detailed floor plans, budgets, and proposals to your external studio CRM with zero commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Trade Referrals, Live Chat & Studio Domain",
        description:
          "Showcase native client star ratings & written testimonials alongside your room lookbook, cross-refer trusted architects, listing agents, photographers, and remodelers via the client referral network, answer timeline or room-scope questions in live visitor chat, track 30-day lookbook clicks, and launch your studio domain (such as linen-design.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Walkthrough Hours, Payment Settings & Badges",
        description:
          "Open evening or Saturday consultation windows for homeowner walkthroughs with custom weekly availability, configure appointment payment settings, publish rich room-reveal project posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your studio handle free and apply Mocha or Rosepine",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a hero living-room or staged-property cover banner, and choose Mocha or Rosepine from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Room Lookbooks, Staging vs Design Packages & Trade Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to organize room-by-room Instagram and Pinterest lookbooks, staging vs full-service design packages, trade and vendor moodboard links, process FAQs, and zero-commission external project questionnaires — and print your free studio QR card.`,
      },
      {
        title: "Activate Pro discovery calls, star ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute project inquiry and discovery calls with .ics export, showcase native client star ratings & written testimonials, cross-refer listing agents and trade partners, answer scope questions in live chat, and launch on your branded design domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should interior designers and home stagers handle multi-field project questionnaires and proposals alongside GetAt.Me?",
        answer:
          "Use GetAt.Me Pro's native 30-minute booking form (with owner .ics calendar export) and live visitor chat to book initial homeowner discovery calls or staging walkthroughs and answer quick scope or lead-time questions, while linking out with zero commission to your external project questionnaire, studio design CRM, or retainer invoice portal inside a collapsible Project Inquiry section.",
      },
      {
        question:
          "Can design and staging studios separate staging packages, full-service interiors, and trade moodboards cleanly?",
        answer: `Yes. Every Free GetAt.Me account includes all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link publish/unpublish windows for quarterly design availability, and a printable showhouse QR card — with unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) so vacant/occupied staging tiers, full-service room packages, vendor moodboards, and process FAQs stay neatly organized.`,
      },
      {
        question:
          "Can residential designers open evening or weekend discovery-call slots for working homeowners?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, architect and agent partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and weekend consultation schedules, appointment payment settings, rich visual reveal posts, and Verified & Vetted badge applications — while outbound invoice or retainer links always carry zero GetAt.Me commission.`,
      },
    ],
    relatedComparisonSlugs: ["hopp", "solo-to", "bio-site", "carrd", "linktree"],
    relatedUseCaseSlugs: [
      "home-and-design-pros",
      "trades-and-home-service-pros",
      "freelancers",
      "consultants",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "real-estate-agent-bio-hub",
      "freelancer-portfolio-hub",
      "photographer-booking-portfolio",
      "local-service-booking-hub",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "personal-chef-catering-booking-bio",
    path: "/templates/personal-chef-catering-booking-bio",
    source: "template_personal_chef_catering_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "Personal Chef & Catering Booking Bio Blueprint",
    description:
      "Build a personal chef or boutique catering link-in-bio on GetAt.Me with Rosepine or Tomorrow themes, sample menus, meal-prep packages & tastings.",
    eyebrow: "Setup Blueprint · Chefs & Catering",
    h1: "Personal Chef & Boutique Catering Booking & Menu Bio Blueprint",
    lead: `Turn plated dinner reels, seasonal tasting highlights, and dinner-party table-card QR scans into booked private dining, weekly meal-prep, and boutique catering clients. Launch Free forever with Rosepine or Tomorrow dark themes, seasonal sample menus, collapsible weekly meal-prep vs private dinner packages, zero-commission outbound dietary & allergen intake or retainer links, scheduled holiday menu drops, and a printable menu QR card — then activate Pro (${PRO_PRICE_LABEL}) for native 30-minute tasting and event consultation bookings, native client star ratings & written testimonials, event-partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    shortName: "Chef & Catering Blueprint",
    shortSummary:
      "Rosepine / Tomorrow recipe for seasonal sample menus, meal-prep vs private dinner packages, external allergen intake, tasting calls & star ratings.",
    bestFor:
      "Independent personal chefs, private dining chefs, weekly meal-prep services & boutique caterers",
    primaryTheme: "rosepine",
    alternateTheme: "tomorrow",
    mockHandle: "@hearth_chef",
    mockHeadline: "Hearth Table · Private Chef",
    mockBio: "Private dinners, weekly meal prep & boutique catering.",
    mockLinks: [
      "Book a 30-Min Tasting Call",
      "Seasonal Menus & Meal Prep",
      "Dietary Intake & Event FAQ",
    ],
    mockHighlightPill: "Tasting Calls · Menus",
    recommendedLinkTemplateIds: ["instagram", "website", "calendly", "email", "phone", "venmo"],
    blueprintBlocks: [
      {
        title: "Culinary Header, Table-Card QR & Rosepine / Tomorrow Theme",
        description: `Pair a signature plated-course cover banner and culinary focus with Rosepine or Tomorrow (from ${THEME_COUNT} built-in dark themes Free), plus a printable QR code for dinner-party menus, meal-prep container cards, tasting booklets, and boutique event tables.`,
        tier: "free",
      },
      {
        title: "Seasonal Sample Menus, Tasting Booking & Dietary Intake Links",
        description: `Lead with your top ${FREE_LINK_LIMIT} links on Free (up to ${FREE_MAX_LINKS} via friend invites) using Instagram, Website, Calendly / Booking, Email, Phone, and Venmo templates — pairing seasonal dish galleries with zero-commission outbound dietary & allergen intake forms and scheduled link windows for holiday dinner bookings.`,
        tier: "free",
      },
      {
        title: "Unlimited Weekly Meal-Prep vs Private Dinner & Catering Menus",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Weekly In-Home Meal Prep, Multi-Course Private Dinners, Boutique Cocktail & Micro-Event Catering, and Service-Radius, Kitchen-Setup & Retainer Policies.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Tasting & Event Consultation Booking Form",
        description:
          "Capture 30-minute menu-planning, tasting, or private-event consultation requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping severe food allergies, anaphylactic restrictions, medical dietary histories, and signed allergen waivers strictly on your dedicated external intake portal.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Event Referrals, Live Chat & Chef Domain",
        description:
          "Showcase native client star ratings & written testimonials next to your seasonal menus, cross-refer trusted wedding planners, florists, venues, and sommeliers via the client referral network, answer general guest-count, service-area, or date-availability questions in open live visitor chat (never collecting severe allergy or medical records in chat), track 30-day menu clicks, and launch your culinary domain (such as hearth-chef.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Tasting Windows, Payment Settings & Badges",
        description:
          "Open weekday-evening or Sunday menu-tasting consultation windows around dinner service with custom weekly availability, configure appointment payment settings, publish rich seasonal menu-preview posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your chef handle free and apply Rosepine or Tomorrow",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a hero plated-course or table-scape cover banner, and choose Rosepine or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Seasonal Menus, Meal-Prep Packages & External Allergen Form",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled link windows to organize seasonal sample menus, weekly meal-prep vs private dinner packages, zero-commission Venmo or invoice deposit links, and your dedicated external dietary & allergen intake form — then print your free table-card QR code.`,
      },
      {
        title: "Activate Pro tasting consults, star ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute tasting and event consultation requests with .ics export, feature native client star ratings & written testimonials, cross-refer local planners and venues, answer general booking questions in live chat, and launch on your branded culinary domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should personal chefs and caterers collect severe allergen disclosures and dietary intake forms alongside GetAt.Me?",
        answer:
          "Use GetAt.Me Pro's native 30-minute booking form (with owner .ics calendar export) and open live visitor chat strictly for initial tasting calls, event dates, guest counts, service radius, and general cuisine questions — never for collecting severe food allergies (such as anaphylactic restrictions), medical dietary histories, or signed allergen and catering liability waivers. Link directly to your dedicated external dietary intake form or catering CRM inside a collapsible Dietary & Event FAQ section with zero GetAt.Me commission.",
      },
      {
        question:
          "Can independent chefs separate weekly meal-prep subscriptions from private dinners and boutique catering?",
        answer: `Yes. Every Free GetAt.Me account includes all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link publish/unpublish windows for holiday tasting menus or seasonal supper clubs, and a printable table-card QR code — with unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) so weekly meal-prep tiers, private multi-course dinner packages, sample menus, and zero-commission Venmo or invoice retainer links stay cleanly separated.`,
      },
      {
        question:
          "Can private chefs open evening or weekend consultation hours around dinner prep and events?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, event-partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and weekend consultation schedules, appointment payment settings, rich seasonal menu posts, and Verified & Vetted badge applications — while outbound deposit, Venmo, or catering invoice links always carry zero GetAt.Me commission.`,
      },
    ],
    relatedComparisonSlugs: ["hopp", "bio-site", "linktree"],
    relatedUseCaseSlugs: ["event-and-wedding-pros", "local-businesses", "freelancers"],
    relatedTemplateSlugs: [
      "florist-event-design-booking-bio",
      "wedding-planner-booking-bio",
      "local-service-booking-hub",
      "dj-event-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "tutor-music-teacher-booking-bio",
    path: "/templates/tutor-music-teacher-booking-bio",
    source: "template_tutor_music_teacher_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Tutor & Music Teacher Booking Link-in-Bio Template",
    description:
      "Free dark-mode link-in-bio blueprint for private tutors and music teachers: trial lessons, semester packages, practice sheets & 30-min intros.",
    eyebrow: "Setup Blueprint · Private Instruction",
    h1: "Private Tutor & Music Teacher Booking Link-in-Bio Blueprint",
    lead: `Independent private tutors, SAT/ACT and test-prep instructors, language coaches, and private music teachers need more than a generic link list when parents or adult learners scan a recital program, school-board flyer, or lesson clip. Pair the Tokyo or Frappe dark theme with collapsible 1-on-1 vs semester lesson packages, studio and online Zoom info, practice-sheet links, zero-commission external student/parent policy and tuition links, printable recital QR codes, native 30-minute parent or adult-learner trial-lesson bookings, on-page client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Tutor & Music Bio Blueprint",
    shortSummary:
      "Pair trial-lesson booking, 1-on-1 vs semester packages, studio & online info, practice sheets, ratings & live chat on one URL.",
    bestFor: "Private tutors, test-prep instructors, language coaches & music teachers",
    primaryTheme: "tokyo",
    alternateTheme: "frappe",
    mockHandle: "@cadence_tutor",
    mockHeadline: "Piano & SAT/ACT Private Tutor",
    mockBio: "Studio & Zoom lessons · Trial slots · Practice sheets",
    mockLinks: [
      "Book 30-Min Trial Lesson",
      "1-on-1 & Semester Packages",
      "Practice Sheets & Studio Policy",
    ],
    mockHighlightPill: "Pro · Trial Slots & Reviews",
    recommendedLinkTemplateIds: ["youtube", "website", "location", "email", "calendly", "venmo"],
    blueprintBlocks: [
      {
        title: "Tokyo or Frappe Studio Header + Printable Recital QR Card",
        description: `Upload a clean studio-piano, whiteboard, or teaching portrait cover photo and apply Tokyo or Frappe (all ${THEME_COUNT} dark themes included Free) with a printable QR code for recital programs, music binders, and community flyers.`,
        tier: "free",
      },
      {
        title: "Lesson Clips, Studio/Zoom Logistics & Scheduled Term Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for YouTube teaching demos, Google Maps studio directions, Zoom/online setup notes, practice-sheet folders, and scheduled publish/unpublish links for fall, spring, or summer enrollment openings.`,
        tier: "free",
      },
      {
        title: "Unlimited 1-on-1 vs Semester Packages & External Policy Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for 1-on-1 Drop-In Lessons, Semester & Monthly Tuition Packages, Practice-Sheet & Study-Guide Resources, and zero-commission external Student/Parent Studio Policies, Attendance Rules, Consent Waivers & Tuition Billing.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Parent & Adult-Learner Trial-Lesson Form",
        description:
          "Capture 30-minute placement intros or trial-lesson requests from parents, legal guardians, or adult learners (18+) directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — never having minor students submit forms and keeping academic transcripts, IEP/504 plans, and signed parental consent strictly on your dedicated external LMS or student portal.",
        tier: "pro",
      },
      {
        title: "Parent Star Ratings, Colleague Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from parents and adult learners (never posting minor students' full names, ages, schools, or photos), cross-refer trusted accompanists, subject tutors, and coaches via the client referral network, answer parent/adult scheduling or curriculum questions in open live visitor chat, track 30-day clicks, and launch your studio domain (such as cadence-tutor.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "After-School & Saturday Trial Hours, Payment Settings & Badges",
        description:
          "Open after-school weekday evening or Saturday trial-lesson windows with custom weekly availability, configure appointment payment settings, publish rich recital or study-tip posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your instructor handle free and apply Tokyo or Frappe",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload a welcoming studio or teaching cover banner, and choose Tokyo or Frappe from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add 1-on-1 vs Semester Packages, Practice Sheets & External Portals",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled enrollment windows to organize studio vs Zoom lesson info, practice-sheet resources, zero-commission Venmo or tuition invoicing links, and your dedicated external student/parent policy and consent portal — then print your free recital QR card.`,
      },
      {
        title: "Activate Pro trial bookings, parent ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute parent or adult-learner trial-lesson requests with .ics export, feature native client star ratings & written testimonials, cross-refer local accompanists and tutors, answer parent inquiries in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should private tutors and music teachers keep minor student records, parent policies, and tuition payments separate from GetAt.Me?",
        answer:
          "Because GetAt.Me is not directed to children under 13, instruct families that only parents, legal guardians, or adult learners (18+) — never minor students — should submit GetAt.Me Pro's 30-minute trial-lesson booking form, leave public client star ratings/testimonials, or use open live visitor chat. Never collect or display minor students' identifying details (full names, ages/DOBs, schools, or photos/videos), academic transcripts, IEP/504 learning plans, or verifiable parental consent waivers in chat or booking notes; link directly to your dedicated external student portal, studio policy page, and tuition billing URL with zero GetAt.Me commission.",
      },
      {
        question:
          "Can independent tutors and music teachers separate 1-on-1 drop-in trials from semester packages and practice-sheet folders?",
        answer: `Yes. Every Free GetAt.Me account includes all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link publish/unpublish windows for fall, spring, or summer studio enrollment, and a printable recital QR code — with unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) so 1-on-1 trial sessions, recurring weekly or semester lesson packages, studio vs online Zoom instructions, practice-sheet links, and zero-commission Venmo or tuition portals stay cleanly organized.`,
      },
      {
        question:
          "Can tutors and music teachers offer after-school evening or Saturday trial-lesson slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, colleague referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly after-school evening and Saturday trial-lesson schedules, appointment payment settings, rich studio posts, and Verified & Vetted badge applications — while outbound recurring lesson calendars and tuition links always carry zero GetAt.Me commission.`,
      },
    ],
    relatedComparisonSlugs: ["direct-me", "pensight", "linktree"],
    relatedUseCaseSlugs: [
      "educators-and-tutors",
      "coaches",
      "musicians-and-artists",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "coach-discovery-call-bio",
      "consultant-booking-page",
      "musician-artist-epk",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "pet-groomer-trainer-booking-bio",
    path: "/templates/pet-groomer-trainer-booking-bio",
    source: "template_pet_groomer_trainer_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Pet Groomer & Dog Trainer Booking Bio Template",
    description:
      "Free dark-mode link-in-bio blueprint for pet groomers & dog trainers: breed intake links, mobile van vs salon bookings, obedience & reviews.",
    eyebrow: "Setup Blueprint · Pet Care & Training",
    h1: "Pet Groomer & Dog Trainer Booking Link-in-Bio Blueprint",
    lead: `Independent pet groomers, mobile grooming vans, certified dog trainers, and local pet-care professionals need a specialized hub that goes far beyond a generic local-shop link list. Pair the Macchiato or Mocha dark theme with collapsible mobile-van vs salon service menus, zero-commission external breed and coat-size intake links, vaccination and vet-record policy URLs, puppy-obedience package inquiry links, printable van-door or kennel QR cards, native 30-minute intro bookings, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Pet Care & Training Blueprint",
    shortSummary:
      "Pair mobile van vs salon booking, breed & vaccine intake links, obedience packages, 30-min intros, ratings & live chat on one URL.",
    bestFor: "Independent pet groomers, mobile grooming vans, dog trainers & pet pros",
    primaryTheme: "macchiato",
    alternateTheme: "mocha",
    mockHandle: "@coat_and_paw",
    mockHeadline: "Mobile Groomer & Dog Trainer",
    mockBio: "Mobile van & studio · Breed intake · Obedience packages",
    mockLinks: [
      "Book 30-Min Groom/Train Intro",
      "Breed, Coat & Vaccine Intake",
      "Mobile Van vs Salon & Packages",
    ],
    mockHighlightPill: "Pro · Intro Slots & Reviews",
    recommendedLinkTemplateIds: ["instagram", "location", "phone", "website", "calendly", "venmo"],
    blueprintBlocks: [
      {
        title: "Macchiato or Mocha Pet-Care Header + Van & Kennel QR Card",
        description: `Upload a clean before-and-after grooming or training session banner and apply Macchiato or Mocha (all ${THEME_COUNT} dark themes included Free) with a printable QR code for mobile grooming vans, collar tags, reception counters, and vet-clinic bulletin boards.`,
        tier: "free",
      },
      {
        title: "Mobile Van Service Zones, Salon Directions & Seasonal Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for Instagram grooming reels, Google Maps salon directions, tap-to-call phone numbers, mobile-van service-radius maps, and scheduled publish/unpublish links for holiday grooming slots or puppy-class cohorts.`,
        tier: "free",
      },
      {
        title: "Unlimited Breed Intake, Vaccine Policy & Obedience Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Mobile Van vs Salon Grooming Menus, Obedience & Puppy-Socialization Packages, External Breed/Coat-Size Intake Forms, Vaccination & Vet-Record Policies, and zero-commission Venmo or grooming-software payment links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Meet-and-Greet & Training Intro Form",
        description:
          "Capture 30-minute grooming consultations, puppy-training discovery calls, or new-client meet-and-greet requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while linking full multi-hour breed grooming appointments and recurring training series to your dedicated external scheduler with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Pet-Parent Ratings, Local Vet/Pro Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from pet parents, cross-refer trusted local veterinarians, pet photographers, walkers, and boarders via the client referral network, answer general breed-availability or service-zone questions in open live visitor chat (keeping vet records, vaccination certificates, bite-history waivers, home-access/gate/alarm codes, and emergency-vet phone numbers strictly in your external intake portal), track 30-day clicks, and launch your domain (such as coat-and-paw.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Weekend & Evening Intro Hours, Payment Settings & Badges",
        description:
          "Open early-morning, evening, or Saturday pet-parent intro windows with custom weekly availability, configure appointment payment settings, publish rich seasonal coat-care or training-tip posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your pet-care handle free and apply Macchiato or Mocha",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your grooming studio or mobile van cover banner, and choose Macchiato or Mocha from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Mobile vs Salon Menus, Breed/Vaccine Intake & Obedience Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled holiday or class-cohort links to organize mobile-van vs salon menus, obedience packages, zero-commission Venmo or payment URLs, and your external breed/coat-size intake and vaccination-policy portal — then print your free van or desk QR card.`,
      },
      {
        title: "Activate Pro intro bookings, pet-parent ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute groom/train intro requests with .ics export, feature native client star ratings & written testimonials, cross-refer trusted local vets and pet photographers, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Where should pet groomers and dog trainers collect vaccination records, vet info, bite waivers, and home-access codes?",
        answer:
          "Keep rabies and bordetella vaccination certificates, veterinary medical records, behavioral or bite-history intakes, signed grooming/boarding liability waivers, home-access/gate/alarm codes, and emergency-vet phone numbers strictly inside your dedicated external grooming software or client intake portal — never in GetAt.Me open live visitor chat or native booking notes. GetAt.Me is not veterinary or medical-record software, and outbound links to your intake forms and policy pages carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "How does this blueprint differ from a generic local-service bio page for mobile vans, salons, and trainers?",
        answer: `Unlike a generic local storefront list, this blueprint structures collapsible sections specifically for breed and coat-size intake links, vaccination and matted-coat policies, mobile grooming van service zones vs salon directions, and obedience or puppy-training packages — paired with scheduled publish/unpublish windows for holiday grooming rush or class start dates, all ${THEME_COUNT} dark themes, and unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question:
          "How do GetAt.Me Pro 30-minute slots work alongside multi-hour grooming sessions and external payments?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes native 30-minute Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export — ideal for new-client phone consults, coat assessments, or trainer discovery calls — while longer breed grooming blocks, mobile route schedulers, and Venmo, PayPal, or third-party deposit links stay outbound with zero GetAt.Me commission. ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly evening and weekend schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["allmylinks", "taplink", "linktree"],
    relatedUseCaseSlugs: [
      "pet-and-animal-pros",
      "local-businesses",
      "beauty-and-grooming-pros",
      "coaches",
    ],
    relatedTemplateSlugs: [
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "coach-discovery-call-bio",
      "hair-stylist-salon-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "auto-detailer-mobile-wash-booking-bio",
    path: "/templates/auto-detailer-mobile-wash-booking-bio",
    source: "template_auto_detailer_mobile_wash_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Auto Detailer & Mobile Wash Booking Bio",
    description:
      "Free dark-mode link-in-bio blueprint for auto detailers & mobile wash rigs: vehicle intake, water/power rules, ceramic consults & reviews.",
    eyebrow: "Setup Blueprint · Auto & Mobile Wash",
    h1: "Auto Detailer & Mobile Wash Booking Link-in-Bio Blueprint",
    lead: `Independent auto detailers, mobile wash rigs, paint-correction and ceramic-coating specialists, and mobile tint or wrap pros need a dedicated booking hub built around real job-intake logistics — not a generic local storefront link list. Pair the Monokai or Tokyo dark theme with collapsible vehicle-size and condition intake links, mobile water/power and service-area policy URLs, paint-correction and ceramic-coating consultation booking links, recurring maintenance-wash package inquiries, printable rig-door or shop QR decals, native 30-minute consult bookings, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Auto Detail & Wash Blueprint",
    shortSummary:
      "Pair vehicle-size intake, mobile water/power rules, ceramic consults, maintenance washes, 30-min slots & ratings on one URL.",
    bestFor: "Independent auto detailers, mobile wash rigs, ceramic, tint & wrap pros",
    primaryTheme: "monokai",
    alternateTheme: "tokyo",
    mockHandle: "@apex_detail",
    mockHeadline: "Mobile Detailing & Ceramic",
    mockBio: "Mobile wash, paint correction & ceramic · Water/power reqs",
    mockLinks: [
      "Book 30-Min Ceramic Consult",
      "Vehicle Size & Condition Intake",
      "Mobile Water, Power & Area Info",
    ],
    mockHighlightPill: "Pro · Detail Slots & Reviews",
    recommendedLinkTemplateIds: ["instagram", "youtube", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "Monokai or Tokyo Gloss Header + Rig & Shop QR Decal",
        description: `Upload a crisp paint-correction or foam-cannon banner and apply Monokai or Tokyo (all ${THEME_COUNT} dark themes included Free) with a printable QR code ready for mobile wash vans, trailer doors, service hang-tags, and car-meet cards.`,
        tier: "free",
      },
      {
        title: "Mobile Water/Power Rules, Service Area & Seasonal Drops",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for Instagram paint-correction reels, YouTube coating walkarounds, Google Maps shop bay directions, tap-to-call phone numbers, mobile water/power and HOA driveway policies, and scheduled publish/unpublish links for spring salt-removal or winter-sealant openings.`,
        tier: "free",
      },
      {
        title: "Unlimited Vehicle-Size Intake, Ceramic & Maintenance Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Vehicle-Size & Condition Intake Forms (sedan, SUV, truck, exotic), Paint-Correction & Ceramic-Coating Packages, Tint/Wrap Quote Guides, Maintenance-Wash Club Inquiries, and zero-commission Venmo or detailing-software payment links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Ceramic, Paint-Correction & Fleet Consult Form",
        description:
          "Capture 30-minute ceramic-coating consultations, paint-correction inspection calls, or recurring fleet-wash discovery requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while linking full multi-hour mobile washes, multi-day coating bay jobs, and route dispatch to your dedicated external detailing scheduler with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Owner Star Ratings, Local Shop Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from vehicle owners, cross-refer trusted local tint shops, PPF installers, wheel-repair techs, and automotive photographers via the client referral network, answer general service-zone or water/power questions in open live visitor chat (keeping VINs, license-plate numbers, insurance claim details, signed pre-existing damage/liability waivers, driveway gate/garage/lockbox access codes, and payment card numbers strictly inside your external detailing software or client intake portal), track 30-day clicks, and launch your domain (such as apex-detail.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Weekend Consult Hours, Payment Settings & Badges",
        description:
          "Open early-morning, evening, or Saturday vehicle-owner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal coating-care or wash-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your detailing handle free and apply Monokai or Tokyo",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your mobile rig or shop bay cover banner, and choose Monokai or Tokyo from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Vehicle Intake, Water/Power Policies & Package Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize vehicle-size and condition intake forms, mobile water/power and service-area rules, ceramic/paint-correction and maintenance-wash inquiries, and zero-commission Venmo or invoice URLs — then print your free rig-door or hang-tag QR code.`,
      },
      {
        title: "Activate Pro consult bookings, owner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute ceramic and paint-correction consult requests with .ics export, display native client star ratings & written testimonials, cross-refer trusted local tint/wrap and auto-photo pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Where should auto detailers and mobile wash rigs collect VINs, license plates, damage waivers, and gate codes?",
        answer:
          "Keep VINs, license-plate numbers, insurance claim numbers or policies, signed pre-existing vehicle damage/liability waivers, driveway gate/garage/lockbox access codes, and payment card numbers strictly inside your dedicated external detailing software or signed client intake portal — never in GetAt.Me open live visitor chat or native booking notes. Outbound links to your external vehicle-intake and policy portals carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "How is this auto-detailer blueprint distinct from a generic local-service bio page?",
        answer: `Instead of a generic shop directory, this blueprint structures collapsible sections specifically for vehicle-size and paint/interior condition intake links, mobile water/power access and service-area policy pages, paint-correction and ceramic-coating consultation guides, and recurring maintenance-wash package inquiries — paired with scheduled seasonal promo links, all ${THEME_COUNT} dark themes, and unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question:
          "How do GetAt.Me Pro 30-minute slots fit multi-hour washes, multi-day ceramic jobs, and external payments?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) provides native 30-minute Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export — ideal for paint-correction walkarounds, ceramic-coating quotes, or maintenance-plan discovery calls — while multi-hour mobile detailing blocks, multi-day coating bay schedules, mobile route dispatch, and Venmo, PayPal, or third-party deposit links stay outbound with zero GetAt.Me commission. ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and weekend schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["popl", "flowcode", "liinks", "taplink", "linktree"],
    relatedUseCaseSlugs: [
      "auto-and-mobile-pros",
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
      "freelancers",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "local-service-booking-hub",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "photographer-booking-portfolio",
      "freelancer-portfolio-hub",
      "pet-groomer-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "handyman-pressure-washing-booking-bio",
    path: "/templates/handyman-pressure-washing-booking-bio",
    source: "template_handyman_pressure_washing_booking",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Handyman & Pressure Washing Booking Bio",
    description:
      "Free dark-mode link-in-bio blueprint for handymen & pressure washers: photo estimates, wash vs repair menus, spigot/radius notes & 30-min slots.",
    eyebrow: "Setup Blueprint · Trades & Wash Pros",
    h1: "Handyman & Pressure Washing Booking Link-in-Bio Blueprint",
    lead: `Independent handymen, pressure-washing and soft-wash pros, gutter and window cleaners, and mobile home-maintenance trades need a dedicated booking hub tailored to real job-scoping workflows — not a generic storefront link list or vehicle-detailing page. Pair the Tomorrow or One dark theme with outbound job-scope and photo-estimate intake links, collapsible exterior wash (siding, deck, driveway, gutter, window) vs interior repair menus, service-radius and exterior water-spigot access notes, seasonal repeat-maintenance inquiry links, truck/trailer/yard-sign QR code sharing, native 30-minute estimate calls, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Handyman & Wash Blueprint",
    shortSummary:
      "Pair photo-estimate intake, wash vs repair menus, radius & spigot access notes, yard-sign QR codes, 30-min consults & ratings on one URL.",
    bestFor: "Independent handymen, pressure-washing, soft-wash, gutter & window pros",
    primaryTheme: "tomorrow",
    alternateTheme: "one",
    mockHandle: "@ridge_trades",
    mockHeadline: "Handyman & Pressure Washing",
    mockBio: "Soft-wash, decks, gutters & repairs · Free photo quotes",
    mockLinks: [
      "Book 30-Min Estimate Call",
      "Send Job Scope & Photos",
      "Wash vs Repair Menus & Area",
    ],
    mockHighlightPill: "Pro · Quote Slots & Reviews",
    recommendedLinkTemplateIds: ["instagram", "facebook", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "Tomorrow or One Trades Header + Truck & Yard-Sign QR Code",
        description: `Upload a crisp driveway-wash or finished-carpentry cover banner and apply Tomorrow or One (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for service trucks, wash trailers, door hangers, and neighborhood yard signs.`,
        tier: "free",
      },
      {
        title: "Service-Radius, Exterior Water-Spigot Access & Seasonal Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for Instagram before-and-after reels, Facebook neighborhood updates, Google Maps service-area pins, tap-to-call phone numbers, exterior water-spigot and driveway-parking prep notes, and scheduled publish/unpublish links for spring house-wash or fall gutter-clearing bookings.`,
        tier: "free",
      },
      {
        title: "Unlimited Photo-Estimate, Wash/Repair Menus & Invoicing Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Exterior Wash, Soft-Wash, Deck, Driveway, Gutter & Window Menus vs Interior Handyman Repair & Punch-List Menus, Outbound Job-Scope & Photo-Estimate Intake Forms (hosted on your external estimating tool), Seasonal Repeat-Maintenance Inquiries, and zero-commission Venmo or external invoicing links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Estimate & Seasonal Maintenance Consult Form",
        description:
          "Capture 30-minute phone estimates, walkthrough scoping calls, or seasonal repeat-maintenance consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping multi-hour wash jobs, crew dispatch, written contracts, and external invoicing or payment links outbound with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Homeowner Ratings, Local Trade Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners, cross-refer trusted local electricians, plumbers, painters, and stagers via the client referral network, answer general service-radius or exterior spigot-access questions in open live visitor chat (keeping home alarm/keypad/garage/lockbox access codes, homeowner insurance claim numbers, signed property-damage/liability waivers, and payment card numbers strictly inside your external estimating or field-service portal), track 30-day clicks, and launch your domain (such as ridge-trades.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Saturday Estimate Hours, Payments & Badges",
        description:
          "Open early-morning, evening, or Saturday homeowner estimate windows with custom weekly availability, configure appointment payment settings, publish rich seasonal deck-care or gutter-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your trades handle free and apply Tomorrow or One",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your finished-project or wash-rig cover banner, and choose Tomorrow or One from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Photo-Estimate, Wash vs Repair Menus & Spigot/Radius Notes",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize outbound job-scope and photo-estimate intake links, exterior wash vs interior repair menus, service-radius and exterior water-spigot access notes, repeat-maintenance inquiry URLs, and zero-commission Venmo or external invoice links — then download your free truck or yard-sign QR code.`,
      },
      {
        title: "Activate Pro estimate calls, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute estimate and seasonal-maintenance consult requests with .ics export, display native client star ratings & written testimonials, cross-refer trusted local trade partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Does GetAt.Me host photo-estimate uploads, invoicing, or home-access codes for handymen and pressure washers?",
        answer:
          "No. Job-scope and photo-estimate upload forms, written contracts, external invoicing and payment collection, home alarm/keypad/garage/lockbox access codes, homeowner insurance claim numbers, and signed property-damage/liability waivers belong strictly inside your dedicated external estimating, field-service, or invoicing software — never in GetAt.Me open live visitor chat or native booking notes. Every outbound link to your external intake and invoicing tools carries zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
      {
        question:
          "How is this handyman & pressure-washing blueprint distinct from generic local-service or auto-detailing pages?",
        answer: `Rather than a storefront counter list or vehicle-detailing intake, this blueprint structures collapsible sections specifically for exterior wash, soft-wash, deck, driveway, gutter, and window menus vs interior handyman repair lists, outbound job-scope and photo-estimate intake links, service-radius and exterior water-spigot access notes, and seasonal repeat-maintenance inquiry links — paired with scheduled seasonal promo windows, all ${THEME_COUNT} dark themes, and unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question:
          "How do GetAt.Me Pro 30-minute slots pair with multi-hour wash jobs, crew dispatch, and external invoicing?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes native 30-minute Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export — ideal for phone quotes, quick walkthrough scoping, and seasonal maintenance check-ins — while multi-hour wash jobs, crew calendars, external invoicing, and Venmo, PayPal, or third-party deposit links stay outbound with zero GetAt.Me commission. ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "taplink",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
    ],
    relatedTemplateSlugs: [
      "local-service-booking-hub",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "interior-designer-staging-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "real-estate-agent-bio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "lawn-care-landscaping-quote-bio",
    path: "/templates/lawn-care-landscaping-quote-bio",
    source: "template_lawn_care_landscaping_quote",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Lawn Care & Landscaping Quote Bio Page",
    description:
      "Free dark-mode link-in-bio blueprint for lawn care & landscaping pros: mowing menus, yard-photo quotes, gate-access notes & 30-min consults.",
    eyebrow: "Setup Blueprint · Lawn & Landscaping",
    h1: "Lawn Care & Landscaping Quote Link-in-Bio Blueprint",
    lead: `Independent lawn-care operators, mowing crews, mulching teams, and residential landscaping pros need a dedicated quote-intake hub built around outdoor property logistics — distinct from general handyman repairs or generic storefront directories. Pair the Frappe or Macchiato dark theme with collapsible weekly/bi-weekly mowing and seasonal cleanup menus, outbound yard-photo and property-size quote intake links, service-radius and backyard gate-access notes, yard-sign/door-hanger/truck-decal downloadable QR codes, scheduled seasonal aeration and leaf-removal inquiry links, native 30-minute yard consults, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Lawn & Landscape Blueprint",
    shortSummary:
      "Pair mowing & mulching menus, yard-photo quote intake, gate-access & radius notes, truck/yard-sign QR codes, 30-min consults & ratings.",
    bestFor:
      "Independent lawn-care operators, mowing crews, mulching & residential landscaping pros",
    primaryTheme: "frappe",
    alternateTheme: "macchiato",
    mockHandle: "@turf_craft",
    mockHeadline: "Lawn Care & Landscaping",
    mockBio: "Weekly mowing, mulching & seasonal cleanups · Free quotes",
    mockLinks: [
      "Book 30-Min Yard Consult",
      "Send Yard Photos & Lot Size",
      "Mowing, Mulch & Gate Info",
    ],
    mockHighlightPill: "Pro · Yard Consults & Reviews",
    recommendedLinkTemplateIds: ["instagram", "facebook", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "Frappe or Macchiato Turf Header + Yard-Sign & Truck QR Code",
        description: `Upload a crisp striped-lawn or mulched-bed cover banner and apply Frappe or Macchiato (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for yard signs, neighborhood door hangers, and mowing-truck or trailer decals.`,
        tier: "free",
      },
      {
        title: "Service-Radius, Backyard Gate-Access & Seasonal Aeration Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for Instagram striping reels, Facebook neighborhood updates, Google Maps route coverage pins, tap-to-call phone numbers, backyard gate-access notes (gate width for mower decks, unlocked-gate days, pets indoors, sprinkler flagging), and scheduled publish/unpublish links for spring mulching, fall core aeration, overseeding, or leaf-removal inquiry lists.`,
        tier: "free",
      },
      {
        title: "Unlimited Mowing Menus, Yard-Photo Quote & Invoicing Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Weekly & Bi-Weekly Mowing/Edging Packages, Mulching & Bed-Cleanup Menus, Outbound Yard-Photo & Property-Size Quote Intake Forms (hosted on your external estimating or lawn-CRM tool), Seasonal Aeration/Leaf-Removal Inquiries, and zero-commission Venmo or external recurring-invoicing links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Yard-Walkthrough & Landscape Quote Consult Form",
        description:
          "Capture 30-minute phone quotes, yard-walkthrough scoping calls, or seasonal cleanup consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping recurring mowing route dispatch, multi-hour landscaping installs, written contracts, and external invoicing or payment links outbound with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Homeowner Ratings, Local Crew Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from neighborhood homeowners, cross-refer trusted local arborists, irrigation techs, pressure washers, and real estate agents via the client referral network, answer general route-day, service-radius, or backyard gate-width questions in open live visitor chat (keeping backyard gate/keypad/garage/HOA access codes, homeowner insurance/property waivers, written landscape contracts, and payment card numbers strictly inside your external estimating, lawn-CRM, or invoicing portal), track 30-day clicks, and launch your domain (such as turf-craft.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Saturday Walkthrough Hours, Payments & Badges",
        description:
          "Open early-morning, evening, or Saturday homeowner walkthrough windows with custom weekly availability, configure appointment payment settings, publish rich seasonal turf-care or leaf-cleanup posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your lawn-care handle free and apply Frappe or Macchiato",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your fresh-cut lawn or landscape-bed banner, and choose Frappe or Macchiato from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Mowing Menus, Yard-Photo Quote Links & Gate-Access Notes",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize weekly/bi-weekly mowing and mulching menus, outbound yard-photo and property-size quote intake links, service-radius and backyard gate-access notes, seasonal aeration/leaf-removal inquiry URLs, and zero-commission Venmo or external invoicing links — then download your free yard-sign, door-hanger, or truck-decal QR code.`,
      },
      {
        title: "Activate Pro yard consults, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute yard-walkthrough and quote-consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local outdoor-service partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Does GetAt.Me host yard-photo uploads, recurring lawn invoicing, or backyard gate codes?",
        answer:
          "No. Yard-photo and property-size quote uploads, written landscaping contracts, recurring route dispatch, external invoicing and card payments, backyard gate/keypad/garage/HOA access codes, and signed property-damage waivers belong strictly inside your dedicated external estimating, lawn-CRM, or invoicing software — never inside GetAt.Me open live visitor chat or native booking notes. Every outbound link to your external quote and payment portals carries zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
      {
        question:
          "How is this lawn-care & landscaping blueprint distinct from handyman or generic local-service hubs?",
        answer: `Rather than interior repair checklists or storefront hours, this blueprint structures collapsible sections specifically for weekly/bi-weekly mowing and mulching menus, outbound yard-photo and property-size quote intake links, service-radius and backyard gate-access notes (gate width, unlocked-gate days, pet reminders), and scheduled seasonal aeration, overseeding, and leaf-removal inquiry links — paired with downloadable yard-sign, door-hanger, and truck-decal QR codes, all ${THEME_COUNT} dark themes, and unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question:
          "How do GetAt.Me Pro 30-minute consult slots pair with recurring mowing routes and external billing?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes native 30-minute Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export — ideal for phone quotes, quick yard walkthroughs, and seasonal cleanup scoping — while weekly mowing routes, crew calendars, external recurring invoicing, and Venmo, PayPal, or third-party payment links stay outbound with zero GetAt.Me commission. ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["uniqode", "bitly", "flowcode", "taplink", "linktree"],
    relatedUseCaseSlugs: [
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "handyman-pressure-washing-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
      "interior-designer-staging-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "house-cleaning-maid-service-quote-bio",
    path: "/templates/house-cleaning-maid-service-quote-bio",
    source: "template_house_cleaning_maid_service_quote",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "House Cleaning & Maid Service Quote Bio",
    description:
      "Free dark-mode link-in-bio blueprint for house cleaners & maid services: recurring vs deep-clean checklists, walkthrough quotes & 30-min slots.",
    eyebrow: "Setup Blueprint · Cleaning & Organizing",
    h1: "House Cleaning & Maid Service Quote Link-in-Bio Blueprint",
    lead: `Independent house cleaners, residential maid services, move-in/move-out deep-cleaning crews, and home organizers need a dedicated quote-intake hub shaped around interior-home care — distinct from lawn mowing, exterior handyman repairs, or generic storefront directories. Pair the Macchiato or Frappe dark theme with collapsible recurring weekly/bi-weekly maintenance vs deep-clean and move-out checklist links, outbound bedroom/bath count and walkthrough quote intake links, pet-friendly, entry-preference, and eco-supply notes, door-hanger/fridge-magnet/invoice downloadable QR codes, native 30-minute walkthrough calls, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Cleaning & Maid Blueprint",
    shortSummary:
      "Pair recurring vs deep-clean/move-out checklists, bed/bath quote intake, pet & eco-supply notes, door-hanger QR codes & 30-min walkthroughs.",
    bestFor:
      "Independent house cleaners, residential maid services, move-out crews & home organizers",
    primaryTheme: "macchiato",
    alternateTheme: "frappe",
    mockHandle: "@fresh_sweep",
    mockHeadline: "House Cleaning & Organizing",
    mockBio: "Weekly maid care, deep cleans & move-outs · Free quotes",
    mockLinks: [
      "Book 30-Min Walkthrough Call",
      "Bed/Bath & Move-Out Quote Form",
      "Weekly vs Deep-Clean Checklist",
    ],
    mockHighlightPill: "Pro · Quote Slots & Reviews",
    recommendedLinkTemplateIds: ["instagram", "facebook", "location", "phone", "website", "venmo"],
    blueprintBlocks: [
      {
        title: "Macchiato or Frappe Home Header + Magnet & Invoice QR Code",
        description: `Upload a crisp sunlit-kitchen or organized-pantry cover banner and apply Macchiato or Frappe (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for neighborhood door hangers, client fridge magnets, leave-behind cards, and printed or PDF invoices.`,
        tier: "free",
      },
      {
        title: "Pet, Entry-Preference, Eco-Supply Notes & Seasonal Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for Instagram before-and-after pantry or kitchen resets, Facebook neighborhood pages, Google Maps service-area pins, tap-to-call phone numbers, general pet-friendly, entry-preference, and eco-supply notes (fragrance-free or green products, pet comfort guidance, home-prep tips), and scheduled publish/unpublish links for spring deep-clean, holiday-prep, or move-out slots.`,
        tier: "free",
      },
      {
        title: "Unlimited Checklists, Bed/Bath Quote & External Invoice Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Weekly & Bi-Weekly Maintenance Checklists, Deep-Clean & Move-In/Move-Out Checklists, Home-Organizing Room Packages, Outbound Bedroom/Bath Count & Walkthrough Quote Intake Forms (hosted on your external cleaning-CRM or estimating portal), and zero-commission Venmo or external invoicing links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Walkthrough & Cleaning Quote Consult Form",
        description:
          "Capture 30-minute phone quotes, home-organizing scoping calls, or move-out walkthrough consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping multi-hour crew dispatch, recurring visit calendars, written service agreements, and external invoicing or payment links outbound with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Homeowner Ratings, Local Pro Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners, cross-refer trusted local movers, stagers, handymen, and lawn-care pros via the client referral network, answer general checklist, service-area, pet-friendly, or eco-supply questions in open live visitor chat (keeping house key/smart-lock/alarm/keypad/garage entry codes, private home addresses, service waivers, and payment card numbers strictly inside your external cleaning-CRM, estimating, or invoicing portal), track 30-day clicks, and launch your domain (such as fresh-sweep.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Saturday Walkthrough Hours, Payments & Badges",
        description:
          "Open early-morning, evening, or Saturday homeowner walkthrough windows with custom weekly availability, configure appointment payment settings, publish rich seasonal deep-clean or closet-reset posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your cleaning handle free and apply Macchiato or Frappe",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your fresh-home or pantry-reset banner, and choose Macchiato or Frappe from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Maintenance vs Deep-Clean Checklists, Quote Links & Notes",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize weekly/bi-weekly maintenance vs deep-clean and move-out checklists, outbound bedroom/bath walkthrough quote forms, pet/entry-preference/eco-supply notes, and zero-commission Venmo or external invoicing links — then download your free door-hanger, fridge-magnet, or invoice QR code.`,
      },
      {
        title: "Activate Pro walkthrough slots, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute walkthrough and cleaning-quote requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local home-service partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Does GetAt.Me host house key codes, alarm PINs, client addresses, or recurring cleaning invoices?",
        answer:
          "No. House key/smart-lock/alarm/keypad/garage entry codes, private home addresses and access instructions, bedroom/bath quote photo uploads, written service agreements or breakage waivers, recurring crew dispatch, and external invoicing or card payments belong strictly inside your dedicated external cleaning-CRM, estimating, or invoicing software — never inside GetAt.Me open live visitor chat or native booking notes. Every outbound link to your external quote and payment portals carries zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
      {
        question:
          "How is this house-cleaning & maid-service blueprint distinct from handyman, lawn-care, or generic local-service hubs?",
        answer: `Rather than exterior yard-mowing notes, pressure-washing spigot policies, or storefront counter links, this blueprint structures collapsible sections specifically for weekly/bi-weekly maintenance vs deep-clean and move-in/move-out checklists, outbound bedroom/bath count and walkthrough quote intake links, pet-friendly, entry-preference, and eco-supply notes, and home-organizing packages — paired with downloadable door-hanger, fridge-magnet, and invoice QR codes, all ${THEME_COUNT} dark themes, and unlimited links starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question:
          "How do GetAt.Me Pro 30-minute slots pair with multi-hour cleanings, recurring schedules, and external billing?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes native 30-minute Monday–Friday 9:00 AM–5:00 PM booking slots with owner .ics export — ideal for phone quotes, quick home walkthroughs, and move-out or organizing scoping calls — while multi-hour cleaning blocks, recurring weekly/bi-weekly crew calendars, external invoicing, and Venmo, PayPal, or third-party payment links stay outbound with zero GetAt.Me commission. ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly evening and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: [
      "blinq",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "taplink",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "moving-hauling-and-delivery-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "handyman-pressure-washing-booking-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "local-service-booking-hub",
      "lawn-care-landscaping-quote-bio",
      "interior-designer-staging-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "hvac-plumbing-electrical-service-bio",
    path: "/templates/hvac-plumbing-electrical-service-bio",
    source: "template_hvac_plumbing_electrical_service",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "HVAC, Plumbing & Electrical Service Bio",
    description:
      "Free dark-mode bio blueprint for HVAC, plumbing & electrical pros: seasonal tune-ups, diagnostics, license links, van QR & 30-min slots.",
    eyebrow: "Setup Blueprint · Licensed Home Trades",
    h1: "HVAC, Plumbing & Electrical Service Link-in-Bio Blueprint",
    lead: `Independent HVAC technicians, licensed plumbers, and residential electricians need a structured service-intake hub tailored to seasonal tune-ups, non-emergency diagnostic visits, and clear safety routing — distinct from general handyman repairs, lawn mowing, house cleaning, or generic storefront directories. Pair the Tokyo or Tomorrow dark theme with collapsible seasonal tune-up vs non-emergency service-request sections, an explicit life-safety disclaimer routing active gas leaks, carbon-monoxide alarms, electrical arcing, or active flooding immediately to 911 or the local utility emergency line, outbound service-area and state license/insurance verification links, service-van decal/fridge-magnet/invoice downloadable QR codes, native 30-minute diagnostic calls, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "HVAC, Plumb & Elec Blueprint",
    shortSummary:
      "Pair seasonal tune-up & diagnostic booking, outbound license/insurance links, non-emergency intake, van/magnet QR codes & client star ratings.",
    bestFor: "Independent HVAC technicians, licensed plumbers & residential electricians",
    primaryTheme: "tokyo",
    alternateTheme: "tomorrow",
    mockHandle: "@volt_air_pro",
    mockHeadline: "HVAC, Plumbing & Electrical",
    mockBio: "Tune-ups, diagnostics & repairs · Non-emergency bookings",
    mockLinks: [
      "Book 30-Min Diagnostic Call",
      "Non-Emergency Service Request",
      "License, Area & Safety Info",
    ],
    mockHighlightPill: "Pro · Service Slots & Reviews",
    recommendedLinkTemplateIds: ["phone", "location", "website", "email", "facebook", "venmo"],
    blueprintBlocks: [
      {
        title: "Tokyo or Tomorrow Trades Header + Van, Magnet & Invoice QR Code",
        description: `Upload a clean service-van or mechanical-work banner and apply Tokyo or Tomorrow (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for service-van decals, furnace or breaker-panel stickers, client fridge magnets, and printed or PDF invoices.`,
        tier: "free",
      },
      {
        title: "Life-Safety Notice, Service-Area Pin & Seasonal Tune-Up Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for tap-to-call phone numbers, Google Maps service-area coverage pins, email, Facebook updates, and scheduled publish/unpublish links for spring A/C tune-ups, fall furnace inspections, or water-heater flushes — paired with a clear life-safety disclaimer directing gas leaks, carbon-monoxide alarms, electrical arcing, or active flooding straight to 911 or the local utility emergency line (never bio-page chat or booking forms).`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound License/Insurance, Non-Emergency & FSM Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Seasonal Tune-Up & Preventive Maintenance Plans, Non-Emergency Diagnostic Request Forms (hosted on your external field-service dispatch software), Outbound State License Lookup & Proof-of-Insurance Pages (GetAt.Me links to your official external records rather than verifying trade licenses), and zero-commission Venmo or external invoicing portals.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Tune-Up, Quote & Diagnostic Callback Form",
        description:
          "Capture 30-minute non-emergency diagnostic callback slots, seasonal HVAC tune-up requests, or panel-upgrade and repipe scoping calls directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping multi-hour field dispatch, emergency on-call routing, permit filings, state inspection paperwork, and external invoicing strictly inside your dedicated external FSM or invoicing tool with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Homeowner Ratings, Trade Partner Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners, cross-refer trusted local handymen, general contractors, appliance techs, and cleaners via the client referral network, answer general service-area or seasonal-plan questions in open live visitor chat (keeping life-safety emergencies routed to 911 or the local utility emergency line, and keeping home alarm/keypad/garage/lockbox/utility-room access codes, permit paperwork, diagnostic equipment serial photos, written contracts, and payment card numbers strictly inside your external dispatch or invoicing portal), track 30-day clicks, and launch your domain (such as volt-air-pro.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Saturday Diagnostic Hours, Payments & Badges",
        description:
          "Open early-morning, evening, or Saturday non-emergency homeowner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal filter-change or freeze-prevention posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your trades handle free and apply Tokyo or Tomorrow",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your service-van or trade banner, and choose Tokyo or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Non-Emergency Intake, Safety Notice & License/Insurance Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize seasonal tune-up menus, non-emergency service-request intake links, an explicit 911/utility emergency disclaimer, outbound state license and insurance verification URLs, and zero-commission external dispatch or invoicing links — then download your free van-decal, fridge-magnet, or invoice QR code.`,
      },
      {
        title: "Activate Pro diagnostic slots, ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute non-emergency diagnostic and tune-up callbacks with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local home-maintenance pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Should homeowners use GetAt.Me live chat or booking forms for gas leaks, electrical arcing, or active flooding?",
        answer:
          "No. Active gas leaks, carbon-monoxide alarms, electrical arcing, burning odors, downed wires, or active flooding are life-safety and property emergencies that must go immediately to 911 or the local utility emergency line — never GetAt.Me open live visitor chat or native 30-minute booking forms. Reserve your GetAt.Me hub strictly for non-emergency service intake, seasonal tune-ups, and scheduled diagnostic callbacks.",
      },
      {
        question:
          "Does GetAt.Me verify trade licenses, manage field dispatch, file permits, or store home access codes?",
        answer:
          "No. GetAt.Me links out to your official state licensing board lookup and proof-of-insurance pages (distinct from ProMax's Verified & Vetted badge applications) and does not replace external field-service dispatch, emergency on-call routing, permit filings, inspection paperwork, written estimates/contracts, external invoicing, or payment collection. Keep home alarm/keypad/garage/lockbox/utility-room access codes, equipment serial photos, and payment card numbers strictly inside your external FSM or invoicing portal — outbound links carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "How is this HVAC, plumbing & electrical blueprint distinct from handyman, lawn-care, or cleaning blueprints?",
        answer: `Rather than exterior pressure-washing, yard mowing, or interior cleaning checklists, this blueprint structures collapsible sections specifically for seasonal HVAC tune-ups, non-emergency plumbing and electrical diagnostic intake, explicit 911/utility life-safety guidance, outbound service-area and state license/insurance verification links, and van-decal, fridge-magnet, or invoice QR sharing — paired with Tokyo/Tomorrow dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute diagnostic slots with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) custom weekly hours.`,
      },
    ],
    relatedComparisonSlugs: ["popl", "hihello", "uniqode", "bitly", "flowcode", "linktree"],
    relatedUseCaseSlugs: [
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "pool-pest-exterior-service-bio",
    path: "/templates/pool-pest-exterior-service-bio",
    source: "template_pool_pest_exterior_service",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Pool, Pest & Exterior Service Bio Page",
    description:
      "Free dark-mode bio blueprint for pool, pest & exterior pros: pool openings, pest checks, license links, truck QR & 30-min slots.",
    eyebrow: "Setup Blueprint · Pool, Pest & Exterior",
    h1: "Pool, Pest & Exterior Service Link-in-Bio Blueprint",
    lead: `Independent pool service technicians, licensed pest-control operators, and exterior maintenance pros need a dedicated route-intake hub tailored to seasonal openings, water-chemistry checks, and non-emergency perimeter pest inspections — distinct from general handyman repairs, lawn mowing, house cleaning, or HVAC/plumbing/electrical trades. Pair the One or Frappe dark theme with collapsible seasonal pool opening/closing and exterior pest inspection sections, an explicit life-safety disclaimer routing chemical exposure or poisoning, aggressive wildlife or stinging-insect anaphylaxis, electrical pool-equipment hazards, or gas/utility emergencies immediately to 911, Poison Control, or the local utility emergency line, outbound state applicator/contractor license and insurance verification URLs, service-truck decal/gate-hanger/invoice downloadable QR codes, native 30-minute consults, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Pool & Pest Service Blueprint",
    shortSummary:
      "Pair pool openings, weekly chemistry & non-emergency pest checks with license links, safety info, truck/gate QR codes & 30-min slots.",
    bestFor: "Independent pool service techs, licensed pest-control operators & exterior care pros",
    primaryTheme: "one",
    alternateTheme: "frappe",
    mockHandle: "@clear_route",
    mockHeadline: "Pool, Pest & Exterior Care",
    mockBio: "Pool care, pest checks & exterior upkeep · Free quotes",
    mockLinks: [
      "Book 30-Min Service Consult",
      "Pool Opening & Pest Request",
      "License, Safety & Route Info",
    ],
    mockHighlightPill: "Pro · Route Slots & Reviews",
    recommendedLinkTemplateIds: ["phone", "location", "website", "email", "facebook", "venmo"],
    blueprintBlocks: [
      {
        title: "One or Frappe Exterior Header + Truck, Gate-Hanger & Invoice QR",
        description: `Upload a clean pool-deck or exterior-care banner and apply One or Frappe (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for service-truck decals, backyard gate hangers, door tags, and printed or PDF invoices.`,
        tier: "free",
      },
      {
        title: "Life-Safety Notice, Route Coverage & Seasonal Opening Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for tap-to-call phone numbers, Google Maps route coverage pins, email, Facebook updates, and scheduled publish/unpublish links for spring pool openings, fall closings, weekly water-chemistry checks, or seasonal exterior pest barriers — paired with a clear life-safety disclaimer directing chemical exposure or poisoning, aggressive wildlife or stinging-insect anaphylaxis, electrical pool-equipment hazards, or gas/utility emergencies immediately to 911, Poison Control, or the local utility emergency line (never bio-page chat or booking forms).`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound License/Insurance, Non-Emergency & FSM Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Seasonal Pool Opening/Closing & Weekly Chemistry Menus, Non-Emergency Exterior & Perimeter Pest Inspection Request Forms (hosted on your external field-service software), Outbound State Pesticide-Applicator or Contractor License Lookup & Proof-of-Insurance Pages (GetAt.Me links to your official external records rather than verifying trade licenses), and zero-commission Venmo or external invoicing portals.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Pool, Pest & Exterior Service Consult Form",
        description:
          "Capture 30-minute seasonal pool opening/closing quotes, weekly chemistry-route onboarding calls, or non-emergency exterior/perimeter pest inspection consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping recurring route dispatch, multi-hour equipment installs, Safety Data Sheets (SDS), state pesticide/chemical application logs, written service agreements, and external invoicing strictly inside your dedicated external FSM or compliance portal with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Homeowner Ratings, Local Pro Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from repeat homeowners, cross-refer trusted local lawn crews, handymen, electricians, and plumbers via the client referral network, answer general route-day, service-radius, or pet-prep questions in open live visitor chat (keeping life-safety emergencies routed to 911, Poison Control, or the local utility emergency line, and keeping backyard gate/padlock/alarm/keypad/HOA access codes, Safety Data Sheets, chemical application logs, written treatment contracts, and payment card numbers strictly inside your external FSM, compliance, or invoicing portal), track 30-day clicks, and launch your domain (such as clear-route.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Saturday Route Consult Hours, Payments & Badges",
        description:
          "Open early-morning, evening, or Saturday homeowner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal pool-winterizing or perimeter-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your route handle free and apply One or Frappe",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your pool-care or exterior-service banner, and choose One or Frappe from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Pool/Pest Menus, Safety Disclaimer & License/Insurance Links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled seasonal links to organize pool opening/closing and weekly chemistry menus, non-emergency exterior/perimeter pest inspection links, an explicit 911/Poison Control/utility life-safety disclaimer, outbound state applicator/contractor license and insurance verification URLs, and zero-commission external FSM or invoicing links — then download your free truck-decal, gate-hanger, or invoice QR code.`,
      },
      {
        title: "Activate Pro consult slots, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute service consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local outdoor and trade partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Should homeowners use GetAt.Me live chat or booking forms for chemical exposure, stinging-insect reactions, or pool electrical hazards?",
        answer:
          "No. Chemical exposure or poisoning, aggressive wildlife or stinging-insect anaphylaxis, electrical pool-equipment hazards, or gas and utility emergencies require immediate contact with 911, Poison Control, or the local utility emergency line — never GetAt.Me open live visitor chat or native 30-minute booking forms. Reserve your GetAt.Me hub strictly for seasonal pool openings/closings, routine water-chemistry inquiries, and non-emergency exterior/perimeter pest inspections.",
      },
      {
        question:
          "Does GetAt.Me verify applicator licenses, host Safety Data Sheets, log chemical applications, or store backyard gate codes?",
        answer:
          "No. GetAt.Me links out to your official state pesticide-applicator or contractor license lookup and proof-of-insurance pages (distinct from ProMax's Verified & Vetted badge applications) and does not replace external FSM/route dispatch, external invoicing, Safety Data Sheets (SDS), state pesticide or chemical application logs, or written treatment agreements. Keep backyard gate/padlock/alarm/keypad/HOA access codes and payment card numbers strictly inside your external FSM, compliance, or invoicing portal — outbound links carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "How is this pool, pest & exterior blueprint distinct from handyman, lawn-care, cleaning, or HVAC/plumbing blueprints?",
        answer: `Rather than interior maid checklists, grass mowing routes, pressure-washing jobs, or indoor mechanical tune-ups, this blueprint structures collapsible sections specifically for seasonal pool opening/closing and weekly water-chemistry checks, non-emergency exterior/perimeter pest inspection booking, explicit 911/Poison Control/utility life-safety guidance, outbound state applicator/contractor license and insurance links, and truck-decal, gate-hanger, or invoice QR workflows — paired with One/Frappe dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute consults with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) custom weekly hours.`,
      },
    ],
    relatedComparisonSlugs: [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "home-maintenance-and-recurring-service-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "hvac-plumbing-electrical-service-bio",
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "moving-junk-removal-delivery-bio",
    path: "/templates/moving-junk-removal-delivery-bio",
    source: "template_moving_junk_removal_delivery",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Moving, Junk Removal & Delivery Bio Page",
    description:
      "Free dark-mode bio blueprint for movers, junk haulers & couriers: volume quotes, truck QR codes, DOT/COI links, safety notes & 30-min slots.",
    eyebrow: "Setup Blueprint · Moving & Hauling",
    h1: "Moving, Junk Removal & Delivery Link-in-Bio Blueprint",
    lead: `Independent local movers, junk-removal haulers, and white-glove or courier delivery pros need a dedicated estimate-intake hub tailored to move scoping, truck-load volume pricing, and regulatory compliance — distinct from pool/pest routes, HVAC/plumbing/electrical trades, handyman repairs, lawn mowing, house cleaning, or generic storefront hubs. Pair the Monokai or Tomorrow dark theme with collapsible local-move, junk-haul, and white-glove delivery menus, on-site walk-through or curbside volume-estimate slot booking, box-truck decal/yard-sign/door-hanger/invoice downloadable QR codes, outbound USDOT/state mover registration and COI/cargo-insurance verification links, an explicit hazmat and 911/utility safety disclaimer, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Moving & Hauling Blueprint",
    shortSummary:
      "Pair on-site walk-through & curbside volume quotes, DOT/COI links, hazmat safety notes, truck QR codes & 30-min consults on one URL.",
    bestFor:
      "Independent local movers, junk-removal haulers & white-glove or courier delivery pros",
    primaryTheme: "monokai",
    alternateTheme: "tomorrow",
    mockHandle: "@haul_move",
    mockHeadline: "Moving, Junk & Delivery",
    mockBio: "Local moves, junk hauls & delivery · Curbside quotes",
    mockLinks: [
      "Book 30-Min Walk-Through Call",
      "Curbside Volume & Move Quote",
      "DOT, COI & Hazmat Safety Info",
    ],
    mockHighlightPill: "Pro · Haul Slots & Reviews",
    recommendedLinkTemplateIds: ["phone", "location", "website", "email", "facebook", "venmo"],
    blueprintBlocks: [
      {
        title: "Monokai or Tomorrow Crew Header + Box-Truck, Yard-Sign & Invoice QR",
        description: `Upload a clean box-truck, moving-crew, or white-glove delivery banner and apply Monokai or Tomorrow (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for box-truck decals, neighborhood yard signs, door hangers, leave-behind cards, and printed or PDF invoices.`,
        tier: "free",
      },
      {
        title: "Hazmat & 911 Safety Disclaimer, Service Radius & Peak Move Windows",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for tap-to-call phone numbers, Google Maps metro service-area pins, email, Facebook updates, and scheduled publish/unpublish links for end-of-month move openings, spring cleanouts, or holiday delivery runs — paired with an explicit safety and compliance disclaimer directing hazardous materials (chemicals, paint/oil/solvents, propane or compressed-gas cylinders, lithium-ion batteries, asbestos, and medical/biohazard waste disposal) or active roadway collisions, downed power/gas lines, structural hazards, and utility emergencies immediately to licensed municipal hazmat authorities, 911, or the local utility emergency line (never bio-page chat or booking forms).`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound DOT/COI, Volume-Quote & Dispatch Portal Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for Local Moving vs Junk-Removal Truck-Volume Guides vs White-Glove & Courier Delivery Menus, Outbound Photo & Room-Inventory Quote Forms (hosted on your external moving/dispatch tool), Outbound FMCSA/USDOT or State Mover Registration Lookup & COI/Cargo-Insurance Verification Pages (GetAt.Me links out to official external records rather than verifying DOT registrations or issuing/storing Certificates of Insurance for property managers or HOAs), and zero-commission Venmo or external invoicing portals.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Walk-Through & Curbside Volume-Estimate Slot Form",
        description:
          "Capture 30-minute on-site walk-through scheduling calls, curbside junk-volume estimate slots, or white-glove delivery scoping requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping multi-hour crew moves/hauls, truck dispatch and routing, binding/non-binding written move estimates, tariff/weight tickets, item inventory manifests, Bills of Lading (BOL), valuation/damage claims, transfer-station/landfill/donation receipts, and external invoicing strictly inside your dedicated external moving or dispatch software with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Local Pro Referrals, Live Chat & Custom Domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners and businesses, cross-refer trusted local move-out cleaners, home stagers, real estate agents, and handymen via the client referral network, answer general service-area, stair-carry, or prohibited-item questions in open live visitor chat (keeping hazmat disposal and roadway/utility emergencies routed to licensed municipal hazmat authorities, 911, or the local utility emergency line, and keeping building/elevator/freight-dock/HOA/driveway/gate/alarm/keypad/lockbox access codes, full inventory manifests, Bills of Lading, valuation claims, and payment card numbers strictly inside your external dispatch or invoicing portal), track 30-day clicks, and launch your domain (such as haul-move.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-Morning & Saturday Estimate Hours, Payment Settings & Badges",
        description:
          "Open early-morning, evening, or Saturday walk-through and curbside estimate windows with custom weekly availability, configure appointment payment settings, publish rich moving-day prep or donation-dropoff posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your moving or hauling handle free and apply Monokai or Tomorrow",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your box-truck or crew cover banner, and choose Monokai or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Volume-Quote Links, DOT/COI Pages & Hazmat/911 Safety Notes",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled peak-move links to organize local moving, junk-removal truck-volume, and white-glove delivery menus, outbound USDOT/state mover registration and COI/cargo-insurance verification URLs, an explicit hazmat/911/utility safety disclaimer, and zero-commission external dispatch or invoicing links — then download your free box-truck decal, yard-sign, door-hanger, or invoice QR code.`,
      },
      {
        title: "Activate Pro walk-through slots, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute walk-through and curbside volume-estimate consults with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local cleaners, handymen, and real estate pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Should customers use GetAt.Me live chat or booking forms for hazardous materials disposal or roadway/utility emergencies?",
        answer:
          "No. Prohibited hazardous materials — including chemicals, paints, oils, solvents, propane or compressed-gas cylinders, lithium-ion batteries, asbestos, and medical or biohazard waste — must be routed to licensed municipal hazmat authorities, and active roadway collisions, downed power or gas lines, structural hazards, or utility emergencies must go immediately to 911 or the local utility emergency line, never GetAt.Me open live visitor chat or native 30-minute booking forms.",
      },
      {
        question:
          "Does GetAt.Me verify DOT numbers, issue COIs, manage Bills of Lading, or store building/gate access codes?",
        answer:
          "No. GetAt.Me only links out to your official external FMCSA/USDOT or state mover registration lookup and COI/cargo-insurance verification pages — it does not verify registrations or issue/store Certificates of Insurance for property managers or HOAs (distinct from ProMax's Verified & Vetted badge applications). Keep truck dispatch and routing, binding/non-binding estimates, item inventory manifests, Bills of Lading (BOL), valuation/damage claims, transfer-station/donation receipts, invoicing/card payments, and building/elevator/freight-dock/HOA/driveway/gate/alarm/keypad/lockbox access codes strictly inside your external moving, dispatch, or invoicing software (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How is this moving, junk-removal & delivery blueprint distinct from pool/pest, HVAC, handyman, lawn, or cleaning blueprints?",
        answer: `Rather than chemical-route checks, mechanical tune-ups, exterior washing, mowing, or maid checklists, this blueprint structures collapsible sections specifically for on-site walk-through and curbside truck-volume quote intake, local moving vs junk-hauling vs white-glove courier delivery menus, outbound USDOT/state mover registration and COI/cargo-insurance verification URLs, explicit hazmat/911/utility safety guidance, and box-truck decal, yard-sign, door-hanger, or invoice QR workflows — paired with Monokai/Tomorrow dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute walk-through slots with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) custom weekly hours.`,
      },
    ],
    relatedComparisonSlugs: [
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "handyman-pressure-washing-booking-bio",
      "pool-pest-exterior-service-bio",
      "house-cleaning-maid-service-quote-bio",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "notary-mobile-signing-agent-bio",
    path: "/templates/notary-mobile-signing-agent-bio",
    source: "template_notary_mobile_signing_agent",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Mobile Notary & Signing Agent Bio Page",
    description:
      "Free dark-mode bio blueprint for mobile notaries & signing agents: signing slots, commission/NNA/E&O links, UPL/PII notice & QR codes.",
    eyebrow: "Setup Blueprint · Notary & Signing Pros",
    h1: "Mobile Notary & Loan Signing Agent Link-in-Bio Blueprint",
    lead: `Independent commissioned mobile notaries, loan signing agents, apostille couriers, and Remote Online Notarization (RON) providers need a focused signing-intake hub tailored to mobile appointments, closing windows, credential transparency, and strict compliance — distinct from general consulting pages, local storefront hubs, real estate listing pages, or home-service and hauling blueprints. Pair the Tomorrow or Mocha dark theme with collapsible mobile signing, loan-closing, apostille, and RON sections, outbound state commission verification, NNA signing profile, E&O insurance/bond, and state statutory fee-schedule links, travel-radius and hospital/assisted-living/title-office availability notes, an explicit Unauthorized Practice of Law (UPL) and sensitive-PII/PHI/non-HIPAA safety disclaimer, business-card/closing-folder/invoice downloadable QR codes, native 30-minute weekday signing-window requests, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Notary & Signing Blueprint",
    shortSummary:
      "Pair mobile signing slots, commission/NNA/E&O & fee links, UPL & PII safety notices, and closing-folder QR codes on one dark-mode URL.",
    bestFor:
      "Independent commissioned mobile notaries, loan signing agents, apostille couriers & RON providers",
    primaryTheme: "tomorrow",
    alternateTheme: "mocha",
    mockHandle: "@notary_pro",
    mockHeadline: "Mobile Notary & Signing",
    mockBio: "Mobile notary, loan signings & apostille · Weekday slots",
    mockLinks: [
      "Book 30-Min Signing Window",
      "Commission, NNA & E&O Info",
      "Fees, Travel & UPL Notice",
    ],
    mockHighlightPill: "Pro · Signing Slots & Reviews",
    recommendedLinkTemplateIds: ["phone", "location", "website", "email", "linkedin", "venmo"],
    blueprintBlocks: [
      {
        title: "Tomorrow or Mocha Credential Header + Card, Folder & Invoice QR",
        description: `Upload a clean desk, seal-inspired, or closing-folder banner and apply Tomorrow or Mocha (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for business cards, title-office leave-behinds, closing folders, and printed or PDF invoices.`,
        tier: "free",
      },
      {
        title: "UPL & Sensitive-PII/PHI Disclaimer + Travel-Radius & Site Notes",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for tap-to-call phone numbers, Google Maps travel-radius pins, email, LinkedIn, and scheduled availability links for end-of-month closing surges or hospital, assisted-living, and title-office travel hours — paired with an explicit Unauthorized Practice of Law (UPL) disclaimer (commissioned notaries are not attorneys and cannot provide legal advice, explain legal effects, draft legal documents, or select which notarial act/certificate such as an acknowledgment vs. jurat applies) and a strict privacy notice warning visitors NEVER to submit SSNs, loan packets, government ID photos or driver's license numbers, dates of birth, bank/wire info, notarizable documents, patient health/medical details (PHI), signer capacity/competency notes, or hospital room, facility, building, gate, door, or lockbox access codes in bio-page chat or booking notes (GetAt.Me is not a HIPAA portal).`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound Commission, NNA, E&O, Fee & RON Portal Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for State Notary Commission Verification, NNA Signing Agent Profile, Notary Bond & E&O Insurance Pages (GetAt.Me links out to official external records rather than verifying commissions, issuing bonds/E&O certificates, or certifying NNA credentials), State Statutory Fee Schedules & Mobile Travel-Fee Guides, External State-Approved RON Platforms & Title/Escrow Signing Portals, and zero-commission Venmo or external invoicing links.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Weekday Signing-Window & Coordination Call Form",
        description:
          "Capture 30-minute signing-coordination calls or standard single-document notarization window requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping multi-document 60–90 minute real-estate closing packages, title/escrow signing-order dispatch, lawful personal-appearance and government-ID verification, state-approved RON audio-video sessions, notarial eJournals, apostille/Secretary of State courier tracking, and external invoicing strictly inside your dedicated external title, escrow, RON, or accounting tools with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Title/Realtor Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from signers and escrow teams, cross-refer trusted local real estate agents, consultants, movers, and neighborhood pros via the client referral network, answer general travel-radius, ID-type, witness-requirement, or scheduling questions in open live visitor chat (keeping all UPL questions referred to a licensed attorney and keeping SSNs, loan packets, ID photos, dates of birth, bank/wire info, notarizable documents, PHI, capacity notes, and hospital/facility/building/lockbox access codes strictly inside external title, escrow, or RON portals), track 30-day clicks, and launch your domain (such as notary-pro.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Weekend Signing Hours, Payment Settings & Badges",
        description:
          "Open early-morning, evening, or Saturday signing-window coordination hours with custom weekly availability, configure appointment payment settings, publish rich witness-checklist or apostille-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your mobile notary handle free and apply Tomorrow or Mocha",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your mobile notary or signing-agent cover banner, and choose Tomorrow or Mocha from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add Commission/NNA/E&O Links, Statutory Fees & UPL/PII Notices",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled end-of-month closing links to organize state commission lookup, NNA profile, notary bond/E&O insurance, state statutory fee-schedule and travel-radius notes, hospital/assisted-living/title-office availability, an explicit UPL and sensitive-PII/PHI/non-HIPAA disclaimer, and zero-commission external RON or invoicing URLs — then download your free business-card, closing-folder, or invoice QR code.`,
      },
      {
        title: "Activate Pro signing-window slots, ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday signing-window requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local title, real estate, and legal-adjacent service pros, answer general scheduling questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can signers ask for legal advice or send SSNs, loan packets, government ID photos, or PHI through GetAt.Me chat or booking notes?",
        answer:
          "No. Commissioned notaries are not attorneys and cannot give legal advice, explain legal effects of documents, draft legal documents, or select which notarial act/certificate (such as an acknowledgment vs. jurat) applies — refer legal questions to a licensed attorney (Unauthorized Practice of Law / UPL). Clients must NEVER submit SSNs, loan packets, government ID photos or driver's license numbers, dates of birth, bank/wire info, notarizable documents, patient health/medical details (PHI), signer capacity notes, or hospital room, facility, building, gate, door, or lockbox access codes in GetAt.Me open live visitor chat or booking notes (GetAt.Me is not a HIPAA portal); route all sensitive documents strictly through external title, escrow, or state-approved RON portals.",
      },
      {
        question:
          "Does GetAt.Me verify notary commissions, host RON audio-video sessions, store notarial eJournals, or manage 60–90 minute escrow closings?",
        answer:
          "No. GetAt.Me links out to your official state notary commission lookup, NNA signing profile, notary bond/E&O insurance, and state statutory fee-schedule pages rather than verifying commissions or certifying credentials (distinct from ProMax's Verified & Vetted badge applications). Keep lawful personal-appearance and government-ID verification, multi-document 60–90 minute real-estate closing packages, title/escrow signing-order dispatch, state-approved RON sessions, notarial eJournals, apostille/Secretary of State courier tracking, and external invoicing strictly inside your dedicated external tools (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How is this mobile notary & signing-agent blueprint distinct from consultant, real-estate, local-service, or hauling blueprints?",
        answer: `Rather than advisory discovery calls, property listings, storefront walk-ins, or truck-volume haul quotes, this blueprint structures collapsible sections specifically for mobile signing and closing-window coordination, outbound state commission/NNA/E&O and statutory fee-schedule links, travel-radius and hospital/assisted-living/title-office availability notes, explicit UPL and sensitive-PII/PHI/non-HIPAA disclaimers, external RON/eJournal/escrow boundaries, and business-card, closing-folder, or invoice QR workflows — paired with Tomorrow/Mocha dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute weekday slots with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) evening and weekend custom weekly hours.`,
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "consultants",
      "local-businesses",
      "home-and-design-pros",
      "moving-hauling-and-delivery-pros",
    ],
    relatedTemplateSlugs: [
      "consultant-booking-page",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "moving-junk-removal-delivery-bio",
      "coach-discovery-call-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "bookkeeper-tax-prep-cpa-bio",
    path: "/templates/bookkeeper-tax-prep-cpa-bio",
    source: "template_bookkeeper_tax_prep_cpa",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Bookkeeper, Tax Prep & CPA Bio Page",
    description:
      "Free dark-mode bio blueprint for bookkeepers, EAs, tax pros & solo CPAs: consult slots, PTIN/CPA/ProAdvisor links, PII notice & QR codes.",
    eyebrow: "Setup Blueprint · Bookkeepers & Tax Pros",
    h1: "Bookkeeper, Tax Preparer & Solo CPA Link-in-Bio Blueprint",
    lead: `Independent bookkeepers, enrolled agents (EAs), tax preparers, and solo CPAs need a disciplined intake hub built for discovery calls, tax-season consultation slots, credential verification, encrypted client-portal routing, and strict licensing and privacy boundaries — distinct from general consulting pages, local storefront hubs, or mobile notary blueprints. Pair the Mocha or Tomorrow dark theme with collapsible monthly bookkeeping, tax-prep, and advisory sections, outbound IRS PTIN directory, state board of accountancy, CPA license, IRS EA, QuickBooks ProAdvisor, and Xero Advisor verification links, external encrypted client-portal and engagement-letter links, tax-season hours and document-cutoff notes, an explicit non-CPA licensing-scope and sensitive IRS/financial-PII safety disclaimer, business-card, email-signature, and client-folder downloadable QR codes, native 30-minute weekday consult booking, native client star ratings & written testimonials, live chat, and Pro concierge custom domain setup (${PRO_PRICE_LABEL}).`,
    shortName: "Bookkeeper & Tax Blueprint",
    shortSummary:
      "Pair tax & bookkeeping consult slots, PTIN/CPA/ProAdvisor & portal links, non-CPA & IRS PII notices, and card/folder QR codes.",
    bestFor: "Independent bookkeepers, enrolled agents (EAs), tax preparers & solo CPAs",
    primaryTheme: "mocha",
    alternateTheme: "tomorrow",
    mockHandle: "@clearbooks",
    mockHeadline: "Bookkeeping & Tax Prep",
    mockBio: "Monthly books, EAs & solo tax prep · Weekday consults",
    mockLinks: [
      "Book 30-Min Tax Consult",
      "Encrypted Client Portal",
      "PTIN, ProAdvisor & Scope Info",
    ],
    mockHighlightPill: "Pro · Tax Consults & Reviews",
    recommendedLinkTemplateIds: ["website", "email", "phone", "linkedin", "location", "paypal"],
    blueprintBlocks: [
      {
        title: "Mocha or Tomorrow Trust Header + Card, Email & Folder QR",
        description: `Upload a clean ledger, desk, or firm-monogram banner and apply Mocha or Tomorrow (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for business cards, email-signature footers, printed client tax-organizer folders, and year-end packets.`,
        tier: "free",
      },
      {
        title: "Non-CPA Scope & IRS/Financial-PII Notice + Tax-Season Cutoffs",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for website, email, tap-to-call phone, LinkedIn, Google Maps office pins, and scheduled availability links for filing-season intake windows, quarterly estimated tax deadlines, and document-submission cutoff dates — paired with an explicit licensing-scope and privacy disclaimer stating that only state-licensed CPAs or registered CPA firms may use the CPA title or perform attest/audit, review, or compilation services (independent bookkeepers who are not licensed CPAs cannot provide attest/audit services or hold themselves out as CPAs, and unenrolled PTIN preparers have limited IRS representation rights compared to CPAs, Enrolled Agents, and attorneys), that a GetAt.Me bio page is informational and scheduling only (never formal tax, accounting, financial, or legal advice, and creates no client engagement without a signed engagement letter), and warning visitors NEVER to submit SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank account or routing numbers, payroll records, or QuickBooks, Xero, or accounting logins in bio-page chat or booking notes — transmit all tax records strictly through external encrypted client portals.`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound PTIN, CPA/EA, ProAdvisor & Encrypted Portal Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for IRS PTIN Directory & Enrolled Agent Verification, State Board of Accountancy CPA License Lookup, QuickBooks ProAdvisor & Xero Advisor Directories (GetAt.Me links out to official external verification records rather than verifying CPA licenses, EA credentials, PTINs, or software certifications), External Encrypted Client Portals & Secure Document Upload Vaults, External Engagement Letters & Organizer Links, and zero-commission PayPal or external retainer invoicing portals.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Discovery & Tax-Season Consultation Booking Form",
        description:
          "Capture 30-minute prospective-client discovery calls, monthly-bookkeeping scope intros, and tax-season consultation slots directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping IRS and state e-filing, Form 8879 e-signatures, encrypted tax-document vaults, engagement letters, general-ledger bookkeeping (QuickBooks/Xero), payroll processing, tax-preparation software, and recurring client invoicing strictly inside your dedicated external accounting, tax-portal, and billing tools with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Client Star Ratings, Local Pro Referrals, Live Chat & Domain",
        description:
          "Showcase native client star ratings & written testimonials from small-business owners and tax clients, cross-refer trusted local consultants, mobile notaries, freelancers, and neighborhood service pros via the client referral network, answer general service-scope, document-cutoff, onboarding-step, or scheduling questions in open live visitor chat (keeping formal tax or accounting advice inside signed client engagements and keeping SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank routing numbers, payroll records, and accounting logins strictly inside external encrypted client portals), track 30-day clicks, and launch your domain (such as clearbooks.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Tax-Season Evening & Saturday Hours, Payment Settings & Badges",
        description:
          "Open extended February-to-April evening or Saturday consultation hours with custom weekly availability, configure appointment payment settings, publish rich filing-deadline or organizer-checklist posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your bookkeeping or tax handle free and apply Mocha or Tomorrow",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your firm or solo-practice cover banner, and choose Mocha or Tomorrow from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add PTIN/CPA/ProAdvisor Links, Encrypted Portal & Scope/PII Notices",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled tax-season cutoff links to organize IRS PTIN, state board CPA lookup, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor verification URLs, external encrypted client-portal and engagement-letter links, an explicit non-CPA licensing-scope and sensitive IRS/financial-PII safety disclaimer, and zero-commission invoicing URLs — then download your free business-card, email-signature, or client-folder QR code.`,
      },
      {
        title: "Activate Pro consult slots, ratings, partner referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday discovery and tax-season consults with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local consultants, mobile notaries, and small-business pros, answer general onboarding questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can clients ask for formal tax advice or send SSNs, EINs, W-2/1099s, tax returns, or accounting logins in GetAt.Me chat or booking notes?",
        answer:
          "No. A GetAt.Me bio page is informational and scheduling only — never formal tax, accounting, financial, or legal advice, and visiting or messaging on the page does not create a client-accountant engagement without a signed engagement letter. Independent bookkeepers and unenrolled preparers who are not licensed CPAs cannot provide attest/audit services or hold themselves out as CPAs. Clients must NEVER submit SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank account or routing numbers, payroll records, or QuickBooks, Xero, or accounting logins in GetAt.Me open live visitor chat or booking notes; transmit all tax records and credentials strictly through your external encrypted client portal.",
      },
      {
        question:
          "Does GetAt.Me verify CPA licenses or PTINs, host encrypted tax document vaults, e-file returns, or handle bookkeeping and invoicing?",
        answer:
          "No. GetAt.Me links out to your official external IRS PTIN directory, state board of accountancy CPA lookup, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor verification pages rather than verifying licenses or certifying credentials (distinct from ProMax's Verified & Vetted badge applications). Keep encrypted client portals, engagement letters, Form 8879 e-signatures, IRS and state e-filing, general-ledger bookkeeping, payroll processing, and recurring client invoicing strictly inside your dedicated external accounting, portal, and billing platforms (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How is this bookkeeper, tax-prep & CPA blueprint distinct from consultant, local-service, or mobile notary blueprints?",
        answer: `Rather than general advisory retainers, storefront walk-ins, or mobile notarization signing windows, this blueprint structures collapsible sections specifically for discovery and tax-season consultation slots, outbound IRS PTIN, state board CPA, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor verification links, external encrypted client-portal and engagement-letter links, tax-season hours and document-cutoff notes, an explicit non-CPA licensing-scope and sensitive IRS/financial-PII safety disclaimer, and business-card, email-signature, or client-folder QR workflows — paired with Mocha/Tomorrow dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute weekday consults with owner .ics export, and ProMax (${PROMAX_PRICE_LABEL}) custom weekly tax-season hours.`,
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "consultant-booking-page",
      "insurance-broker-financial-advisor-bio",
      "local-service-booking-hub",
      "notary-mobile-signing-agent-bio",
      "freelancer-portfolio-hub",
      "coach-discovery-call-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "insurance-broker-financial-advisor-bio",
    path: "/templates/insurance-broker-financial-advisor-bio",
    source: "template_insurance_broker_financial_advisor",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Insurance & Financial Advisor Bio Page",
    description:
      "Free dark-mode bio blueprint for insurance brokers & financial advisors: policy/retirement consults, NIPR/FINRA/SEC links, PII notice & QR.",
    eyebrow: "Setup Blueprint · Insurance & Advisory",
    h1: "Insurance Broker & Financial Advisor Link-in-Bio Blueprint",
    lead: `Independent insurance brokers and agents, Medicare and benefits specialists, and independent fiduciary financial advisors need a compliance-minded intake hub built for policy-review and retirement-readiness discovery slots, official license and registration lookup links, external carrier or compliance-archived firm portals, and strict regulatory and privacy boundaries — distinct from bookkeeper/tax-prep pages, general consulting pages, mobile notary hubs, or local storefront blueprints. Pair the Tokyo or Mocha dark theme with collapsible policy-review, Medicare/benefits, and retirement-planning sections, outbound NIPR / state Department of Insurance license lookup, FINRA BrokerCheck (brokercheck.finra.org), and SEC IAPD (adviserinfo.sec.gov) verification links, external carrier quote portals and compliance-archived firm client portals, explicit FINRA/SEC/CMS/state-insurance regulatory compliance, recordkeeping, and sensitive PII/PHI/non-HIPAA safety disclaimers, business-card, email-signature, and client-folder downloadable QR codes, native 30-minute weekday discovery booking, Pro concierge custom domain setup (${PRO_PRICE_LABEL}), and optional firm-approved reviews or live chat.`,
    shortName: "Insurance & Advisor Blueprint",
    shortSummary:
      "Pair policy & retirement consult slots, NIPR/FINRA/SEC & portal links, compliance & PII notices, and card/folder QR codes on one URL.",
    bestFor:
      "Independent insurance brokers/agents, Medicare & benefits specialists & fiduciary financial advisors",
    primaryTheme: "tokyo",
    alternateTheme: "mocha",
    mockHandle: "@harborview",
    mockHeadline: "Insurance & Financial Pro",
    mockBio: "Policy reviews & retirement intros · Weekday consults",
    mockLinks: [
      "Book 30-Min Policy Review",
      "NIPR, FINRA & SEC Lookup",
      "Carrier & Firm Client Portal",
    ],
    mockHighlightPill: "Pro · Policy Consults & Domain",
    recommendedLinkTemplateIds: ["website", "email", "phone", "linkedin", "location", "calendly"],
    blueprintBlocks: [
      {
        title: "Tokyo or Mocha Credential Header + Card, Email & Folder QR",
        description: `Upload a clean office, desk, or advisory-monogram banner and apply Tokyo or Mocha (all ${THEME_COUNT} dark themes included Free) with a built-in downloadable profile QR code ready for business cards, email-signature footers, annual policy-review folders, and seminar leave-behinds.`,
        tier: "free",
      },
      {
        title: "FINRA/SEC/State-DOI Compliance & Sensitive PII/PHI Disclaimer",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates for website, email, tap-to-call phone, LinkedIn, Google Maps office pins, and scheduled open-enrollment or annual-review windows — paired with an explicit regulatory and privacy disclaimer clarifying that a GetAt.Me bio page is informational and scheduling only (never personalized investment advice, securities solicitation, insurance underwriting, or binding coverage; no performance guarantees; fiduciary vs. non-fiduciary capacity depends on registration, capacity, and a signed written advisory or broker agreement, and visiting or messaging on the page creates no advisory, fiduciary, or broker-client relationship and never binds coverage), that advisors and licensed producers must follow broker-dealer, Registered Investment Adviser (RIA), CMS/carrier, and state insurance pre-approval, communication recordkeeping/archiving (SEC Rule 17a-4, Advisers Act Rule 204-2, FINRA Rule 4511), and testimonial/advertising disclosure rules (SEC Marketing Rule / Advisers Act Rule 206(4)-1, FINRA Rule 2210, and state insurance regulations) before enabling public reviews, live visitor chat, or marketing claims, and warning clients NEVER to submit SSNs, policy numbers, health/medical records (PHI — GetAt.Me is not a HIPAA portal), brokerage account numbers, or carrier/custodian logins in bio-page chat or booking notes.`,
        tier: "free",
      },
      {
        title: "Unlimited Outbound NIPR, FINRA BrokerCheck, SEC IAPD & Portal Links",
        description: `Expand past the Free ${FREE_LINK_LIMIT}-link base cap (${FREE_MAX_LINKS} invite max) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — organized inside collapsible sections for NIPR & State Department of Insurance License Lookup, FINRA BrokerCheck (brokercheck.finra.org) & SEC IAPD (adviserinfo.sec.gov) / Form ADV Part 2 & CRS Disclosures (GetAt.Me links out to official external verification registries rather than verifying insurance licenses, Series registrations, fiduciary status, or RIA credentials), External Carrier Quote Portals & Compliance-Archived Firm Client Portals, and external custodian or state-licensed billing links with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-Min Policy-Review & Retirement-Readiness Booking Form",
        description:
          "Capture 30-minute annual policy-review calls, Medicare or benefits orientation intros, and retirement-readiness discovery consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — while keeping insurance quoting, underwriting, policy binding, securities order execution, financial-plan hosting, Form ADV delivery, regulatory communication archiving, and carrier premium billing strictly inside your dedicated external carrier, custodian, or compliance-archived firm portals with zero GetAt.Me commission.",
        tier: "pro",
      },
      {
        title: "Concierge Custom Domain, 30-Day Analytics & Optional Firm-Approved Proof",
        description:
          "Launch your branded domain (such as harborview.example) via Pro concierge DNS setup, track 30-day clicks and booking trends, cross-refer trusted local CPAs, estate-planning consultants, mobile notaries, and neighborhood pros via the client referral network, and optionally enable native client star ratings, written testimonials, or open live visitor chat ONLY when pre-approved, disclosed, and archived under your broker-dealer, RIA, CMS, or state insurance compliance policies (keeping SSNs, policy numbers, health/medical records, brokerage account numbers, and carrier logins strictly inside encrypted carrier or firm portals).",
        tier: "pro",
      },
      {
        title: "Open-Enrollment Evening & Saturday Hours, Payment Settings & Badges",
        description:
          "Open extended Medicare Annual Enrollment Period (AEP) or ACA open-enrollment evening and Saturday consultation hours with custom weekly availability, configure appointment payment settings where permitted, publish compliance-approved educational checklist posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    setupSteps: [
      {
        title: "Claim your advisory or brokerage handle free and apply Tokyo or Mocha",
        description: `Create your Free GetAt.Me account in under 2 minutes with no credit card required, upload your practice or firm-approved cover banner, and choose Tokyo or Mocha from the ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: "Add NIPR/FINRA/SEC Links, Carrier Portals & Compliance/PII Notices",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates, collapsible sections, and scheduled open-enrollment links to organize NIPR / state Department of Insurance lookup, FINRA BrokerCheck (brokercheck.finra.org), SEC IAPD (adviserinfo.sec.gov), external carrier quote portals, compliance-archived firm client portals, and explicit FINRA/SEC/CMS/state-insurance compliance, recordkeeping, and sensitive PII/PHI safety disclaimers — then download your free business-card, email-signature, or client-folder QR code.`,
      },
      {
        title: "Activate Pro consult slots, custom domain, referrals & firm-approved blocks",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday policy-review and retirement-readiness discovery consults with .ics export, launch on your branded custom domain via concierge DNS setup, track 30-day analytics, cross-refer trusted local bookkeepers and mobile notaries, and enable client ratings or live chat strictly if permitted and archived under your compliance policy.`,
      },
    ],
    faqs: [
      {
        question:
          "Does a GetAt.Me bio page provide investment advice, bind insurance coverage, or archive FINRA/SEC/HIPAA records?",
        answer:
          "No. A GetAt.Me bio page is strictly informational and scheduling only — never personalized investment advice, securities solicitation, insurance underwriting, or binding coverage, with zero performance guarantees, and visiting or messaging on the page creates no advisory, fiduciary, or broker-client relationship (fiduciary vs. non-fiduciary capacity depends on registration, capacity, and a signed written agreement). Advisors and licensed producers must follow their broker-dealer, RIA, CMS/carrier, and state insurance compliance pre-approval, communication recordkeeping/archiving (SEC Rule 17a-4, Advisers Act Rule 204-2, FINRA Rule 4511), and testimonial/advertising disclosure rules (SEC Marketing Rule / Advisers Act Rule 206(4)-1, FINRA Rule 2210, and state insurance regulations) before enabling public reviews, live visitor chat, or marketing claims (and can leave reviews or chat disabled when firm policy restricts unarchived communications or testimonials). Clients must NEVER submit SSNs, policy numbers, health/medical records (PHI — GetAt.Me is not a HIPAA portal), brokerage account numbers, or carrier/custodian logins in bio-page chat or booking notes; route all sensitive records strictly through encrypted carrier or compliance-archived firm portals.",
      },
      {
        question:
          "Does GetAt.Me verify insurance licenses, FINRA BrokerCheck, or SEC IAPD registrations, or host carrier quote and custodian portals?",
        answer:
          "No. GetAt.Me links out to official external verification records — including NIPR, state Department of Insurance license lookup portals, FINRA BrokerCheck (brokercheck.finra.org), and SEC IAPD (adviserinfo.sec.gov) — rather than verifying licenses, Series registrations, fiduciary status, or RIA credentials (distinct from ProMax's Verified & Vetted badge applications). Keep carrier quoting, underwriting, policy binding, custodian portals, Form ADV disclosures, compliance archiving, and premium or advisory billing strictly inside your external carrier and firm platforms (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How is this insurance broker & financial advisor blueprint distinct from bookkeeper/tax-prep, consultant, mobile notary, or local-service blueprints?",
        answer: `Rather than tax-season organizer cutoffs, general advisory retainers, mobile notarization windows, or walk-in storefront menus, this blueprint structures collapsible sections specifically for policy-review and retirement-readiness discovery slots, outbound NIPR / state DOI, FINRA BrokerCheck, and SEC IAPD verification links, external carrier quote portals and compliance-archived firm portals, explicit FINRA/SEC/CMS/state-insurance regulatory compliance, recordkeeping, and PII/PHI/non-HIPAA disclaimers, and business-card, email-signature, or policy-folder QR workflows — paired with Tokyo/Mocha dark themes, Pro (${PRO_PRICE_LABEL}) 30-minute weekday consults with owner .ics export and concierge custom domain DNS setup, and ProMax (${PROMAX_PRICE_LABEL}) custom weekly open-enrollment hours.`,
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "insurance-and-financial-pros",
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "coaches",
    ],
    relatedTemplateSlugs: [
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "coach-discovery-call-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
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
