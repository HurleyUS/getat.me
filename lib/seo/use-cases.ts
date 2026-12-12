import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { LINK_TEMPLATES } from "@/lib/link-templates";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { SEO_LAST_MODIFIED } from "./sections";
import type { UseCasePageData, UseCaseSlug } from "./types";

const THEME_COUNT = BUILT_IN_THEMES.length;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;
const FREE_MAX_LINKS = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
const PRO_PRICE_LABEL = `${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly)`;
const PREMIUM_PRICE_LABEL = `${PLAN_CATALOG.premium.price.annual} annual (${PLAN_CATALOG.premium.price.month} monthly)`;
const PROMAX_PRICE_LABEL = `${PLAN_CATALOG.promax.price.annual} annual (${PLAN_CATALOG.promax.price.month} monthly)`;

export const USE_CASE_PAGES: readonly UseCasePageData[] = [
  {
    slug: "consultants",
    path: "/use-cases/consultants",
    source: "use_case_consultants",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Consultants: Bookings & Trust",
    description:
      "Turn LinkedIn, podcast, and social traffic into booked discovery calls with GetAt.Me: native booking, client reviews, custom domains, and live chat.",
    eyebrow: "Use Case · Consultants",
    h1: "A Link-in-Bio Built to Book Consulting Discovery Calls",
    lead: `Generic link trees send warm prospects away to three disconnected tools. GetAt.Me puts your core links, native booking form, client testimonials, referral network, and custom domain on one clean page — starting Free forever and scaling to Pro (${PRO_PRICE_LABEL}).`,
    audienceName: "Consultants",
    shortSummary:
      "Book discovery calls, showcase client testimonials, track referrals, and connect a custom domain from one branded bio page.",
    problemStatement:
      "Prospects clicking your LinkedIn profile, newsletter footer, or podcast show notes drop off every time they have to hunt across separate bio, scheduling, and testimonial pages.",
    outcomeHeadline: "One branded hub from first click to booked call",
    outcomeBody:
      "Lead with your positioning and top links, prove results with client ratings and reviews, answer pre-call questions in live messaging, and capture discovery-call bookings with owner .ics calendar export on one URL.",
    featureHighlights: [
      {
        title: "Native discovery-call booking form",
        description:
          "Capture 30-minute appointment requests directly on your profile (default Mon–Fri 9–5 on Pro, custom schedules on ProMax) with owner .ics calendar export.",
        tier: "pro",
      },
      {
        title: "Client ratings & testimonials",
        description:
          "Showcase client proof directly above or beside your booking form so new prospects see outcomes before scheduling.",
        tier: "pro",
      },
      {
        title: "Concierge custom domain DNS setup",
        description:
          "Run your consulting hub on links.yourfirm.com or yourname.com with concierge setup included on Pro.",
        tier: "pro",
      },
      {
        title: "Client referral network & partner recs",
        description:
          "Recommend trusted specialists and track client referrals natively, with referral commission tracking on ProMax.",
        tier: "pro",
      },
      {
        title: "Appointment payment settings & custom hours",
        description:
          "Configure appointment currency, default session pricing, custom weekly availability, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
      {
        title: `Fast Free start with ${THEME_COUNT} dark themes`,
        description: `Launch immediately with ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites), cover branding, and QR code sharing for conferences.`,
        tier: "free",
      },
    ],
    tierMappingRows: [
      {
        capability: `Handle, ${THEME_COUNT} themes, cover branding, QR sharing & core links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic totals`,
      },
      {
        capability: "Unlimited case studies, offers & media links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Removes link cap with drag-and-drop ordering & collapsible sections",
      },
      {
        capability:
          "Native bookings, reviews, referrals, live chat, 30-day analytics & custom domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for active consultants converting inbound leads",
      },
      {
        capability:
          "Appointment payment settings, custom schedules, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For established practices configuring paid session rates and custom calendars",
      },
    ],
    launchSteps: [
      {
        title: "Claim getat.me/yourname and pick an executive theme",
        description:
          "Start free in 2 minutes using Mocha, Tomorrow, or Tokyo themes with your headshot, positioning line, and QR code.",
      },
      {
        title: "Organize offers, case studies, and booking",
        description:
          "Group links into clean collapsible sections, then activate Pro to embed your native discovery-call booking form and client testimonials.",
      },
      {
        title: "Connect your custom domain and share everywhere",
        description:
          "Submit your firm domain for concierge DNS setup and drop your single link in LinkedIn, email signatures, and podcast bios.",
      },
    ],
    faqs: [
      {
        question: "What does a consultant get on GetAt.Me Pro vs Free?",
        answer: `Free gives you your handle, ${THEME_COUNT} built-in themes, QR sharing, and up to ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites). Pro (${PRO_PRICE_LABEL}) unlocks unlimited links, native booking forms with owner .ics export, 30-day daily analytics, client reviews, referrals, live messaging, and concierge custom domain setup.`,
      },
      {
        question: "Does GetAt.Me booking require third-party calendar OAuth permissions?",
        answer:
          "No. Visitors pick open appointment slots right on your page, and you manage requests in your dashboard with one-click .ics calendar export that works in Apple Calendar, Outlook, and standard calendar apps.",
      },
      {
        question: "Can consultants set custom availability hours outside Monday–Friday 9–5?",
        answer: `Yes. Pro includes a default Monday–Friday 9:00 AM–5:00 PM schedule, while ProMax (${PROMAX_PRICE_LABEL}) unlocks fully custom weekly booking schedules and appointment payment settings.`,
      },
      {
        question: "Can I showcase my consulting page on my own domain?",
        answer:
          "Yes. Concierge custom domain DNS setup is included on both Pro and ProMax so your bio link matches your brand domain.",
      },
    ],
    relatedComparisonSlugs: ["linktree", "stan-store", "carrd"],
    relatedUseCaseSlugs: ["coaches", "freelancers"],
    relatedTemplateSlugs: ["consultant-booking-page", "freelancer-portfolio-hub"],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "linktree-vs-getat-me"],
  },
  {
    slug: "coaches",
    path: "/use-cases/coaches",
    source: "use_case_coaches",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Coaches: Clients & Sessions",
    description: `Turn followers into coaching clients with GetAt.Me: native booking, client reviews, live chat, referrals, and Pro (${PLAN_CATALOG.pro.price.annual}).`,
    eyebrow: "Use Case · Coaches & Advisors",
    h1: "Turn Social Followers Into Booked Coaching Clients",
    lead: `Skip heavy paid-only storefronts until you need them. GetAt.Me lets business, fitness, career, and life coaches launch Free forever and unlock native intro-call booking, client social proof, referrals, and live chat on Pro (${PRO_PRICE_LABEL}).`,
    audienceName: "Coaches & Advisors",
    shortSummary:
      "Capture intro-call bookings, display client transformations and testimonials, and message warm prospects in real time.",
    problemStatement:
      "Coaching is built on personal trust. A cold stack of links forces interested followers to figure out how to contact you, where to read client results, and how to book an intro session.",
    outcomeHeadline: "Build rapport before the intro call even starts",
    outcomeBody:
      "Combine your top coaching programs, client ratings and testimonials, real-time Q&A messaging, and native appointment booking in one cohesive dark-mode profile.",
    featureHighlights: [
      {
        title: "Frictionless intro-session booking",
        description:
          "Let followers request a coaching intro call right below your bio with owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Social proof from past coaching clients",
        description:
          "Collect and feature star ratings and written client testimonials prominently on your profile.",
        tier: "pro",
      },
      {
        title: "Real-time visitor messaging",
        description:
          "Answer quick questions about coaching packages directly from your profile while intent is highest.",
        tier: "pro",
      },
      {
        title: "Word-of-mouth client referrals",
        description:
          "Build a trusted referral network on Pro and track referral commissions on ProMax as alumni send new clients.",
        tier: "pro",
      },
      {
        title: "Custom hours, rich updates & payment settings",
        description:
          "Set evening or weekend coaching availability, publish rich media updates, and configure appointment payment settings on ProMax.",
        tier: "promax",
      },
      {
        title: "30-day traffic & link click trends",
        description:
          "See which Instagram Reels, TikTok posts, or YouTube videos actually drive profile views and offer clicks.",
        tier: "pro",
      },
    ],
    tierMappingRows: [
      {
        capability: `Coaching bio page, ${THEME_COUNT} themes, QR sharing & top links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max)`,
      },
      {
        capability: "Unlimited program links, resources & social channels",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links with drag-and-drop ordering & scheduled offers",
      },
      {
        capability: "Intro-call booking, client reviews, live chat, referrals, analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for coaches booking 1:1 or group discovery calls",
      },
      {
        capability:
          "Custom availability, appointment payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "Ideal for coaches offering evening/weekend slots and rich updates",
      },
    ],
    launchSteps: [
      {
        title: "Set up your free coaching bio in 2 minutes",
        description:
          "Claim your getat.me handle, add your coaching tagline, and link your flagship program plus top social channels.",
      },
      {
        title: "Activate Pro bookings, reviews, and live chat",
        description:
          "Turn on native appointment booking so followers can grab an intro call immediately after reading client reviews.",
      },
      {
        title: "Track what converts and refine weekly",
        description:
          "Use Pro's 30-day daily analytics breakdown to see which links earn clicks and promote your highest-performing coaching offer.",
      },
    ],
    faqs: [
      {
        question: "Why do coaches pick GetAt.Me over trial-only creator storefronts?",
        answer: `GetAt.Me offers a permanent Free plan and prices Pro at ${PRO_PRICE_LABEL} while including concierge custom domain setup, client reviews, live messaging, and native bookings without forcing an upfront paid storefront commitment.`,
      },
      {
        question: "Can coaches offer weekend or evening booking slots?",
        answer: `Pro includes default Monday–Friday 9–5 booking availability; upgrading to ProMax (${PROMAX_PRICE_LABEL}) unlocks custom days and hours so you can open evenings or weekends.`,
      },
      {
        question: "How can coaches accept coaching deposits or tips right away?",
        answer: `On Free, add outbound links to your PayPal, Venmo, Cash App, Buy Me a Coffee, or Stripe checkout link using GetAt.Me's ${LINK_TEMPLATE_COUNT} link templates. On ProMax, you can also configure appointment payment settings directly.`,
      },
    ],
    relatedComparisonSlugs: ["stan-store", "beacons", "linktree"],
    relatedUseCaseSlugs: ["consultants", "creators"],
    relatedTemplateSlugs: ["consultant-booking-page", "creator-media-kit-bio"],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "freelancers",
    path: "/use-cases/freelancers",
    source: "use_case_freelancers",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Freelancers & Creatives",
    description: `Unite your portfolio, client reviews, live chat, bookings, and custom domain on one GetAt.Me page. Start free or Pro (${PLAN_CATALOG.pro.price.annual}).`,
    eyebrow: "Use Case · Freelancers & Creatives",
    h1: "One Branded Portfolio & Client-Intake Hub for Freelancers",
    lead: `Designers, developers, videographers, and writers lose leads when portfolio links, testimonials, and inquiry forms live on separate sites. GetAt.Me combines them cleanly — start Free forever and add Pro (${PRO_PRICE_LABEL}) for bookings, reviews, chat, and your custom domain.`,
    audienceName: "Freelancers & Creatives",
    shortSummary:
      "Showcase portfolio links in collapsible sections, display client testimonials, chat with leads, and book project scoping calls.",
    problemStatement:
      "Maintaining a full custom website every time you ship a new project wastes billable hours, while a basic link tree looks generic and fails to capture client inquiries.",
    outcomeHeadline: "Update your portfolio in seconds and capture leads immediately",
    outcomeBody:
      "Organize case studies, GitHub/Dribbble/Behance profiles, and service packages with drag-and-drop links and collapsible sections, backed by client reviews, live chat, and booking requests.",
    featureHighlights: [
      {
        title: "Collapsible sections & drag-and-drop link order",
        description:
          "Group Featured Work, Services, and Socials cleanly and reorder your top case study in seconds.",
        tier: "free",
      },
      {
        title: `${THEME_COUNT} curated dark-mode developer & design themes`,
        description:
          "Pick from Mocha, One, Tokyo, Dracula, Monokai, Rosepine, Frappe, Macchiato, or Tomorrow plus your own cover photo.",
        tier: "free",
      },
      {
        title: "Project-scoping booking form & live chat",
        description:
          "Let potential clients book a scoping call or message you directly from your portfolio page on Pro.",
        tier: "pro",
      },
      {
        title: "Client ratings & testimonials",
        description:
          "Pair every service link with verified client feedback so agencies and founders trust you faster.",
        tier: "pro",
      },
      {
        title: "Custom domain via concierge DNS setup",
        description:
          "Present your portfolio hub at yourname.com or work.yourname.com with concierge setup included on Pro.",
        tier: "pro",
      },
      {
        title: "Rich media posts & badge applications",
        description:
          "Publish visual project write-ups and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Portfolio handle, ${THEME_COUNT} themes, cover branding & core links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max)`,
      },
      {
        capability: "Unlimited case studies, repos & press links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links organized with drag-and-drop ordering & collapsible sections",
      },
      {
        capability: "Scoping bookings, reviews, live chat, referrals, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for solo freelancers turning visitors into booked projects",
      },
      {
        capability: "Rich media posts, custom availability, payment settings & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For freelancers publishing project posts and custom booking hours",
      },
    ],
    launchSteps: [
      {
        title: "Pick a studio-grade theme for free",
        description:
          "Create your free page and select One, Tokyo, or Monokai to give your portfolio an intentional dark-mode look.",
      },
      {
        title: "Add your top projects and contact paths",
        description: `Drop in your best case studies, LinkedIn/GitHub/portfolio URLs, and email/phone templates from the ${LINK_TEMPLATE_COUNT} built-in link templates.`,
      },
      {
        title: "Turn on Pro reviews, live messaging, and custom domain",
        description:
          "Upgrade to Pro to capture scoping-call bookings, showcase client reviews, and connect your personal domain.",
      },
    ],
    faqs: [
      {
        question: "Can freelancers use GetAt.Me instead of maintaining a Carrd or WordPress site?",
        answer: `Yes. GetAt.Me gives you a fast mobile-first hub with ${THEME_COUNT} built-in themes, collapsible link sections, native booking requests, live messaging, client testimonials, and concierge custom domain setup without managing plugins or responsive CSS.`,
      },
      {
        question: "How many portfolio links can I add on the Free plan?",
        answer: `Free includes ${FREE_LINK_LIMIT} base links plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus link slots when friends join with your invite link (${FREE_MAX_LINKS} max). For unlimited portfolio links, ${PLAN_CATALOG.premium.name} starts at ${PREMIUM_PRICE_LABEL}.`,
      },
      {
        question: "Can I publish project updates or visual showcases on my GetAt.Me page?",
        answer: `Yes. ProMax (${PROMAX_PRICE_LABEL}) includes rich media posts so you can share project launches and announcements alongside your links and booking widget.`,
      },
    ],
    relatedComparisonSlugs: ["carrd", "linktree", "bio-link"],
    relatedUseCaseSlugs: ["consultants", "creators"],
    relatedTemplateSlugs: ["freelancer-portfolio-hub", "consultant-booking-page"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "creators",
    path: "/use-cases/creators",
    source: "use_case_creators",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Creators & Influencers",
    description: `Go beyond a generic link list with ${THEME_COUNT} built-in themes, ${LINK_TEMPLATE_COUNT} social & music link templates, 30-day click analytics, custom domains, and live chat.`,
    eyebrow: "Use Case · Creators & Influencers",
    h1: "A Creator Link-in-Bio Built for Real Audience Connection",
    lead: `Your bio link appears on every YouTube video, TikTok, Instagram Reel, and podcast episode. Launch Free forever with ${THEME_COUNT} themes and ${LINK_TEMPLATE_COUNT} templates, then unlock unlimited links, 30-day click trends, live chat, sponsor booking requests, and your custom domain on Pro (${PRO_PRICE_LABEL}).`,
    audienceName: "Creators & Influencers",
    shortSummary:
      "Unite social channels, sponsorships, tip links, 30-day click analytics, live chat, and a branded custom domain.",
    problemStatement:
      "Most creator bio pages look identical, lock custom domains behind high tiers or refuse them altogether, and give brands no easy way to reach out or book a collab call.",
    outcomeHeadline: "Stand out visually and see which links actually perform",
    outcomeBody:
      "Launch fast with built-in social, music, and tip-jar link templates, schedule time-sensitive drops, measure 30-day click trends on Pro, and capture brand or audience inquiries right on your page.",
    featureHighlights: [
      {
        title: `${LINK_TEMPLATE_COUNT} one-click Social, Music & Payment link templates`,
        description:
          "Quickly add Instagram, TikTok, YouTube, X, Threads, Spotify, Apple Music, SoundCloud, Bandcamp, Venmo, Cash App, PayPal, and Buy Me a Coffee.",
        tier: "free",
      },
      {
        title: "Scheduled links for drops & launches",
        description:
          "Set publish and unpublish timestamps so limited merch drops, videos, or sponsor promos appear automatically.",
        tier: "free",
      },
      {
        title: "Unlimited links starting at Premium",
        description: `Remove the ${FREE_LINK_LIMIT}-link cap for ${PREMIUM_PRICE_LABEL} or jump straight to Pro (${PRO_PRICE_LABEL}) for analytics and branding.`,
        tier: "premium",
      },
      {
        title: "30-day trends & daily click breakdown",
        description:
          "Track daily profile views and link clicks on Pro so you know which channels and offers drive real action.",
        tier: "pro",
      },
      {
        title: "Brand-inquiry bookings, live chat & custom domain",
        description:
          "Let sponsors or collaborators book a call, message you directly, and visit yourname.com via concierge DNS setup on Pro.",
        tier: "pro",
      },
      {
        title: "Rich media posts & Verified badge applications",
        description:
          "Share announcements directly on your hub and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Creator handle, ${THEME_COUNT} themes, scheduled links & ${LINK_TEMPLATE_COUNT} link templates`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic totals`,
      },
      {
        capability: "Unlimited affiliate, social, music & merch links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links with drag-and-drop ordering & collapsible sections",
      },
      {
        capability: "30-day analytics, sponsor bookings, live chat, reviews, referrals & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for creators growing brand partnerships and audience retention",
      },
      {
        capability: "Rich media posts, custom schedules, payment settings & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For creator businesses publishing rich updates and paid booking rates",
      },
    ],
    launchSteps: [
      {
        title: "Claim your creator handle and theme free",
        description:
          "Sign up free, pick Dracula, Frappe, or Rosepine, and upload your cover banner in under 2 minutes.",
      },
      {
        title: "Add social, music, and supporter links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} templates to drop in your YouTube, TikTok, Spotify, and tip-jar links with optional launch scheduling.`,
      },
      {
        title: "Upgrade to Pro for 30-day analytics and custom domain",
        description:
          "Measure daily click trends, capture brand collab bookings, and connect your own domain with concierge DNS setup.",
      },
    ],
    faqs: [
      {
        question: "Can creators unlock extra free links without upgrading immediately?",
        answer: `Yes. Every Free account starts with ${FREE_LINK_LIMIT} base links and can unlock +1 bonus link slot per qualified friend invite (up to +${MAX_REFERRAL_BONUS_LINKS} bonus slots, ${FREE_MAX_LINKS} links total). Unlimited links start on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
      },
      {
        question: "Does GetAt.Me support music platforms for artists and podcasters?",
        answer:
          "Yes. Built-in one-click templates cover Spotify, Apple Music, SoundCloud, and Bandcamp alongside YouTube, Instagram, TikTok, X, Threads, and tip-jar payment links.",
      },
      {
        question: "Does GetAt.Me take a percentage fee on creator tip or merch links?",
        answer:
          "No. Outbound links to Buy Me a Coffee, Venmo, Cash App, PayPal, or your merch store carry zero GetAt.Me platform fees.",
      },
    ],
    relatedComparisonSlugs: ["beacons", "linktree", "bio-link"],
    relatedUseCaseSlugs: ["freelancers", "coaches"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "local-businesses",
    path: "/use-cases/local-businesses",
    source: "use_case_local_businesses",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Local & Service Businesses",
    description:
      "Turn Instagram bios, QR codes, and Maps clicks into booked local appointments, customer reviews, and referrals with GetAt.Me Pro.",
    eyebrow: "Use Case · Local & Service Businesses",
    h1: "Turn Local QR Codes & Social Bios Into Booked Appointments",
    lead: `Salons, barbers, studios, photographers, home-service pros, and trainers need more than an Instagram link list. GetAt.Me pairs QR code sharing, Maps/phone/email link templates, native appointment bookings, customer reviews, and live chat starting Free forever and Pro (${PRO_PRICE_LABEL}).`,
    audienceName: "Local & Service Businesses",
    shortSummary:
      "Bridge in-person QR codes and social bios to native appointment bookings, customer ratings, referrals, and live chat.",
    problemStatement:
      "Local customers scan a counter QR code or tap your Instagram bio ready to book, check hours, or read reviews — and bounce when they hit a broken mobile site or a dead link list.",
    outcomeHeadline: "One fast mobile page for bookings, reviews, directions, and chat",
    outcomeBody:
      "Put directions, tap-to-call phone, booking requests, real customer reviews, and live chat in a single thumb-friendly hub that prints cleanly as a QR code on cards, flyers, and checkout counters.",
    featureHighlights: [
      {
        title: "Built-in QR code sharing for print & signage",
        description:
          "Share your GetAt.Me page QR code on business cards, receipts, yard signs, and front-desk displays right on Free.",
        tier: "free",
      },
      {
        title: "One-click Location, Phone & Email templates",
        description:
          "Add Google Maps directions, tap-to-call phone numbers, and email links using built-in Business templates.",
        tier: "free",
      },
      {
        title: "Native appointment booking form",
        description:
          "Accept appointment requests directly from your mobile hub with owner .ics calendar export on Pro and custom shop hours on ProMax.",
        tier: "pro",
      },
      {
        title: "Customer ratings & reviews right on your page",
        description:
          "Display local client reviews prominently so first-time visitors book with confidence.",
        tier: "pro",
      },
      {
        title: "Live visitor messaging & local referrals",
        description:
          "Answer quick availability or service questions in real time and cross-refer trusted neighborhood partners on Pro.",
        tier: "pro",
      },
      {
        title: "Concierge custom domain setup",
        description:
          "Use your local business domain (book.yourshop.com or yourshop.com) with hands-on DNS setup on Pro.",
        tier: "pro",
      },
    ],
    tierMappingRows: [
      {
        capability: `QR code, Directions/Phone/Email links, ${THEME_COUNT} themes & core links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max)`,
      },
      {
        capability: "Unlimited service menus, galleries & social links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links organized in clean collapsible sections",
      },
      {
        capability:
          "Appointment booking, customer reviews, live chat, referrals, analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for local service pros booking weekly appointments",
      },
      {
        capability:
          "Custom shop hours, appointment payment settings, rich updates & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For businesses needing weekend/evening booking hours and pricing display",
      },
    ],
    launchSteps: [
      {
        title: "Create your local business page free",
        description:
          "Claim getat.me/yourbusiness, upload your storefront or logo cover photo, and add Maps directions, phone, and website links.",
      },
      {
        title: "Turn on Pro bookings, reviews, and live chat",
        description:
          "Let nearby prospects book appointments, read local customer ratings, and message questions directly from Instagram or QR scans.",
      },
      {
        title: "Print your QR code and connect your custom domain",
        description:
          "Place your QR code on counters and business cards and request concierge custom domain setup from your Pro dashboard.",
      },
    ],
    faqs: [
      {
        question: "How do local businesses use GetAt.Me offline?",
        answer:
          "Every GetAt.Me profile includes QR code sharing so you can put your page on business cards, counter tents, flyers, and vehicles — taking walk-in or referral prospects straight to your booking form and reviews.",
      },
      {
        question: "Can a salon or trainer set Saturday and evening booking hours?",
        answer: `Yes. Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9–5 booking slots, and ProMax (${PROMAX_PRICE_LABEL}) unlocks custom availability schedules for evenings and weekends.`,
      },
      {
        question: "Do I need technical skills to connect my business domain?",
        answer:
          "No. Pro and ProMax include concierge custom domain DNS setup — just enter your domain in your dashboard and our team guides the connection.",
      },
    ],
    relatedComparisonSlugs: ["carrd", "linktree", "stan-store"],
    relatedUseCaseSlugs: ["consultants", "freelancers"],
    relatedTemplateSlugs: ["consultant-booking-page", "freelancer-portfolio-hub"],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
] as const;

const USE_CASE_BY_SLUG: ReadonlyMap<string, UseCasePageData> = new Map(
  USE_CASE_PAGES.map((page) => [page.slug, page]),
);

export function getUseCaseBySlug(slug: string): UseCasePageData | null {
  return USE_CASE_BY_SLUG.get(slug) ?? null;
}

export function getUseCaseSummaries(slugs: readonly UseCaseSlug[]): UseCasePageData[] {
  const results: UseCasePageData[] = [];
  for (const slug of slugs) {
    const match = USE_CASE_BY_SLUG.get(slug);
    if (match) results.push(match);
  }
  return results;
}
