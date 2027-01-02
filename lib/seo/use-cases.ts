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
    relatedComparisonSlugs: [
      "linktree",
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "zaap",
      "pensight",
      "stan-store",
      "carrd",
    ],
    relatedUseCaseSlugs: [
      "coaches",
      "freelancers",
      "home-and-design-pros",
      "educators-and-tutors",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
    ],
    relatedTemplateSlugs: [
      "consultant-booking-page",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "real-estate-agent-bio-hub",
      "interior-designer-staging-booking-bio",
      "freelancer-portfolio-hub",
    ],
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
    relatedComparisonSlugs: [
      "zaap",
      "pensight",
      "stan-store",
      "pillar",
      "snipfeed",
      "shorby",
      "taplink",
    ],
    relatedUseCaseSlugs: [
      "fitness-and-wellness-coaches",
      "educators-and-tutors",
      "pet-and-animal-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "consultants",
      "creators",
    ],
    relatedTemplateSlugs: [
      "coach-discovery-call-bio",
      "tutor-music-teacher-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "fitness-trainer-booking-bio",
      "insurance-broker-financial-advisor-bio",
    ],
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
    relatedComparisonSlugs: [
      "liinks",
      "allmylinks",
      "direct-me",
      "hopp",
      "solo-to",
      "bio-site",
      "komi",
      "carrd",
      "milkshake",
      "bento",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "consultants",
      "bookkeepers-and-tax-pros",
      "creators",
      "beauty-and-grooming-pros",
      "event-and-wedding-pros",
      "home-and-design-pros",
      "pet-and-animal-pros",
      "auto-and-mobile-pros",
      "trades-and-home-service-pros",
    ],
    relatedTemplateSlugs: [
      "freelancer-portfolio-hub",
      "bookkeeper-tax-prep-cpa-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "interior-designer-staging-booking-bio",
      "personal-chef-catering-booking-bio",
      "photographer-booking-portfolio",
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "esthetician-medspa-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "barber-shop-booking-bio",
      "tattoo-artist-booking-bio",
      "consultant-booking-page",
    ],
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
    relatedComparisonSlugs: [
      "beacons",
      "bitly",
      "flowcode",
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
      "bio-site",
      "hoo-be",
      "lnk-bio",
      "tap-bio",
      "koji",
      "milkshake",
      "linktree",
      "bio-link",
    ],
    relatedUseCaseSlugs: [
      "musicians-and-artists",
      "podcasters-and-newsletter-writers",
      "freelancers",
      "auto-and-mobile-pros",
    ],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "photographer-booking-portfolio",
      "musician-artist-epk",
    ],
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
      "liinks",
      "allmylinks",
      "hopp",
      "bio-site",
      "taplink",
      "shorby",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "beauty-and-grooming-pros",
      "event-and-wedding-pros",
      "fitness-and-wellness-coaches",
      "home-and-design-pros",
      "educators-and-tutors",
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
      "consultants",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "local-service-booking-hub",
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
      "personal-chef-catering-booking-bio",
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "esthetician-medspa-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "barber-shop-booking-bio",
      "hair-stylist-salon-booking-bio",
      "tattoo-artist-booking-bio",
      "dj-event-booking-bio",
      "real-estate-agent-bio-hub",
      "fitness-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "musicians-and-artists",
    path: "/use-cases/musicians-and-artists",
    source: "use_case_musicians_and_artists",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Musicians & Artists",
    description:
      "Unite Spotify, Apple Music, SoundCloud, and Bandcamp links with merch QR codes, gig bookings, analytics, and custom domains on GetAt.Me.",
    eyebrow: "Use Case · Musicians & Artists",
    h1: "One Streaming & Booking EPK Hub for Musicians & Artists",
    lead: `Turn listeners and live crowds into loyal fans and booked shows. Launch Free forever with built-in Spotify, Apple Music, SoundCloud, and Bandcamp link templates, scheduled release drops, and merch-table QR codes — then add Pro (${PRO_PRICE_LABEL}) for gig booking inquiries, 30-day click analytics, and a custom artist domain.`,
    audienceName: "Musicians & Artists",
    shortSummary:
      "Unite Spotify, Apple Music, SoundCloud, and Bandcamp links with release scheduling, merch-table QR codes, and promoter gig bookings.",
    problemStatement:
      "Fans bouncing between social profiles, merch tables, and streaming apps miss new releases, while venues and promoters have no simple place to view your EPK links and request a booking.",
    outcomeHeadline: "Every streaming link, merch QR scan, and booking request on one stage",
    outcomeBody:
      "Lead with album artwork and Rosepine or Monokai dark themes, drop in one-click Music and supporter Payment link templates, schedule release-day links ahead of time, and capture promoter booking inquiries on Pro.",
    featureHighlights: [
      {
        title: "Built-in Music & YouTube link templates",
        description:
          "Add Spotify, Apple Music, SoundCloud, Bandcamp, YouTube, Instagram, and TikTok links in seconds from the built-in template picker.",
        tier: "free",
      },
      {
        title: "Release-day link scheduling & merch-table QR code",
        description:
          "Set publish and unpublish windows for new singles or ticket drops and share your built-in QR code on vinyl inserts, flyers, and merch tables.",
        tier: "free",
      },
      {
        title: "Unlimited tour dates, merch & supporter links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited collapsible sections starting on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), including outbound Venmo, Cash App, PayPal, and Buy Me a Coffee links.`,
        tier: "premium",
      },
      {
        title: "Promoter booking form & live messaging",
        description:
          "Capture venue, festival, and press booking requests directly on your EPK with owner .ics calendar export and live visitor chat on Pro.",
        tier: "pro",
      },
      {
        title: "30-day release analytics & artist custom domain",
        description:
          "See daily profile views and streaming-link clicks over 30 days and serve your EPK on yourband.example via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Rich tour announcements & badge applications",
        description:
          "Publish visual tour updates, set custom booking availability and appointment payment settings, and apply for Verified & Vetted badges on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Artist handle, ${THEME_COUNT} themes, cover art, QR sharing, scheduled drops & Music templates`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic totals`,
      },
      {
        capability: "Unlimited streaming, tour ticket, merch & tip-jar links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links with drag-and-drop ordering & collapsible sections",
      },
      {
        capability: "Gig booking form, 30-day click analytics, reviews, live chat & custom domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for touring artists and active release campaigns",
      },
      {
        capability:
          "Rich media tour posts, custom schedules, payment settings & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For established acts publishing rich visual updates and custom availability",
      },
    ],
    launchSteps: [
      {
        title: "Claim your artist handle free and upload release artwork",
        description:
          "Create your free account in under 2 minutes, upload album cover art, and apply Rosepine, Monokai, or Dracula from the built-in dark themes.",
      },
      {
        title: "Drop in Spotify, Apple Music, SoundCloud & Bandcamp templates",
        description:
          "Use GetAt.Me's built-in Music and Payment link templates, schedule upcoming single links, and download your QR code for live shows.",
      },
      {
        title: "Turn on Pro gig bookings, release analytics, and your artist domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to track 30-day click trends across platforms, capture venue booking requests, and connect your domain via concierge DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How do musicians set up a free streaming hub and QR code on GetAt.Me?",
        answer: `Claim your handle on the permanent Free plan, pick any of the ${THEME_COUNT} built-in dark themes, add your top streaming links with one-click Spotify, Apple Music, SoundCloud, and Bandcamp templates (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites), and print your built-in QR code for merch tables and flyers.`,
      },
      {
        question: "Does GetAt.Me embed an audio player or take a cut of merch and tip links?",
        answer:
          "GetAt.Me keeps pages fast by linking directly to your official Spotify, Apple Music, SoundCloud, Bandcamp, merch store, Venmo, Cash App, PayPal, or Buy Me a Coffee URLs with zero GetAt.Me commission on outbound clicks.",
      },
      {
        question: "What does GetAt.Me Pro add for touring musicians and independent artists?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) unlocks unlimited tour and catalog links, 30-day daily click analytics to compare streaming platforms, a native booking request form with owner .ics calendar export, fan/venue reviews, live messaging, and concierge custom domain setup.`,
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
      "creators",
      "podcasters-and-newsletter-writers",
      "event-and-wedding-pros",
      "educators-and-tutors",
    ],
    relatedTemplateSlugs: [
      "musician-artist-epk",
      "tutor-music-teacher-booking-bio",
      "dj-event-booking-bio",
      "creator-media-kit-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "podcasters-and-newsletter-writers",
    path: "/use-cases/podcasters-and-newsletter-writers",
    source: "use_case_podcasters_and_newsletters",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Podcasters & Newsletters",
    description:
      "Unite podcast, newsletter, and YouTube links with scheduled drops, sponsor bookings, reviews, 30-day analytics, and custom domains on GetAt.Me.",
    eyebrow: "Use Case · Podcasters & Writers",
    h1: "A Sponsor-Ready Bio Hub for Podcasters & Newsletter Writers",
    lead: `Send listeners and readers from show notes, guest appearances, and social clips to one focused hub. Start Free forever with scheduled episode and issue links, ${THEME_COUNT} dark themes, and outbound audio/newsletter URLs — then unlock Pro (${PRO_PRICE_LABEL}) for sponsor discovery-call bookings, listener and partner reviews, 30-day click analytics, and a custom domain.`,
    audienceName: "Podcasters & Newsletter Writers",
    shortSummary:
      "Pair scheduled episode and newsletter links with sponsor booking requests, audience reviews, 30-day click analytics, and a custom domain.",
    problemStatement:
      "Audience members hearing your show URL or reading an issue snippet drop off when episode links, newsletter sign-up pages, and sponsor inquiry contacts live across scattered tabs.",
    outcomeHeadline: "One memorable URL for every episode drop, newsletter link, and sponsor pitch",
    outcomeBody:
      "Organize listen links, newsletter archives, and supporter tip links with drag-and-drop order and publish windows, prove link performance with 30-day click trends, and capture guest or sponsor calls natively on Pro.",
    featureHighlights: [
      {
        title: "Scheduled links for episode & issue drops",
        description:
          "Set publish and unpublish timestamps so new episodes, featured essays, and time-limited sponsor promos go live automatically.",
        tier: "free",
      },
      {
        title: "Fast outbound audio, newsletter & supporter links",
        description: `Drop in Spotify, Apple Music, SoundCloud, YouTube, Website, Email, and Buy Me a Coffee / PayPal / Venmo / Cash App templates from GetAt.Me's ${LINK_TEMPLATE_COUNT} built-in link templates.`,
        tier: "free",
      },
      {
        title: "Unlimited back-catalog & sponsor sections",
        description: `Move beyond ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited collapsible sections for top episodes, archives, and partner offers on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}).`,
        tier: "premium",
      },
      {
        title: "Native guest & sponsor booking form",
        description:
          "Let podcast guests and brand sponsors book a 30-minute intro call directly on your hub with owner .ics calendar export and live visitor chat on Pro.",
        tier: "pro",
      },
      {
        title: "Reader/sponsor reviews, 30-day analytics & custom domain",
        description:
          "Showcase ratings and testimonials, measure daily profile views and link clicks over 30 days, and run on yourshow.example via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Custom recording hours, payment settings & rich posts",
        description:
          "Unlock custom weekly booking availability, appointment payment settings, rich media episode notes, and Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Show handle, ${THEME_COUNT} themes, scheduled drop links, QR code & core links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic totals`,
      },
      {
        capability: "Unlimited episode, archive, newsletter & affiliate links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details: "Unlimited links with drag-and-drop ordering & collapsible sections",
      },
      {
        capability: "Sponsor/guest bookings, reviews, live chat, 30-day analytics & custom domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details: "Recommended for active shows and publications booking sponsors or guests",
      },
      {
        capability: "Custom booking hours, payment settings, rich media posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details: "For creator media brands running custom schedules and visual announcements",
      },
    ],
    launchSteps: [
      {
        title: "Claim your show or publication handle free",
        description:
          "Pick a clean getat.me URL you can read aloud on air, choose a readable dark theme like Tokyo, Tomorrow, or Dracula, and add your cover art.",
      },
      {
        title: "Add listen, newsletter, and supporter links with drop schedules",
        description:
          "Use Website, Spotify, YouTube, Email, and supporter Payment templates to link your podcast feeds and newsletter landing page, scheduling seasonal drops as needed.",
      },
      {
        title: "Activate Pro for sponsor bookings, reviews, and 30-day click data",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture sponsor and guest intro calls, display social proof reviews, track 30-day click trends, and connect your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How do newsletter writers and podcasters link their publication or feed on GetAt.Me?",
        answer:
          "Use the built-in Website, Spotify, Apple Music, SoundCloud, YouTube, and Email link templates to point listeners and readers straight to your podcast episodes, newsletter sign-up page, and sponsor media kit — plus optional publish/unpublish link scheduling for timely drops.",
      },
      {
        question:
          "Can podcast guests and sponsors schedule intro calls directly on my GetAt.Me page?",
        answer: `Yes. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking request form with owner .ics calendar export (default Mon–Fri 9–5, or custom weekly recording hours on ProMax) alongside live visitor messaging and client/sponsor reviews.`,
      },
      {
        question: "Does GetAt.Me run a built-in email newsletter server or auto-sync RSS episodes?",
        answer:
          "No. Keep your existing podcast host and newsletter platform — GetAt.Me acts as your fast, high-converting destination hub with scheduled drop links, 30-day click analytics on Pro, and concierge custom domain setup.",
      },
    ],
    relatedComparisonSlugs: ["later-linkinbio", "beacons", "linktree"],
    relatedUseCaseSlugs: ["creators", "musicians-and-artists"],
    relatedTemplateSlugs: ["podcast-newsletter-bio", "creator-media-kit-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "beauty-and-grooming-pros",
    path: "/use-cases/beauty-and-grooming-pros",
    source: "use_case_beauty_and_grooming_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Beauty & Grooming Pros",
    description:
      "Turn Instagram transformations and station QR codes into booked chairs and studio visits for salons, barbers, lash, med-spa, tattoo & massage pros.",
    eyebrow: "Use Case · Beauty & Grooming",
    h1: "A Booking Bio Hub Built for Beauty, Grooming & Wellness Pros",
    lead: `Hair stylists, barbers, nail techs, lash artists, estheticians, tattoo artists, and licensed massage therapists live on visual social proof and repeat referrals. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service menus and deposit/aftercare policies, scheduled squeeze-in openings, and printable mirror QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation or chair bookings, native client star ratings & written testimonials, studio partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Beauty & Grooming Pros",
    shortSummary:
      "Unite salon, barber, nail, lash, med-spa, tattoo, and wellness menus with station QR codes, native 30-min bookings, star ratings & live chat.",
    problemStatement:
      "Clients watching your fade reel, lash set, color reveal, or studio tour drop off when service menus, deposit rules, aftercare prep, and booking links are buried across scattered DMs and slow link pages.",
    outcomeHeadline: "One dark-mode booking bio for every chair, studio room, and mirror QR card",
    outcomeBody:
      "Put your specialty portfolio, collapsible service menu, deposit and cancellation rules, native 30-minute consultation or chair bookings, client star ratings, and live Q&A chat on one fast mobile URL — while linking out to dedicated multi-hour salon schedulers or clinical intake portals with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable mirror, station & treatment-room QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Rosepine, Monokai, Macchiato, Dracula, and more) so walk-in clients and seated guests rebook or leave feedback straight from your mirror or front desk.`,
        tier: "free",
      },
      {
        title: "Collapsible service menus, policies & scheduled squeeze-ins",
        description: `Group cut, color, nail, lash, facial, flash-tattoo, or bodywork menus alongside deposit, aftercare, and arrival/cancellation rules — plus scheduled publish/unpublish windows for same-day chair openings or seasonal gift-card promos using GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited menu sections & zero-commission outbound links",
        description: `Expand beyond ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to Venmo, Cash App, PayPal, outbound gift-certificate checkouts, external salon calendars, or dedicated med-spa/bodywork intake portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute chair & consultation booking form",
        description:
          "Capture 30-minute haircuts, color consults, skin/lash consults, tattoo consultations, or new-client wellness intros right on your bio page (default Mon–Fri 9–5) with owner .ics calendar export on Pro — keeping health waivers and protected health information (PHI) on your external clinical portal.",
        tier: "pro",
      },
      {
        title: "Client star ratings, studio referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials next to your menu, cross-refer trusted neighborhood stylists, barbers, lash techs, estheticians, and bodyworkers, answer general booking questions in live chat (never collecting medical records), track 30-day clicks, and connect your domain (such as beauty-booking.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & weekend hours, payment settings & badges",
        description:
          "Unlock custom weekly evening and Saturday/Sunday booking schedules, appointment payment settings, rich visual transformation posts, and Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Studio handle, ${THEME_COUNT} dark themes, station QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability: "Unlimited service menus, aftercare guides, deposit & external booking links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound booking or payment URLs",
      },
      {
        capability:
          "Native 30-min bookings, client star ratings, partner referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent beauty, grooming & wellness pros booking weekly clients",
      },
      {
        capability:
          "Custom evening/weekend booking hours, appointment payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy chairs and boutique studios needing custom schedules & rich visual posts",
      },
    ],
    launchSteps: [
      {
        title: "Claim your studio handle free and pick your vertical theme",
        description:
          "Choose Rosepine for salons, lash studios, or med-spas, Monokai for barbershops, Dracula for tattoo studios, or Macchiato for massage & bodywork — then upload your cover banner and print your station QR code.",
      },
      {
        title: "Organize menus, policies, deposits & external booking links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} templates to pair Maps directions, tap-to-call phone, deposit/aftercare policies, zero-commission Venmo/Cash App links, and any dedicated multi-hour salon or clinical intake portal — plus scheduled links for flash drops or same-day openings.`,
      },
      {
        title: "Turn on Pro 30-min bookings, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute consultation or chair requests with .ics export, feature native client star ratings, cross-refer local beauty pros, answer general service questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can beauty, grooming, and wellness pros link existing salon schedulers or deposit apps with zero fees?",
        answer:
          "Yes. Outbound links to dedicated multi-hour salon booking calendars, Venmo, Cash App, PayPal, outbound gift-certificate pages, or retail shops carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute consultation/chair booking requests with owner .ics export right on your bio page.",
      },
      {
        question:
          "How should estheticians and massage therapists keep health intake forms separate from GetAt.Me?",
        answer:
          "Keep GetAt.Me's native 30-minute booking form and live visitor chat strictly for general appointment scheduling, hours, and service questions — never for collecting protected health information (PHI), medical histories, or signed health/liability waivers. Link directly to your dedicated clinical intake or EHR waiver portal inside your collapsible New-Client section with zero commission.",
      },
      {
        question:
          "Can independent stylists, barbers, and studios open evening or weekend booking hours on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, studio partner referrals, live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and Saturday/Sunday booking schedules, appointment payment settings, rich visual posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["bio-site", "milkshake", "zaap", "linktree"],
    relatedUseCaseSlugs: [
      "fitness-and-wellness-coaches",
      "pet-and-animal-pros",
      "local-businesses",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "hair-stylist-salon-booking-bio",
      "barber-shop-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "esthetician-medspa-booking-bio",
      "tattoo-artist-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "pet-groomer-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "event-and-wedding-pros",
    path: "/use-cases/event-and-wedding-pros",
    source: "use_case_event_and_wedding_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Event & Wedding Pros",
    description:
      "Turn bridal-expo QR scans, seasonal lookbooks, and venue referrals into booked consultations for wedding planners, florists, DJs & photo pros.",
    eyebrow: "Use Case · Events & Weddings",
    h1: "A Booking Bio Hub Built for Event & Wedding Pros",
    lead: `Wedding planners, floral designers, event photographers, and live DJs win bookings through visual portfolios, seasonal availability, and trusted vendor referrals. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible package and preferred-venue sections, scheduled peak-season inquiry links, and printable bridal-expo QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute consultation bookings, native client star ratings & written testimonials, vendor partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Event & Wedding Pros",
    shortSummary:
      "Unite wedding planner, florist, photographer, and DJ portfolios with expo QR cards, 30-min consult bookings, star ratings & partner referrals.",
    problemStatement:
      "Engaged couples and corporate event organizers lose momentum when portfolios, seasonal lookbooks, live mixes, vendor guides, and booking links are scattered across Instagram DMs, PDFs, and slow directories.",
    outcomeHeadline:
      "One editorial booking bio for every bridal expo, venue tour, and social profile",
    outcomeBody:
      "Put your signature wedding portfolio, seasonal floral lookbook, live DJ mixes, preferred venue collaborations, native 30-minute consultation requests, native client star ratings, and live availability chat on one fast URL — while linking out to dedicated gallery proofing, proposal CRMs, or retainer links with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable bridal-expo, booth & showcase QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Rosepine, Mocha, Macchiato, Tokyo, Dracula, and more) so couples and venue coordinators scan straight to your portfolio, packages, and booking form.`,
        tier: "free",
      },
      {
        title: "Collapsible package guides, venue lists & seasonal drops",
        description: `Group wedding planning tiers, floral packages, shoot guides, DJ EPKs, and delivery or setup FAQs into collapsible sections — plus scheduled publish/unpublish windows for peak-season booking openings or holiday mini-sessions using GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited portfolios, mixes & zero-commission retainer links",
        description: `Expand beyond ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to Pixieset galleries, SoundCloud mixes, external wedding questionnaires, proposal CRMs, Venmo, or PayPal with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute couple & event consultation booking",
        description:
          "Capture 30-minute wedding planning, floral styling, photography, or DJ event discovery calls right on your bio page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client star ratings, vendor partner referrals & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from past couples and hosts, cross-refer trusted planners, florists, photographers, venues, and DJs via the client referral network, answer date questions in live visitor chat, track 30-day clicks, and connect your domain (such as event-booking.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening/weekend consult hours, payment settings & badges",
        description:
          "Unlock custom weekly evening or Sunday consultation schedules around weekend event setups, configure appointment payment settings, publish rich real-wedding recap posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Vendor handle, ${THEME_COUNT} dark themes, expo QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited lookbooks, packages, venue guides, mixes & external CRM/retainer links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound booking, gallery, or retainer URLs",
      },
      {
        capability:
          "Native 30-min consults, client star ratings, partner referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for wedding planners, florists, photographers & DJs booking weekly consultations",
      },
      {
        capability:
          "Custom evening/weekend consult hours, appointment payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy event studios needing custom schedules around weekend installs & rich visual recaps",
      },
    ],
    launchSteps: [
      {
        title: "Claim your studio handle free and pick your editorial theme",
        description:
          "Choose Rosepine or Mocha for wedding planning, Rosepine or Macchiato for floral styling, Rosepine or Tokyo for photography, or Tokyo or Dracula for live event DJs — then upload your cover banner and print your expo QR card.",
      },
      {
        title: "Organize lookbooks, packages, venue collabs & external CRM links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} templates to pair Instagram and Pinterest galleries, SoundCloud mixes, delivery/setup FAQs, preferred venue collaborations, and zero-commission external inquiry questionnaires or retainer links — plus scheduled links for seasonal openings.`,
      },
      {
        title: "Turn on Pro 30-min consults, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute couple and corporate consultation requests with .ics export, showcase native client star ratings, cross-refer local wedding pros, answer date questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can wedding planners, florists, photographers, and DJs link existing CRMs, galleries, or retainer apps with zero fees?",
        answer:
          "Yes. Outbound links to HoneyBook, Dubsado, Pixieset, SoundCloud, Venmo, Cash App, PayPal, or external multi-field wedding questionnaires carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute consultation booking requests with owner .ics calendar export directly on your bio page.",
      },
      {
        question:
          "How do event pros cross-refer preferred venues, planners, florists, photographers, and DJs on GetAt.Me?",
        answer: `Group your preferred venue collaborations and trusted vendor guides inside collapsible sections (with unlimited links on ${PLAN_CATALOG.premium.name}+), and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) to pair your built-in client/partner referral network with native client star ratings & written testimonials, live visitor chat, and concierge custom domain DNS setup.`,
      },
      {
        question:
          "Can weekend-busy wedding and event pros customize consultation hours outside Monday–Friday 9–5?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute consultation slots with owner .ics export, native client star ratings, partner referrals, live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and Sunday consultation schedules, appointment payment settings, rich visual posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["komi", "bio-site", "carrd", "linktree"],
    relatedUseCaseSlugs: ["local-businesses", "freelancers", "musicians-and-artists"],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "personal-chef-catering-booking-bio",
      "photographer-booking-portfolio",
      "dj-event-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "fitness-and-wellness-coaches",
    path: "/use-cases/fitness-and-wellness-coaches",
    source: "use_case_fitness_and_wellness_coaches",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Fitness & Wellness Coaches",
    description:
      "Turn social reels and gym QR codes into booked consults for personal trainers, wellness coaches, bodywork & holistic skincare studios.",
    eyebrow: "Use Case · Fitness & Wellness",
    h1: "A Booking Bio Hub Built for Fitness & Wellness Coaches",
    lead: `Personal trainers, strength and mobility coaches, Pilates or yoga instructors, wellness advisors, licensed massage therapists, and holistic skincare studios turn workout reels and studio QR scans into recurring clients when offers, social proof, and intro booking live in one place. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible coaching-program and modality sections, scheduled seasonal challenge windows, and printable gym or studio QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute intro consultation bookings, native client star ratings & written testimonials, local wellness partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Fitness & Wellness Coaches",
    shortSummary:
      "Unite personal training, coaching, massage, and skincare studios with gym QR cards, 30-min intro bookings, star ratings & live chat.",
    problemStatement:
      "Prospective clients watching your form tutorial, nutrition tip, or studio tour drop off when coaching packages, gym directions, external intake waivers, and intro-call booking links are scattered across Instagram DMs and generic link lists.",
    outcomeHeadline: "One fast booking bio for every gym floor, wellness room, and coaching funnel",
    outcomeBody:
      "Put your 1:1 coaching programs, modality or treatment menus, printable studio QR card, native 30-minute intro consultation booking form, native client star ratings & written testimonials, and open live Q&A chat on one URL — while linking out to your dedicated external PAR-Q, clinical intake/waiver portal, or coaching checkout with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable gym-floor, studio & treatment-room QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Monokai, Macchiato, Tomorrow, Rosepine, and more) so gym members, studio visitors, and referral prospects scan straight to your offers, ratings, and intro booking form.`,
        tier: "free",
      },
      {
        title: "Collapsible program menus, schedules & challenge drops",
        description: `Organize 1:1 training tiers, online wellness coaching, bodywork modalities, and holistic skincare menus into collapsible sections — plus scheduled publish/unpublish windows for seasonal 6-week challenges or gift-voucher promos using GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited links & zero-commission external intake portals",
        description: `Expand beyond ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to your dedicated external PAR-Q or health-waiver portal, training app, Venmo, Cash App, or PayPal with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute fitness & wellness intro call booking",
        description:
          "Capture 30-minute fitness assessments, wellness discovery calls, bodywork intros, or general skincare consults right on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping PAR-Q questionnaires, injury histories, and protected health information (PHI) strictly on your dedicated external intake portal.",
        tier: "pro",
      },
      {
        title: "Client star ratings, wellness referrals, live chat & domain",
        description:
          "Display native client star ratings & written testimonials beside your coaching offers, cross-refer local physical therapists, nutritionists, massage therapists, and estheticians via the client referral network, answer general program or parking questions in live chat (never collecting medical records or PHI), track 30-day clicks, and launch your domain (such as fit-wellness.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & weekend slots, payment settings & badges",
        description:
          "Open 6:00 AM, evening, or Saturday consultation windows with custom weekly availability, configure appointment payment settings, publish rich workout or studio announcement posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Coach handle, ${THEME_COUNT} dark themes, gym/studio QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited coaching menus, challenge promos, external PAR-Q/waiver & payment links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound coaching, waiver, or payment URLs",
      },
      {
        capability:
          "Native 30-min intro bookings, client star ratings, partner referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for in-person & hybrid trainers, wellness coaches & recovery studios booking weekly consults",
      },
      {
        capability:
          "Early-morning/weekend custom booking hours, appointment payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy coaches and boutique studios running early-morning or weekend intro windows & rich updates",
      },
    ],
    launchSteps: [
      {
        title: "Claim your studio or coach handle free and pick your theme",
        description:
          "Choose Monokai or Macchiato for personal training, Tomorrow or Macchiato for 1:1 wellness coaching, Macchiato or Frappe for massage & recovery, or Rosepine for holistic skincare — then upload your cover banner and print your gym or studio QR card.",
      },
      {
        title: "Organize offers, studio directions, external waivers & payment links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram and YouTube clips, Maps studio directions, tap-to-call phone, zero-commission Venmo/Cash App links, and your dedicated external PAR-Q or health-waiver portal — plus scheduled links for seasonal challenges.`,
      },
      {
        title: "Activate Pro 30-min intro bookings, star ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute fitness or wellness intro calls with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local wellness pros, answer general service questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should fitness trainers and wellness studios handle PAR-Q forms, injury histories, and health waivers alongside GetAt.Me?",
        answer:
          "Use GetAt.Me's native 30-minute booking form and open live visitor chat strictly for general intro-call scheduling, program details, and studio logistics — never for collecting protected health information (PHI), medical diagnoses, injury histories, PAR-Q forms, or signed liability waivers. Link straight to your dedicated external intake, PAR-Q, or clinical EHR waiver portal inside your collapsible New-Client section with zero GetAt.Me commission.",
      },
      {
        question:
          "Can trainers and wellness coaches link external training apps, multi-session calendars, or Venmo with zero fees?",
        answer:
          "Yes. Outbound links to coaching apps, 60/90-minute bodywork or training calendars, Venmo, Cash App, PayPal, or gift-certificate checkouts carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute intro consultation bookings with owner .ics calendar export directly on your hub.",
      },
      {
        question:
          "Can personal trainers and wellness practitioners open 6:00 AM, evening, or Saturday booking hours?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local wellness referrals, live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and weekend booking schedules, appointment payment settings, rich visual posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["solo-to", "shorby", "pensight", "linktree"],
    relatedUseCaseSlugs: ["coaches", "beauty-and-grooming-pros", "local-businesses"],
    relatedTemplateSlugs: [
      "fitness-trainer-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "coach-discovery-call-bio",
      "esthetician-medspa-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "home-and-design-pros",
    path: "/use-cases/home-and-design-pros",
    source: "use_case_home_and_design_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Home & Design Pros",
    description:
      "Turn open-house QR scans and room reveals into booked consults for interior designers, home stagers, real estate agents & local home pros.",
    eyebrow: "Use Case · Home & Design",
    h1: "A Booking Bio Hub Built for Home & Design Pros",
    lead: `Interior designers, home stagers, residential real estate agents, architectural and real-estate photographers, and local home-service specialists turn Instagram room reveals, yard-sign flyers, and open-house QR scans into booked walkthroughs when portfolios, proof, and scheduling live in one place. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible staging, listing, and service sections, scheduled seasonal booking windows, and printable showhouse or yard-sign QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute project and listing consultation bookings, native client star ratings & written testimonials, local trade and agent partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Home & Design Pros",
    shortSummary:
      "Unite interior design, home staging, real estate, architectural photo, and local home-service hubs with open-house QR cards & 30-min consults.",
    problemStatement:
      "Homeowners, sellers, and listing agents viewing your room reveal, twilight property shoot, or open-house flyer drop off when portfolios, active MLS links, trade moodboards, service areas, and consultation scheduling sit across disconnected tools and slow bio lists.",
    outcomeHeadline: "One branded booking bio for every open house, showhouse & property reveal",
    outcomeBody:
      "Bring your room-by-room lookbooks, active listing or architectural photo galleries, local service menu, printable open-house QR card, native 30-minute discovery consultation form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your brokerage MLS search, studio design CRM, or invoicing portal with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable open-house, yard-sign & showhouse QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Mocha, Rosepine, Tokyo, Frappe, and more) so open-house visitors, design clients, and neighbor referrals scan straight to your lookbooks, reviews, and consult form.`,
        tier: "free",
      },
      {
        title: "Collapsible packages, room lookbooks & seasonal windows",
        description: `Organize home-staging vs full-service interior packages, active listings, architectural photography tiers, and local service menus into collapsible sections — plus scheduled publish/unpublish links for quarterly design openings or open-house weekends using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited links & zero-commission external CRMs or MLS portals",
        description: `Expand beyond ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to brokerage MLS feeds, trade vendor moodboards, project questionnaires, Venmo, or invoice portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute project, staging & listing consult booking",
        description:
          "Capture 30-minute homeowner discovery calls, staging walkthrough intros, buyer/seller consultations, or property-shoot scoping calls right on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro.",
        tier: "pro",
      },
      {
        title: "Client star ratings, agent/trade referrals, live chat & domain",
        description:
          "Showcase native client star ratings & written testimonials beside your work, cross-refer trusted interior designers, listing agents, architectural photographers, and local home trades via the client referral network, answer timeline or service-radius questions in open live visitor chat, track 30-day clicks, and launch your domain (such as home-design.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & weekend walkthrough hours, payment settings & badges",
        description:
          "Open evening or Saturday/Sunday consultation windows for working homeowners and open-house traffic with custom weekly availability, configure appointment payment settings, publish rich room-reveal or listing posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Branded handle, ${THEME_COUNT} dark themes, open-house QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited lookbooks, staging & listing menus, trade moodboards, external CRM & invoice links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound brokerage, studio CRM, or retainer URLs",
      },
      {
        capability:
          "Native 30-min consult bookings, client star ratings, partner referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for interior designers, home stagers, real estate agents, property photographers & local home pros",
      },
      {
        capability:
          "Evening/weekend custom booking hours, appointment payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy studios and listing teams booking weekend walkthroughs & publishing rich room or listing reveals",
      },
    ],
    launchSteps: [
      {
        title: "Claim your studio or agent handle free and pick your theme",
        description:
          "Choose Mocha or Rosepine for interior design & home staging, Mocha or Tokyo for real estate listings, Rosepine or Tokyo for architectural photography, or Frappe for local home services — then upload your cover banner and print your open-house or yard-sign QR card.",
      },
      {
        title: "Organize lookbooks, active listings, trade links & service areas",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram and Pinterest galleries, brokerage listing portals, Google Maps service areas, tap-to-call phone, and zero-commission external project questionnaires or deposit links — plus scheduled links for quarterly availability.`,
      },
      {
        title: "Activate Pro 30-min consults, star ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute project, staging, or buyer/seller consults with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local agents, designers, photographers, and trades, answer scope questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "Can interior designers, stagers, real estate agents, and home photographers link existing MLS feeds, CRMs, or galleries with zero fees?",
        answer:
          "Yes. Outbound links to brokerage MLS/IDX search pages, Pixieset architectural photo galleries, studio design CRMs, multi-field project questionnaires, Venmo, or retainer invoicing portals carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute consultation booking requests with owner .ics calendar export directly on your hub.",
      },
      {
        question:
          "How do home and design pros cross-refer listing agents, stagers, photographers, and local trades on GetAt.Me?",
        answer: `Organize trusted trade moodboards and partner directories inside collapsible sections (with unlimited links starting on ${PLAN_CATALOG.premium.name}), and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) to pair your built-in client/partner referral network with native client star ratings & written testimonials, open live visitor chat, 30-day click analytics, and concierge custom domain DNS setup.`,
      },
      {
        question:
          "Can home and design pros open evening or Saturday/Sunday consultation hours for working homeowners?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, trade/agent referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly evening and weekend consultation schedules, appointment payment settings, rich project or listing reveal posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["dot-card", "hopp", "bio-site", "carrd", "linktree"],
    relatedUseCaseSlugs: [
      "local-businesses",
      "freelancers",
      "consultants",
      "notaries-and-mobile-signing-pros",
      "auto-and-mobile-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
    ],
    relatedTemplateSlugs: [
      "interior-designer-staging-booking-bio",
      "real-estate-agent-bio-hub",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "educators-and-tutors",
    path: "/use-cases/educators-and-tutors",
    source: "use_case_educators_and_tutors",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Educators & Tutors",
    description:
      "Turn parent flyers, recital QR cards, and social clips into booked trial lessons for private tutors, music teachers, and language coaches.",
    eyebrow: "Use Case · Educators & Tutors",
    h1: "A Booking Bio Hub Built for Educators, Tutors & Music Teachers",
    lead: `Independent private tutors, SAT/ACT and test-prep instructors, language coaches, and private music teachers turn parent flyers, recital programs, and lesson clips into steady recurring students when offers, studio policies, social proof, and trial-lesson scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible 1-on-1 vs semester-package sections, scheduled enrollment windows, and printable recital or studio-door QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute parent or adult-learner trial-lesson bookings with owner .ics export, on-page client star ratings & written testimonials, parent and colleague referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Educators & Tutors",
    shortSummary:
      "Unite private tutoring, test-prep, language coaching & music-lesson hubs with studio QR cards, 30-min trial intros, reviews & live chat.",
    problemStatement:
      "Busy parents and adult learners scanning a recital program, community bulletin board, or lesson reel drop off when subject menus, studio vs Zoom logistics, practice-sheet links, tuition policies, and trial-lesson scheduling sit across scattered spreadsheets and generic bio lists.",
    outcomeHeadline:
      "One branded teaching hub for every recital card, study clip & parent referral",
    outcomeBody:
      "Bring your 1-on-1 vs semester lesson packages, studio and online logistics, practice-sheet and curriculum links, printable recital QR card, native 30-minute trial-lesson request form for parents or adult learners (18+), on-page client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external student portal, parent consent forms, and recurring tuition billing with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable recital, studio-door & parent-flyer QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Tokyo, Frappe, Tomorrow, Mocha, and more) so parents and adult students scan straight from recital programs, music stands, or campus flyers to your subjects, policies, and trial-lesson booking form.`,
        tier: "free",
      },
      {
        title: "Collapsible 1-on-1 vs semester packages & enrollment windows",
        description: `Separate single trial sessions, recurring weekly music or tutoring tracks, SAT/ACT prep bootcamps, and studio vs online Zoom logistics into collapsible sections — plus scheduled publish/unpublish links for fall, spring, or summer studio openings using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited practice sheets, external LMS & tuition links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to sheet-music folders, study guides, external student/parent portals, attendance policies, and Venmo or tuition invoicing with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute parent & adult-learner trial-lesson booking",
        description:
          "Capture 30-minute placement intros or trial-lesson requests directly from parents, legal guardians, or adult learners (18+) on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping minor student records, academic transcripts, IEP/504 plans, and signed parent consent forms strictly on your dedicated external portal.",
        tier: "pro",
      },
      {
        title: "Parent star ratings, colleague referrals, live chat & domain",
        description:
          "Showcase native client star ratings & written testimonials from parents and adult learners (never posting minor students' full names, ages, schools, or photos), cross-refer trusted accompanists, tutors, and coaches via the client referral network, answer general scheduling or instrument questions from parents/adults in live chat, track 30-day clicks, and launch your studio domain (such as educators-tutors.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "After-school evening & Saturday hours, payment settings & badges",
        description:
          "Open after-school weekday evening or Saturday trial-lesson windows with custom weekly availability, configure appointment payment settings, publish rich studio-update or recital posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Instructor handle, ${THEME_COUNT} dark themes, recital QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited subject & lesson menus, practice-sheet libraries, external LMS/consent & tuition links",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound student portals, policies, or tuition URLs",
      },
      {
        capability:
          "Native 30-min trial bookings, client star ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for private tutors, test-prep instructors, language coaches & private music teachers",
      },
      {
        capability:
          "After-school evening/Saturday booking hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy independent studios running after-school or weekend trial windows & studio announcements",
      },
    ],
    launchSteps: [
      {
        title: "Claim your studio or tutor handle free and choose your theme",
        description:
          "Pick Tokyo or Frappe for private tutoring & music studios, Tomorrow or Macchiato for academic & language coaching, Mocha or Tokyo for advisory/test-prep, or Rosepine for performing music teachers — then upload your cover banner and print your recital or studio QR card.",
      },
      {
        title: "Organize lesson packages, studio vs online info & external portals",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair YouTube lesson demos, practice-sheet libraries, Google Maps studio directions, zero-commission Venmo or tuition portals, and dedicated external student/parent policy and consent forms — plus scheduled links for semester enrollment.`,
      },
      {
        title: "Activate Pro trial bookings, parent reviews, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute parent or adult-learner trial-lesson bookings with .ics export, display native client star ratings & written testimonials, cross-refer trusted fellow educators and accompanists, answer parent inquiries in live chat, and launch on your branded studio domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should private tutors and music teachers handle minor student privacy, parent consent, and academic records alongside GetAt.Me?",
        answer:
          "GetAt.Me is not directed to children under 13, so instruct families clearly that only parents, legal guardians, or adult learners (18+) — never minor students — should submit GetAt.Me Pro's 30-minute trial-lesson booking form, leave public client star ratings/testimonials, or use open live visitor chat. Never collect or publish minor students' identifying details (full names, ages/DOBs, schools, or photos/videos), academic transcripts, IEP/504 learning plans, or verifiable parental consent waivers on your bio hub; link straight to your dedicated external LMS, tutoring portal, or signed studio policy form with zero GetAt.Me commission.",
      },
      {
        question:
          "Can tutors and music teachers link external practice sheets, semester schedulers, and tuition billing with zero fees?",
        answer:
          "Yes. Outbound links to shared practice-sheet folders, sheet-music libraries, recurring 45- or 60-minute semester scheduling calendars, studio attendance and makeup policies, Venmo, PayPal, or tuition invoicing portals carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute trial-lesson booking requests with owner .ics calendar export directly on your hub.",
      },
      {
        question:
          "Can private tutors and music teachers open after-school evening or Saturday trial-lesson hours?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, parent/colleague referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly after-school evening and Saturday consultation schedules, appointment payment settings, rich studio posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["direct-me", "pensight", "zaap", "linktree"],
    relatedUseCaseSlugs: ["coaches", "consultants", "musicians-and-artists", "local-businesses"],
    relatedTemplateSlugs: [
      "tutor-music-teacher-booking-bio",
      "coach-discovery-call-bio",
      "consultant-booking-page",
      "musician-artist-epk",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "pet-and-animal-pros",
    path: "/use-cases/pet-and-animal-pros",
    source: "use_case_pet_and_animal_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Pet Groomers & Trainers",
    description:
      "Turn grooming van QR cards, kennel flyers, and social reels into booked consults for pet groomers, dog trainers, and animal-care pros.",
    eyebrow: "Use Case · Pet & Animal Pros",
    h1: "A Booking Bio Hub Built for Pet Groomers, Dog Trainers & Animal Pros",
    lead: `Independent pet groomers, mobile grooming vans, certified dog trainers, pet photographers, and neighborhood pet-care professionals turn van-door QR scans, dog-park flyers, and grooming reels into loyal repeat clients when menus, intake policies, social proof, and consult booking live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible mobile-van vs salon sections, scheduled holiday or puppy-class windows, and printable QR cards — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute intro bookings with owner .ics export, native client star ratings & written testimonials, local vet and pet-pro referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Pet & Animal Pros",
    shortSummary:
      "Unite mobile grooming, dog training, pet photography & coaching hubs with van QR cards, 30-min intros, ratings & live chat.",
    problemStatement:
      "Busy pet parents scanning a grooming van decal, kennel card, or Instagram transformation reel bounce when breed-size menus, vaccination rules, mobile service zones, obedience packages, and intro booking sit across disconnected DMs and generic link lists.",
    outcomeHeadline: "One branded pet-care hub for every van QR scan, reel & neighborhood referral",
    outcomeBody:
      "Bring your mobile van vs salon service menus, breed and coat-size intake links, obedience and training packages, printable van or desk QR card, native 30-minute meet-and-greet booking form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external grooming software, vaccination-policy portal, and payment links with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable mobile-van, collar-tag & reception QR cards",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Macchiato, Mocha, Frappe, Rosepine, and more) so pet parents scan straight from grooming vans, vet-clinic boards, or studio counters to your service menus, policies, and intro booking form.`,
        tier: "free",
      },
      {
        title: "Collapsible mobile vs salon menus & holiday rush windows",
        description: `Separate mobile grooming service zones, salon drop-off menus, puppy-socialization cohorts, obedience packages, and pet-portrait mini sessions into collapsible sections — plus scheduled publish/unpublish links for seasonal grooming openings using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited breed intake, vaccine policy & external billing links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to breed/coat intake forms, vaccination and matted-coat policies, external multi-hour grooming schedulers, and Venmo or payment portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute groom, train & photo-shoot intro bookings",
        description:
          "Capture 30-minute new-client consults, coat-assessment calls, or trainer discovery intros directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping full multi-hour breed grooms and recurring class series on your dedicated external scheduler with zero commission.",
        tier: "pro",
      },
      {
        title: "Pet-parent star ratings, local referrals, live chat & domain",
        description:
          "Showcase native client star ratings & written testimonials from pet parents, cross-refer trusted veterinarians, dog walkers, groomers, trainers, and pet photographers via the client referral network, answer general breed-availability or service-zone questions in open live visitor chat (keeping vet records, vaccination certificates, bite-history waivers, home-access/gate/alarm codes, and emergency-vet phone numbers strictly in your external intake portal), track 30-day clicks, and launch your custom domain (such as pet-care-pros.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & weekend intro hours, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday pet-parent intro windows with custom weekly availability, configure appointment payment settings, publish rich seasonal shedding-care or training-tip posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Pet-pro handle, ${THEME_COUNT} dark themes, van/kennel QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited mobile vs salon menus, breed/vaccine intake links, obedience packages & payment URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound grooming software, intake portals, or payment URLs",
      },
      {
        capability:
          "Native 30-min intro bookings, client star ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent pet groomers, mobile vans, certified dog trainers & local pet-care pros",
      },
      {
        capability:
          "Evening/weekend intro booking hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy mobile routes, multi-trainer studios & pet pros running weekend consult windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your pet-care handle free and choose your blueprint theme",
        description:
          "Pick Macchiato or Mocha for pet grooming & dog training, Frappe or Tokyo for local storefront shops, Rosepine for pet photography portfolios, or Tomorrow for behavior coaching — then upload your cover banner and print your van or desk QR card.",
      },
      {
        title: "Organize menus, breed/vaccine intake & external scheduling links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram pet reels, Google Maps studio directions, mobile service-zone info, zero-commission Venmo or grooming-software links, and your external breed/vaccination intake portal — plus scheduled links for holiday grooming slots.`,
      },
      {
        title: "Activate Pro intro bookings, pet-parent reviews, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute groom, train, or photo intro requests with .ics export, display native client star ratings & written testimonials, cross-refer trusted neighborhood pet pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should pet groomers, trainers, and sitters protect vet records, vaccination certs, bite waivers, and home-access codes?",
        answer:
          "Never collect rabies or bordetella vaccination certificates, veterinary medical records, behavioral or bite-history disclosures, signed liability waivers, home-access/gate/alarm codes, or emergency-vet phone numbers inside GetAt.Me open live visitor chat or native booking notes. Link straight to your dedicated external pet-care software or signed intake portal with zero GetAt.Me commission, and remember GetAt.Me is not veterinary or medical-record software.",
      },
      {
        question:
          "Can mobile groomers, dog trainers, and pet photographers link external grooming software and payment apps with zero fees?",
        answer:
          "Yes. Outbound links to multi-hour breed grooming calendars, mobile-route schedulers, obedience package portals, print galleries, Venmo, PayPal, or third-party deposit links carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute intro booking requests with owner .ics calendar export directly on your hub.",
      },
      {
        question:
          "Can pet and animal-care pros offer evening or Saturday intro consultation hours on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and Saturday booking schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["allmylinks", "bio-site", "taplink", "linktree"],
    relatedUseCaseSlugs: ["local-businesses", "beauty-and-grooming-pros", "coaches", "freelancers"],
    relatedTemplateSlugs: [
      "pet-groomer-trainer-booking-bio",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "coach-discovery-call-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "auto-and-mobile-pros",
    path: "/use-cases/auto-and-mobile-pros",
    source: "use_case_auto_and_mobile_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Auto Detailers & Mobile Pros",
    description:
      "Turn mobile wash rig QR decals, shop cards, and social reels into booked consults for auto detailers, ceramic, tint, wrap & field pros.",
    eyebrow: "Use Case · Auto & Mobile Pros",
    h1: "A Booking Bio Hub Built for Auto Detailers, Mobile Wash & Field Pros",
    lead: `Independent auto detailers, mobile wash rigs, paint-correction and ceramic-coating specialists, mobile tint or wrap installers, and field-service pros turn rig-door QR decals, car-meet cards, and transformation reels into booked high-ticket jobs when menus, water/power rules, social proof, and consult scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible vehicle-size and package sections, scheduled seasonal promo windows, and printable QR decals — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute consult bookings with owner .ics export, native client star ratings & written testimonials, local shop partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Auto & Mobile Pros",
    shortSummary:
      "Unite mobile detailing, ceramic coating, tint/wrap & field-service hubs with rig QR decals, 30-min consults, ratings & live chat.",
    problemStatement:
      "Vehicle owners scanning a mobile detailing rig decal, shop hang-tag, or Instagram paint-correction reel drop off when vehicle-size pricing, water/power requirements, service-area policies, ceramic-coating guides, and consult booking sit across scattered DMs and generic link lists.",
    outcomeHeadline: "One branded booking hub for every rig QR scan, reel & local shop referral",
    outcomeBody:
      "Bring your vehicle-size and condition intake links, mobile water/power and service-area policies, paint-correction, ceramic-coating, tint/wrap, and maintenance-wash menus, printable rig or bay QR code, native 30-minute consultation request form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external shop/mobile scheduler, intake waivers, and payment apps with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Printable mobile-rig, trailer-door & shop-counter QR decals",
        description: `Launch Free forever with a built-in QR code and ${THEME_COUNT} dark themes (Monokai, Tokyo, One, Frappe, and more) so drivers scan straight from mobile wash vans, mirror hang-tags, car-meet banners, or bay counters to your menus, policies, and consult booking form.`,
        tier: "free",
      },
      {
        title: "Collapsible vehicle-size menus & seasonal detail windows",
        description: `Separate sedan vs SUV/truck/exotic menus, mobile water/power and HOA driveway rules, ceramic-coating and tint/wrap guides, and recurring maintenance-wash packages into collapsible sections — plus scheduled publish/unpublish links for spring salt-removal or holiday gift-detail drops using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited vehicle-intake, policy & zero-commission payment links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external vehicle-size and condition intake forms, multi-hour detailing calendars, mobile-route software, and Venmo or invoice portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute ceramic, correction & fleet-quote consults",
        description:
          "Capture 30-minute ceramic-coating consultations, paint-correction inspections, tint/wrap estimates, or recurring maintenance-plan calls directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour mobile washes, multi-day coating bays, and route dispatch on your dedicated external scheduler with zero commission.",
        tier: "pro",
      },
      {
        title: "Vehicle-owner ratings, shop referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from vehicle owners, cross-refer trusted local tint/PPF installers, wheel-repair shops, auto photographers, and field-service partners via the client referral network, answer general service-zone or water/power questions in open live visitor chat (keeping VINs, license-plate numbers, insurance claim details, signed pre-existing damage/liability waivers, driveway gate/garage/lockbox access codes, and payment card numbers strictly inside your external detailing software or signed client intake portal), track 30-day clicks, and launch your custom domain (such as auto-pros.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & weekend consult windows, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday vehicle-owner consultation hours with custom weekly availability, configure appointment payment settings, publish rich seasonal coating-care or wash-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Auto-pro handle, ${THEME_COUNT} dark themes, rig/bay QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited vehicle-size intake links, water/power policies, ceramic/tint guides & payment URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound detailing software, intake portals, or payment URLs",
      },
      {
        capability:
          "Native 30-min consult bookings, client star ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent auto detailers, mobile wash rigs, ceramic/tint/wrap & field-service pros",
      },
      {
        capability:
          "Early-morning/weekend consult hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy mobile routes, multi-bay detailing shops & pros running weekend quote windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your auto-pro handle free and choose your blueprint theme",
        description:
          "Pick Monokai or Tokyo for auto detailing & mobile wash rigs, Frappe for storefront shops, Rosepine for automotive photography portfolios, or One for studio intake hubs — then upload your cover banner and print your rig-door or counter QR decal.",
      },
      {
        title: "Organize vehicle intake, water/power policies & external schedulers",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram detailing reels, YouTube ceramic walkarounds, Google Maps shop directions, mobile water/power and service-area policies, zero-commission Venmo or detailing-software links, and your external vehicle-size intake portal — plus scheduled links for seasonal wash specials.`,
      },
      {
        title: "Activate Pro consult bookings, owner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute ceramic, paint-correction, or maintenance-wash consult requests with .ics export, display native client star ratings & written testimonials, cross-refer trusted local automotive and field-service pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should auto detailers and mobile service pros protect VINs, license plates, damage waivers, and gate codes?",
        answer:
          "Never collect VINs, license-plate numbers, insurance claim details, signed pre-existing vehicle damage/liability waivers, driveway gate/garage/lockbox access codes, or payment card numbers inside GetAt.Me open live visitor chat or native booking notes. Link straight to your dedicated external detailing software or signed client intake portal with zero GetAt.Me commission.",
      },
      {
        question:
          "Can mobile detailers, ceramic installers, and wrap pros link external route schedulers and payment apps with zero fees?",
        answer:
          "Yes. Outbound links to multi-hour mobile wash calendars, multi-day paint-correction or ceramic bay schedulers, vehicle-size quote matrices, recurring maintenance-wash subscriptions, Venmo, PayPal, or third-party deposit links carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute consult booking requests with owner .ics calendar export directly on your hub.",
      },
      {
        question:
          "Can auto and mobile service pros open early-morning or Saturday consultation hours on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["popl", "flowcode", "liinks", "carrd", "taplink", "linktree"],
    relatedUseCaseSlugs: [
      "local-businesses",
      "mobile-and-field-service-pros",
      "freelancers",
      "home-and-design-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "creators",
    ],
    relatedTemplateSlugs: [
      "auto-detailer-mobile-wash-booking-bio",
      "pool-pest-exterior-service-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "freelancer-portfolio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "trades-and-home-service-pros",
    path: "/use-cases/trades-and-home-service-pros",
    source: "use_case_trades_and_home_service_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Trades & Home Service Pros",
    description:
      "Turn truck decals, yard signs & local referrals into booked estimates for handymen, pressure washers, gutter, window & field-service pros.",
    eyebrow: "Use Case · Trades & Home Service",
    h1: "A Booking Bio Hub Built for Handymen, Pressure Washers & Home Trades",
    lead: `Independent handymen, pressure-washing and soft-wash pros, gutter and window cleaners, and mobile home-maintenance trades turn truck decals, yard signs, door hangers, and neighborhood posts into booked estimates when job-scope intake, service menus, social proof, and consult scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible exterior wash vs interior repair sections, scheduled seasonal promo windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute estimate calls with owner .ics export, native client star ratings & written testimonials, local trade partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Trades & Home Service Pros",
    shortSummary:
      "Unite handyman, pressure-washing, gutter, window & home-service hubs with yard-sign QR codes, 30-min estimate calls, ratings & live chat.",
    problemStatement:
      "Homeowners scanning a service-truck QR decal, neighborhood yard sign, or before-and-after reel drop off when job-scope intake, exterior wash vs interior repair menus, service-radius and water-spigot access notes, reviews, and estimate booking live across scattered phone tags and plain link lists.",
    outcomeHeadline: "One branded booking hub for every yard-sign QR scan, truck decal & referral",
    outcomeBody:
      "Bring your outbound job-scope and photo-estimate intake links, exterior wash (soft-wash, decks, driveways, gutters, windows) vs interior repair menus, service-radius and exterior water-spigot access notes, seasonal repeat-maintenance inquiries, built-in downloadable QR code, native 30-minute estimate request form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external estimating, crew-dispatch, and invoicing tools with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable truck, wash-trailer & yard-sign QR code sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Tomorrow, One, Frappe, Monokai, and more) so neighbors scan straight from service trucks, yard signs, door hangers, or leave-behind cards to your menus, reviews, and estimate form.`,
        tier: "free",
      },
      {
        title: "Collapsible wash vs repair menus & seasonal maintenance windows",
        description: `Separate exterior wash, soft-wash, deck, driveway, gutter, and window services from interior handyman repair lists — plus service-radius and exterior water-spigot prep notes and scheduled publish/unpublish links for spring house-wash or fall gutter slots using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited photo-estimate, repeat-maintenance & invoicing links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external job-scope and photo-estimate portals, crew schedulers, seasonal maintenance forms, and Venmo or external invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute estimate & seasonal walkthrough consults",
        description:
          "Capture 30-minute phone estimates, walkthrough scoping calls, or seasonal repeat-maintenance consultations directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour wash jobs, crew dispatch, written contracts, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Homeowner ratings, trade referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners, cross-refer trusted local stagers, painters, mobile detailers, and complementary trades via the client referral network, answer general service-radius or exterior spigot-access questions in open live visitor chat (keeping home alarm/keypad/garage/lockbox access codes, homeowner insurance claim details, signed property-damage/liability waivers, and payment card numbers strictly inside your external estimating or field-service portal), track 30-day clicks, and launch your custom domain (such as trades-pros.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & weekend estimate hours, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal wash-prep or home-maintenance posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Trades handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound photo-estimate forms, wash/repair menus, spigot notes & invoice URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound field-service, estimating, or invoicing portals",
      },
      {
        capability:
          "Native 30-min estimate calls, homeowner ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent handymen, pressure-washing, soft-wash, gutter, window & field trades",
      },
      {
        capability:
          "Early-morning/Saturday estimate hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy multi-job trade schedules, seasonal wash crews & pros offering weekend quote windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your trades handle free and choose your blueprint theme",
        description:
          "Pick Tomorrow or One for handyman & pressure-washing hubs, Frappe for neighborhood service shops, Mocha for home-staging collaborations, or Monokai for mobile rig operators — then upload your banner and download your truck or yard-sign QR code.",
      },
      {
        title: "Organize photo-estimate links, wash vs repair menus & prep notes",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram project reels, Facebook neighborhood pages, Google Maps service areas, service-radius and exterior water-spigot access notes, zero-commission Venmo or external invoice URLs, and your outbound job-scope/photo-estimate form — plus scheduled links for seasonal openings.`,
      },
      {
        title: "Activate Pro estimate calls, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute estimate and seasonal-maintenance consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local home-service partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should handymen and pressure washers handle photo-estimate uploads, home-access codes, waivers, and invoicing?",
        answer:
          "Keep job-scope and photo-estimate uploads, home alarm/keypad/garage/lockbox access codes, homeowner insurance claim details, signed property-damage/liability waivers, written contracts, and external invoicing or card payments strictly inside your dedicated external estimating or field-service software — never inside GetAt.Me open live visitor chat or native booking notes. Outbound links to those portals carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "Can home-service trades link external dispatch calendars, seasonal maintenance plans, and invoice apps with zero fees?",
        answer:
          "Yes. Outbound links to multi-hour wash or repair calendars, crew-dispatch software, seasonal repeat-maintenance inquiry forms, external invoicing portals, Venmo, PayPal, or third-party deposit links carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute estimate call requests with owner .ics calendar export right on your hub.",
      },
      {
        question:
          "Can trades and home-service pros open early-morning or Saturday estimate slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local trade partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "taplink",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "freelancers",
    ],
    relatedTemplateSlugs: [
      "handyman-pressure-washing-booking-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
      "interior-designer-staging-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "lawn-care-and-landscaping-pros",
    path: "/use-cases/lawn-care-and-landscaping-pros",
    source: "use_case_lawn_care_and_landscaping_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Lawn Care & Landscaping",
    description:
      "Turn yard signs, door hangers & truck decals into booked quotes for lawn-care crews, mowing pros, mulching & residential landscapers.",
    eyebrow: "Use Case · Lawn Care & Landscaping",
    h1: "A Booking Bio Hub Built for Lawn Care, Mowing & Landscaping Pros",
    lead: `Independent lawn-care operators, mowing crews, mulching teams, and residential landscaping pros turn yard signs, neighborhood door hangers, truck decals, and striping reels into booked quotes when service menus, yard-photo intake, gate-access notes, social proof, and consult scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible mowing and mulching sections, scheduled seasonal aeration or leaf-removal windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute yard consults with owner .ics export, native client star ratings & written testimonials, local outdoor-partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Lawn Care & Landscaping Pros",
    shortSummary:
      "Unite mowing, mulching & seasonal cleanup hubs with yard-sign QR codes, quote intake links, 30-min consults, ratings & live chat.",
    problemStatement:
      "Homeowners scanning a yard sign, door hanger, or mower-trailer QR decal drop off when weekly mowing menus, yard-photo quote intake, service-radius and backyard gate-access notes, seasonal cleanup availability, reviews, and consult scheduling sit across missed calls and plain link lists.",
    outcomeHeadline: "One branded booking hub for every yard sign, door hanger & truck QR scan",
    outcomeBody:
      "Bring your weekly/bi-weekly mowing and mulching menus, outbound yard-photo and property-size quote intake links, service-radius and backyard gate-access notes, seasonal aeration and leaf-removal inquiries, built-in downloadable QR code, native 30-minute yard consult form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external estimating, recurring-route, and invoicing tools with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable yard-sign, door-hanger & truck-decal QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Frappe, Macchiato, Tomorrow, Monokai, and more) so neighbors scan straight from yard signs, door hangers, and mowing trailers to your menus, ratings, and quote consult form.`,
        tier: "free",
      },
      {
        title: "Collapsible mowing menus & seasonal aeration/leaf windows",
        description: `Separate weekly/bi-weekly mowing, edging, bed mulching, and hedge trimming from spring/fall cleanups — plus backyard gate-access and service-radius notes and scheduled publish/unpublish links for core aeration, overseeding, or leaf-removal inquiries using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited yard-photo quote, seasonal & recurring-invoice links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external yard-photo and lot-size quote forms, lawn-CRM route calendars, seasonal signup sheets, and Venmo or external recurring-invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute yard-walkthrough & quote consult booking",
        description:
          "Capture 30-minute phone quotes, yard-walkthrough scoping calls, or seasonal cleanup consultations directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping recurring mowing route dispatch, multi-hour landscaping installs, written contracts, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Homeowner ratings, outdoor referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from neighborhood homeowners, cross-refer trusted local arborists, irrigation techs, pressure washers, and mobile pros via the client referral network, answer general route-day, service-radius, or backyard gate-width questions in open live visitor chat (keeping backyard gate/keypad/garage/HOA access codes, homeowner property/damage waivers, written landscape contracts, and payment card numbers strictly inside your external estimating or lawn-CRM portal), track 30-day clicks, and launch your custom domain (such as lawn-pros.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & Saturday walkthrough hours, payments & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner walkthrough windows with custom weekly availability, configure appointment payment settings, publish rich seasonal turf-care or mulching-prep posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Lawn-pro handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited yard-photo quote links, mowing/mulch menus, gate-access notes & invoice URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound lawn-CRM, estimating, or recurring-invoicing portals",
      },
      {
        capability:
          "Native 30-min yard consults, homeowner ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent lawn-care operators, mowing crews, mulching & residential landscaping pros",
      },
      {
        capability:
          "Early-morning/Saturday walkthrough hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy multi-route lawn crews, seasonal landscapers & pros offering weekend quote windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your lawn-care handle free and choose your blueprint theme",
        description:
          "Pick Frappe or Macchiato for lawn care & residential landscaping, Tomorrow for handyman & pressure-washing crossovers, Frappe or Tokyo for local neighborhood hubs, or Monokai for mobile rig operators — then upload your banner and download your yard-sign, door-hanger, or truck-decal QR code.",
      },
      {
        title: "Organize yard-photo quote links, mowing menus & gate-access notes",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram striping reels, Facebook neighborhood updates, Google Maps route zones, backyard gate-access and service-radius notes, zero-commission Venmo or external recurring-invoice URLs, and your outbound yard-photo/property-size quote form — plus scheduled links for seasonal aeration and leaf removal.`,
      },
      {
        title: "Activate Pro yard consults, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute yard-walkthrough and quote-consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local outdoor-service partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should lawn-care and landscaping pros handle yard-photo uploads, backyard gate codes, waivers, and recurring invoicing?",
        answer:
          "Keep yard-photo and property-size quote uploads, backyard gate/keypad/garage/HOA access codes, homeowner property-damage waivers, written landscape contracts, recurring route dispatch, and external invoicing or card payments strictly inside your dedicated external estimating, lawn-CRM, or invoicing software — never inside GetAt.Me open live visitor chat or native booking notes. Outbound links to those portals carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "Can lawn crews and landscapers link external route software, seasonal signup forms, and payment apps with zero fees?",
        answer:
          "Yes. Outbound links to recurring mowing route calendars, lawn-CRM software, seasonal aeration or leaf-removal inquiry forms, external recurring invoicing portals, Venmo, PayPal, or third-party payment links carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute yard-quote consult requests with owner .ics calendar export right on your hub.",
      },
      {
        question:
          "Can lawn-care and landscaping pros open early-morning or Saturday walkthrough consult slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local outdoor-partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["uniqode", "bitly", "flowcode", "carrd", "taplink", "linktree"],
    relatedUseCaseSlugs: [
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
    ],
    relatedTemplateSlugs: [
      "lawn-care-landscaping-quote-bio",
      "pool-pest-exterior-service-bio",
      "house-cleaning-maid-service-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "cleaning-and-home-organization-pros",
    path: "/use-cases/cleaning-and-home-organization-pros",
    source: "use_case_cleaning_and_home_organization_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Cleaning & Organizing Pros",
    description:
      "Turn door hangers, fridge magnets & invoices into booked quotes for house cleaners, maid services, move-out crews & home organizers.",
    eyebrow: "Use Case · Cleaning & Home Organizing",
    h1: "A Booking Bio Hub Built for House Cleaners, Maid Services & Organizers",
    lead: `Independent house cleaners, residential maid services, move-in/move-out deep-cleaning crews, and home organizers turn door hangers, fridge magnets, printed invoices, and neighborhood referrals into booked walkthroughs when checklists, bed/bath quote intake, pet and eco-supply notes, social proof, and consult scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible maintenance vs deep-clean sections, scheduled seasonal deep-clean windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute walkthrough calls with owner .ics export, native client star ratings & written testimonials, local home-pro referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Cleaning & Organizing Pros",
    shortSummary:
      "Unite house-cleaning, maid-service, move-out & home-organizing hubs with magnet/invoice QR codes, quote links, 30-min walkthroughs & ratings.",
    problemStatement:
      "Homeowners scanning a fridge magnet, door hanger, or invoice QR code drop off when recurring vs deep-clean checklists, bedroom/bath quote intake, pet and eco-supply preferences, client ratings, and walkthrough scheduling live across missed texts and plain link lists.",
    outcomeHeadline: "One branded booking hub for every door hanger, magnet & invoice QR scan",
    outcomeBody:
      "Bring your recurring weekly/bi-weekly maintenance vs deep-clean and move-out checklists, outbound bedroom/bath count and walkthrough quote intake links, pet-friendly, entry-preference, and eco-supply notes, built-in downloadable QR code, native 30-minute walkthrough form, native client star ratings & written testimonials, and open live visitor chat onto one fast URL — while linking out to your dedicated external cleaning-CRM, crew-scheduling, and invoicing tools with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable door-hanger, fridge-magnet & invoice QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Macchiato, Frappe, Tomorrow, Mocha, and more) so homeowners scan straight from fridge magnets, door hangers, leave-behind cards, or printed invoices to your checklists, ratings, and quote form.`,
        tier: "free",
      },
      {
        title: "Collapsible recurring vs deep-clean checklists & seasonal slots",
        description: `Separate weekly/bi-weekly maintenance and home-organizing resets from deep cleans and move-in/move-out packages — plus general pet-friendly, entry-preference, and eco-supply notes and scheduled publish/unpublish links for spring cleaning or holiday slots using ${LINK_TEMPLATE_COUNT} one-click templates.`,
        tier: "free",
      },
      {
        title: "Unlimited bed/bath quote, organizing & external invoicing links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external bedroom/bath walkthrough quote forms, cleaning-CRM schedules, home-organizing room questionnaires, and Venmo or external recurring-invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute walkthrough & cleaning quote consult booking",
        description:
          "Capture 30-minute phone quotes, home-organizing scoping calls, or move-out walkthrough consultations directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour crew dispatch, recurring maid calendars, written service agreements, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Homeowner ratings, local referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners, cross-refer trusted local movers, stagers, handymen, and lawn-care pros via the client referral network, answer general checklist, service-area, pet-friendly, or eco-supply questions in open live visitor chat (keeping house key/smart-lock/alarm/keypad/garage entry codes, private home addresses, service waivers, and payment card numbers strictly inside your external cleaning-CRM or invoicing portal), track 30-day clicks, and launch your custom domain (such as sparkle-clean.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Saturday walkthrough hours, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner walkthrough windows with custom weekly availability, configure appointment payment settings, publish rich seasonal deep-clean or home-organizing posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Cleaning handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited checklists, bed/bath quote links, pet/eco-supply notes & invoice URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound cleaning-CRM, estimating, or recurring-invoicing portals",
      },
      {
        capability:
          "Native 30-min walkthroughs, homeowner ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent house cleaners, residential maid services, move-out crews & home organizers",
      },
      {
        capability:
          "Evening/Saturday walkthrough hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy multi-crew cleaning teams, move-out specialists & organizers offering weekend walkthroughs",
      },
    ],
    launchSteps: [
      {
        title: "Claim your cleaning handle free and choose your blueprint theme",
        description:
          "Pick Macchiato or Frappe for house-cleaning and maid-service hubs, Tomorrow for handyman and pressure-washing crossovers, Frappe or Tokyo for local neighborhood hubs, or Frappe/Macchiato for lawn-care referrals — then upload your banner and download your door-hanger, fridge-magnet, or invoice QR code.",
      },
      {
        title: "Organize maintenance vs deep-clean checklists, quote links & notes",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair Instagram room-reset reels, Facebook neighborhood updates, Google Maps service zones, pet/entry-preference/eco-supply notes, zero-commission Venmo or external recurring-invoice URLs, and your outbound bed/bath walkthrough quote form — plus scheduled links for seasonal deep cleans.`,
      },
      {
        title: "Activate Pro walkthroughs, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute walkthrough and cleaning-quote requests with .ics export, showcase native client star ratings & written testimonials, cross-refer trusted local home-service partners, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should house cleaners and home organizers handle key codes, alarm PINs, client addresses, and recurring invoicing?",
        answer:
          "Keep house key/smart-lock/alarm/keypad/garage entry codes, private client home addresses and entry instructions, written service agreements or breakage waivers, recurring crew dispatch, and external invoicing or card payments strictly inside your dedicated external cleaning-CRM, estimating, or invoicing software — never inside GetAt.Me open live visitor chat or native booking notes. Outbound links to those portals carry zero GetAt.Me commission across every tier.",
      },
      {
        question:
          "Can maid services and home organizers link external cleaning-CRM schedules, checklists, and payment apps with zero fees?",
        answer:
          "Yes. Outbound links to recurring weekly/bi-weekly crew schedules, cleaning-CRM software, bedroom/bath walkthrough quote forms, external recurring invoicing portals, Venmo, PayPal, or third-party payment links carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax — while GetAt.Me Pro adds native 30-minute walkthrough consult requests with owner .ics calendar export right on your hub.",
      },
      {
        question:
          "Can house cleaners and home organizers open evening or Saturday walkthrough consult slots on GetAt.Me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute booking slots with owner .ics export, native client star ratings & written testimonials, local home-pro referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup. ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly early-morning, evening, and Saturday consultation schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: [
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "taplink",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "home-maintenance-and-recurring-service-pros",
      "moving-hauling-and-delivery-pros",
      "local-businesses",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "house-cleaning-maid-service-quote-bio",
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "lawn-care-landscaping-quote-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "home-maintenance-and-recurring-service-pros",
    path: "/use-cases/home-maintenance-and-recurring-service-pros",
    source: "use_case_home_maintenance_and_recurring_service_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Home Maintenance Pros",
    description:
      "Unite HVAC, plumbing, electrical, handyman, lawn & cleaning workflows in one recurring home-maintenance booking bio with QR codes & reviews.",
    eyebrow: "Use Case · Recurring Home Maintenance",
    h1: "One Booking Bio Hub for Recurring Home Maintenance & Service Pros",
    lead: `Home-maintenance teams and recurring residential service operators — spanning licensed HVAC, plumbing, and electrical tune-up pros, seasonal handyman care plans, weekly lawn routes, and recurring cleaning memberships — turn van decals, fridge magnets, panel stickers, and invoice QR scans into repeat client visits when maintenance plans, safety routing, social proof, and consult booking live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible seasonal-care sections, scheduled tune-up windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute consult calls with owner .ics export, native client star ratings & written testimonials, trusted local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Home Maintenance Pros",
    shortSummary:
      "Unite recurring HVAC, plumbing, handyman, lawn & house-cleaning workflows with van/magnet QR codes, 30-min consults, ratings & live chat.",
    problemStatement:
      "Homeowners scanning a service-van decal, furnace sticker, fridge magnet, or printed invoice drop off when recurring seasonal maintenance plans, non-emergency diagnostic intake, outbound license/insurance links, client ratings, and consult scheduling are scattered across voicemail tags and static link lists.",
    outcomeHeadline: "One branded booking hub for recurring seasonal home care & referrals",
    outcomeBody:
      "Unify seasonal HVAC, plumbing, and electrical tune-up links alongside handyman, lawn-care, and recurring house-cleaning care plans on one fast mobile URL — pairing built-in downloadable QR codes, clear 911/utility life-safety emergency guidance, native 30-minute consult scheduling, native client star ratings & written testimonials, and open live visitor chat while keeping external FSM/dispatch calendars, permits, written contracts, and recurring billing outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable van-decal, magnet, panel-sticker & invoice QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Tokyo, Tomorrow, Frappe, Macchiato, and more) so homeowners scan straight from service vans, equipment stickers, fridge magnets, door hangers, or invoices to book recurring visits.`,
        tier: "free",
      },
      {
        title: "Seasonal maintenance windows & explicit life-safety routing",
        description: `Organize recurring care memberships and non-emergency service intake inside collapsible sections with scheduled spring/fall tune-up windows using ${LINK_TEMPLATE_COUNT} one-click templates — alongside a clear life-safety disclaimer directing gas leaks, carbon-monoxide alarms, electrical arcing, or active flooding immediately to 911 or the local utility emergency line.`,
        tier: "free",
      },
      {
        title: "Unlimited outbound FSM, license/insurance & recurring-billing links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external field-service dispatch portals, seasonal care-plan signups, outbound state license/insurance verification pages (GetAt.Me links to external records rather than verifying trade licenses), and Venmo or external recurring-invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute seasonal plan & diagnostic consult booking",
        description:
          "Capture 30-minute non-emergency diagnostic callbacks, recurring care-plan walkthroughs, or seasonal tune-up consults directly on your page (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour crew dispatch, emergency on-call routing, permit filings, written maintenance contracts, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Homeowner ratings, multi-trade referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from repeat homeowners, cross-refer trusted local HVAC, plumbing, electrical, handyman, lawn, and cleaning partners via the client referral network, answer general coverage or seasonal-plan questions in open live visitor chat (keeping life-safety emergencies routed to 911 or the local utility emergency line, and keeping alarm/keypad/garage/lockbox/utility-room access codes, permits, service waivers, and payment card numbers strictly inside your external FSM or invoicing portal), track 30-day clicks, and launch your custom domain (such as home-care-pro.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & Saturday consult hours, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal home-care checklists, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Maintenance handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound FSM intake, license/insurance pages, seasonal menus & billing URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound field-service, dispatch, or recurring-invoicing portals",
      },
      {
        capability:
          "Native 30-min consults, homeowner ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for recurring HVAC, plumbing, electrical, handyman, lawn & house-cleaning pros",
      },
      {
        capability:
          "Early-morning/Saturday consult hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For multi-visit residential care programs, seasonal maintenance crews & weekend consult windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your home-maintenance handle free and pick your blueprint",
        description:
          "Choose Tokyo or Tomorrow for HVAC, plumbing & electrical service hubs, Tomorrow/One for handyman & pressure washing, Frappe/Macchiato for lawn care, or Macchiato/Frappe for recurring house cleaning — then upload your banner and download your van, magnet, or invoice QR code.",
      },
      {
        title: "Organize seasonal care plans, safety guidance & external FSM links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair tap-to-call phone numbers, Google Maps service areas, an explicit 911/utility emergency disclaimer, outbound state license/insurance links, non-emergency service intake forms, and zero-commission Venmo or recurring-invoice URLs — plus scheduled seasonal tune-up windows.`,
      },
      {
        title: "Activate Pro consult slots, homeowner ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute diagnostic and care-plan consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer complementary local home-service pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should recurring home-maintenance pros handle life-safety emergencies, permits, and home access codes?",
        answer:
          "Always direct active gas leaks, carbon-monoxide alarms, electrical arcing, burning smells, or active flooding immediately to 911 or the local utility emergency line — never GetAt.Me open live visitor chat or native 30-minute booking forms. Keep field-service dispatch, permit filings, inspection paperwork, written maintenance agreements, recurring billing, and home alarm/keypad/garage/lockbox/utility-room access codes strictly inside your external FSM, CRM, or invoicing software (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this recurring home-maintenance hub connect GetAt.Me's HVAC, handyman, lawn, and cleaning blueprints?",
        answer:
          "Instead of treating every home visit as a one-off job, this playbook pairs licensed HVAC, plumbing, and electrical tune-up workflows with handyman repairs, lawn-care routes, and recurring house-cleaning care plans — so multi-service operators or tightly linked local referral partners can pick the exact starter blueprint they need while sharing one consistent QR-to-consult conversion funnel.",
      },
      {
        question:
          "Can recurring home-maintenance pros link external subscription billing and open weekend consult hours?",
        answer: `Yes. Outbound links to external recurring-membership portals, field-service calendars, state license/insurance pages, Venmo, PayPal, or invoicing software carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute consult slots with owner .ics export, native client star ratings & written testimonials, local referrals, live chat, 30-day analytics, and concierge DNS setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "local-businesses",
      "home-and-design-pros",
    ],
    relatedTemplateSlugs: [
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "mobile-and-field-service-pros",
    path: "/use-cases/mobile-and-field-service-pros",
    source: "use_case_mobile_and_field_service_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Mobile & Field Service Pros",
    description:
      "Unite pool, pest, HVAC, mobile detailing, handyman & lawn routes on one field-service booking bio with truck QR codes & reviews.",
    eyebrow: "Use Case · Mobile & Field Service",
    h1: "One Booking Bio Hub Built for Mobile & Field Service Pros",
    lead: `Route-based, truck- and van-dispatched operators — spanning pool and pest technicians, licensed HVAC, plumbing, and electrical crews, mobile auto detailers, handyman and pressure-washing rigs, and lawn-care pros — turn service-truck decals, gate hangers, yard signs, and printed invoices into booked work when route coverage, safety routing, social proof, and consult booking live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service sections, scheduled seasonal windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute consult calls with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Mobile & Field Service Pros",
    shortSummary:
      "Unite truck- and van-dispatched pool, pest, HVAC, mobile wash, handyman & lawn pros with decal/hanger QR codes, 30-min consults & reviews.",
    problemStatement:
      "Homeowners and drivers scanning a service truck, gate hanger, yard sign, or invoice QR code drop off when service-radius policies, seasonal menus, outbound license/insurance records, client star ratings, and consult scheduling are scattered across missed calls and bare link lists.",
    outcomeHeadline: "One branded route hub for every truck decal, gate hanger & invoice QR scan",
    outcomeBody:
      "Unify GetAt.Me's pool, pest, and exterior, HVAC/plumbing/electrical, mobile auto-detailing, handyman/pressure-washing, and lawn-care blueprints into one mobile & field-service booking-bio workflow — pairing built-in downloadable QR codes, clear 911/Poison Control/utility life-safety guidance, native 30-minute consult scheduling, native client star ratings & written testimonials, and open live visitor chat while keeping external FSM/route dispatch, SDS/chemical logs, permits, written contracts, and invoicing outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable truck-decal, gate-hanger, yard-sign & invoice QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (One, Frappe, Tokyo, Tomorrow, Monokai, and more) so neighbors scan straight from service trucks, wash rigs, backyard gate hangers, yard signs, or printed invoices.`,
        tier: "free",
      },
      {
        title: "Route-coverage prep links, seasonal windows & life-safety routing",
        description: `Group route-radius pins, mobile water/power or gate-width prep notes, and scheduled seasonal openings, tune-ups, or wash promos using ${LINK_TEMPLATE_COUNT} one-click templates — paired with an explicit life-safety disclaimer routing chemical exposure or poisoning, aggressive wildlife or stinging-insect anaphylaxis, electrical pool-equipment or arcing hazards, gas leaks, carbon-monoxide alarms, or active flooding immediately to 911, Poison Control, or the local utility emergency line.`,
        tier: "free",
      },
      {
        title: "Unlimited outbound FSM, license/insurance & quote-intake links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external field-service dispatch portals, photo-estimate or vehicle-size forms, outbound state applicator/contractor license and proof-of-insurance pages (GetAt.Me links out to official external records rather than verifying licenses), and Venmo or external invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute route, quote & diagnostic consult booking",
        description:
          "Capture 30-minute seasonal pool/pest consults, non-emergency diagnostic callbacks, ceramic/detailing walkarounds, or yard and exterior estimates directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour field jobs, route dispatch, Safety Data Sheets (SDS), state pesticide/chemical logs, permits, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Homeowner ratings, field-trade referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from repeat clients, cross-refer trusted local pool, pest, HVAC, plumbing, detailing, handyman, and lawn pros via the client referral network, answer general coverage or scheduling questions in open live visitor chat (keeping emergencies routed to 911, Poison Control, or the local utility emergency line, and keeping gate/padlock/alarm/keypad/garage/lockbox/HOA access codes, SDS/chemical logs, VINs, permits, written waivers, and payment card numbers strictly inside your external FSM, compliance, or invoicing portal), track 30-day clicks, and launch your custom domain (such as field-route.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & Saturday route consult hours, payments & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner consultation windows with custom weekly availability, configure appointment payment settings, publish rich seasonal route-prep updates, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Field-service handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound FSM intake, license/insurance pages, route menus & billing URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound field-service, compliance, or invoicing portals",
      },
      {
        capability:
          "Native 30-min consults, client ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for mobile & field-service pool, pest, HVAC, detailing, handyman & lawn pros",
      },
      {
        capability:
          "Early-morning/Saturday consult hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For multi-truck route operators, seasonal field crews & pros offering weekend consult windows",
      },
    ],
    launchSteps: [
      {
        title: "Claim your field-service handle free and pick a starter blueprint",
        description:
          "Choose One or Frappe for pool, pest & exterior care, Tokyo/Tomorrow for HVAC, plumbing & electrical, Monokai/Tokyo for mobile auto detailing, Tomorrow/One for handyman & pressure washing, or Frappe/Macchiato for lawn care — then upload your rig banner and download your truck-decal, gate-hanger, or invoice QR code.",
      },
      {
        title: "Organize route menus, safety notices & outbound FSM or license links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair tap-to-call phone numbers, Google Maps route coverage pins, an explicit 911/Poison Control/utility emergency disclaimer, outbound state license/insurance links, photo or quote intake forms, and zero-commission Venmo or external invoice URLs — plus scheduled seasonal booking windows.`,
      },
      {
        title: "Activate Pro consult slots, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute route and quote consult requests with .ics export, showcase native client star ratings & written testimonials, cross-refer complementary local mobile and trade pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should mobile and field-service pros handle life-safety emergencies, chemical logs, permits, and access codes?",
        answer:
          "Always direct chemical exposure or poisoning, aggressive wildlife or stinging-insect anaphylaxis, electrical pool-equipment or arcing hazards, active gas leaks, carbon-monoxide alarms, or active flooding immediately to 911, Poison Control, or the local utility emergency line — never GetAt.Me open live visitor chat or native 30-minute booking forms. Keep field-service dispatch, Safety Data Sheets (SDS), state pesticide/chemical logs, permit filings, written waivers, VINs/plates, recurring invoicing, and backyard gate/padlock/alarm/keypad/garage/lockbox/HOA access codes strictly inside your external FSM, compliance, or invoicing portal (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this mobile & field-service hub connect GetAt.Me's pool/pest, HVAC, detailing, handyman, and lawn blueprints?",
        answer:
          "Truck- and van-dispatched field pros share the same real-world conversion loop: a neighbor scans a vehicle decal, gate hanger, yard sign, or invoice QR code and wants coverage area, seasonal menus, proof of local trust, and an easy consult slot. This hub brings all five mobile & field-service starter blueprints together under one consistent QR-to-consult workflow while linking cleanly to each trade's specialized layout.",
      },
      {
        question:
          "Can field-service operators link external dispatch and billing tools and open weekend consult hours?",
        answer: `Yes. Outbound links to external field-service dispatch calendars, photo-estimate portals, state license/insurance verification pages, Venmo, PayPal, or invoicing software carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute consult slots with owner .ics export, native client star ratings & written testimonials, local referrals, live chat, 30-day analytics, and concierge DNS setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "home-maintenance-and-recurring-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "trades-and-home-service-pros",
      "auto-and-mobile-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "moving-hauling-and-delivery-pros",
    path: "/use-cases/moving-hauling-and-delivery-pros",
    source: "use_case_moving_hauling_and_delivery_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Moving, Hauling & Delivery",
    description:
      "Unite local movers, junk haulers & white-glove delivery pros on one booking bio with box-truck QR codes, volume quotes, DOT/COI & reviews.",
    eyebrow: "Use Case · Moving, Hauling & Delivery",
    h1: "One Booking Bio Hub for Moving, Junk Removal & Delivery Pros",
    lead: `Independent local movers, junk-removal haulers, and white-glove or courier delivery pros turn box-truck decals, yard signs, neighborhood door hangers, and printed invoices into booked moves and hauls when volume quotes, DOT/COI links, hazmat safety guidance, social proof, and walk-through scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service sections, scheduled peak-move windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute walk-through or curbside volume-estimate consults with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Moving, Hauling & Delivery Pros",
    shortSummary:
      "Unite local movers, junk-removal haulers & white-glove couriers with box-truck QR codes, volume quotes, DOT/COI links & 30-min consults.",
    problemStatement:
      "Homeowners, renters, and property managers scanning a box-truck decal, yard sign, door hanger, or invoice QR code drop off when curbside volume quotes, USDOT/state mover registration and COI links, prohibited-hazmat rules, client ratings, and walk-through scheduling sit across missed calls and plain link lists.",
    outcomeHeadline: "One branded booking hub for every box-truck, yard-sign & invoice QR scan",
    outcomeBody:
      "Bring GetAt.Me's moving, junk-removal, and delivery blueprint together with complementary handyman, pool/pest exterior, move-out cleaning, and local-service workflows into one cohesive moving, hauling & local delivery booking-bio hub — pairing built-in downloadable QR codes, explicit hazmat/911/utility safety guidance, native 30-minute walk-through or curbside-estimate consults, native client star ratings & written testimonials, and open live visitor chat while keeping external dispatch/routing, inventory manifests, Bills of Lading (BOL), invoicing, and building/gate access codes outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable box-truck, yard-sign, door-hanger & invoice QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Monokai, Tomorrow, Macchiato, One, Frappe, and more) so neighbors and property managers scan straight from box trucks, yard signs, door hangers, or printed invoices.`,
        tier: "free",
      },
      {
        title: "Service-radius prep, peak-move windows & hazmat/911 safety routing",
        description: `Group metro service-radius pins, stair-carry or loading-zone prep notes, and scheduled end-of-month move or cleanout openings using ${LINK_TEMPLATE_COUNT} one-click templates — paired with an explicit safety and compliance disclaimer routing hazardous materials (chemicals, paint/oil/solvents, propane or compressed-gas cylinders, lithium-ion batteries, asbestos, and medical/biohazard waste disposal) or active roadway collisions, downed power/gas lines, structural hazards, and utility emergencies immediately to licensed municipal hazmat authorities, 911, or the local utility emergency line.`,
        tier: "free",
      },
      {
        title: "Unlimited outbound DOT/COI, volume-quote & dispatch links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to external photo/volume quote forms, moving/dispatch portals, outbound FMCSA/USDOT or state mover registration lookup and COI/cargo-insurance verification pages (GetAt.Me links out to official external records rather than verifying DOT registrations or issuing/storing Certificates of Insurance), and Venmo or external invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute walk-through & curbside volume-estimate booking",
        description:
          "Capture 30-minute on-site walk-through calls, curbside volume-estimate slots, or white-glove delivery scoping requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-hour crew moves/hauls, truck dispatch and routing, binding/non-binding written move estimates, tariff/weight tickets, item inventory manifests, Bills of Lading (BOL), valuation/damage claims, transfer-station/donation receipts, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Client ratings, move-day referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from homeowners and businesses, cross-refer trusted local move-out cleaners, handymen, exterior pros, home stagers, and real estate agents via the client referral network, answer general service-area or prohibited-item questions in open live visitor chat (keeping hazmat disposal and roadway/utility emergencies routed to licensed municipal hazmat authorities, 911, or the local utility emergency line, and keeping building/elevator/freight-dock/HOA/driveway/gate/alarm/keypad/lockbox access codes, inventory manifests, Bills of Lading, valuation claims, and payment card numbers strictly inside your external moving, dispatch, or invoicing portal), track 30-day clicks, and launch your custom domain (such as local-haul-pro.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Early-morning & Saturday walk-through hours, payments & badges",
        description:
          "Open early-morning, evening, or Saturday homeowner walk-through and curbside estimate windows with custom weekly availability, configure appointment payment settings, publish rich move-day prep or donation-dropoff updates, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Moving/hauling handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound volume-quote forms, DOT/COI lookup pages, service menus & billing URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound moving, dispatch, compliance, or invoicing portals",
      },
      {
        capability:
          "Native 30-min walk-throughs, client ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent local movers, junk-removal haulers & white-glove or courier delivery pros",
      },
      {
        capability:
          "Early-morning/Saturday estimate hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For multi-truck moving crews, high-volume junk haulers & weekend walk-through schedules",
      },
    ],
    launchSteps: [
      {
        title: "Claim your moving or hauling handle free and pick a starter blueprint",
        description:
          "Choose Monokai or Tomorrow for moving, junk removal & delivery hubs, Tomorrow/One for handyman & pressure washing, One/Frappe for exterior & field care, Macchiato/Frappe for move-out cleaning referrals, or Frappe/Tokyo for local service shops — then upload your box-truck banner and download your truck-decal, yard-sign, door-hanger, or invoice QR code.",
      },
      {
        title: "Organize volume menus, hazmat safety notices & outbound DOT/COI links",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair tap-to-call phone numbers, Google Maps metro service areas, an explicit hazmat/911/utility safety disclaimer, outbound FMCSA/USDOT or state mover registration and COI/cargo-insurance verification URLs, photo or volume-estimate intake forms, and zero-commission Venmo or external invoicing links — plus scheduled peak-move windows.`,
      },
      {
        title: "Activate Pro walk-through slots, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute walk-through and curbside volume-estimate consults with .ics export, showcase native client star ratings & written testimonials, cross-refer complementary local cleaners, handymen, and real estate pros, answer general questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should movers, junk haulers, and delivery pros handle hazardous materials, Bills of Lading, and access codes?",
        answer:
          "Always direct hazardous materials — such as chemicals, paint/oil/solvents, propane or compressed-gas cylinders, lithium-ion batteries, asbestos, and medical or biohazard waste — to licensed municipal hazmat authorities, and direct active roadway collisions, downed power/gas lines, structural hazards, or utility emergencies immediately to 911 or the local utility emergency line, never GetAt.Me open live visitor chat or native 30-minute booking forms. Keep truck dispatch and routing, binding/non-binding estimates, item inventory manifests, Bills of Lading (BOL), valuation/damage claims, transfer-station/donation receipts, invoicing/card payments, and building/elevator/freight-dock/HOA/driveway/gate/alarm/keypad/lockbox access codes strictly inside your external moving, dispatch, or invoicing portal (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this moving, hauling & delivery hub connect GetAt.Me's local-service blueprints?",
        answer:
          "Move days and property cleanouts rarely happen in isolation: customers hiring a local mover, junk hauler, or white-glove delivery crew often also need a move-out cleaner, handyman, exterior clean-up pro, or neighborhood service shop. This hub unites GetAt.Me's moving & hauling blueprint alongside handyman/pressure-washing, pool/pest exterior, house-cleaning/move-out, and local-service blueprints into one consistent QR-to-quote referral workflow.",
      },
      {
        question:
          "Can movers and haulers link external dispatch, DOT/COI, and billing tools and open weekend estimate hours?",
        answer: `Yes. Outbound links to external dispatch/routing calendars, volume-estimate forms, official USDOT/state mover registration and COI/cargo-insurance verification pages (GetAt.Me links out to external records rather than verifying DOT registrations or issuing COIs), Venmo, PayPal, or invoicing software carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute walk-through slots with owner .ics export, native client star ratings & written testimonials, local referrals, live chat, 30-day analytics, and concierge DNS setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "mobile-and-field-service-pros",
      "notaries-and-mobile-signing-pros",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
    ],
    relatedTemplateSlugs: [
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "handyman-pressure-washing-booking-bio",
      "pool-pest-exterior-service-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "notaries-and-mobile-signing-pros",
    path: "/use-cases/notaries-and-mobile-signing-pros",
    source: "use_case_notaries_and_mobile_signing_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Notaries & Signing Pros",
    description:
      "Unite mobile notaries, loan signing agents, apostille couriers & RON pros on one booking bio with folder QR, UPL/PII notices & reviews.",
    eyebrow: "Use Case · Notaries & Signing Pros",
    h1: "One Booking Bio Hub for Mobile Notaries & Signing Pros",
    lead: `Independent commissioned mobile notaries, loan signing agents, apostille couriers, and Remote Online Notarization (RON) providers turn business cards, closing folders, title-office leave-behinds, and printed invoices into booked signing windows when credential links, travel-radius notes, UPL and sensitive-PII/PHI safety disclaimers, social proof, and weekday scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service sections, scheduled end-of-month closing availability, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute weekday signing-window requests with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Notaries & Mobile Signing Pros",
    shortSummary:
      "Unite mobile notaries, loan signing agents, apostille couriers & RON pros with folder QR codes, commission/E&O links & 30-min slots.",
    problemStatement:
      "Title officers, attorneys, families, and borrowers scanning a business-card, closing-folder, or invoice QR code drop off when state commission verification, NNA/E&O proof, statutory fee schedules, hospital or travel-radius notes, UPL boundaries, client ratings, and signing-window scheduling are scattered across missed voicemails and plain link lists.",
    outcomeHeadline: "One branded booking hub for every card, closing-folder & invoice QR scan",
    outcomeBody:
      "Bring GetAt.Me's mobile notary & signing-agent blueprint together with complementary consultant booking, local-service hub, real-estate agent, and moving/hauling workflows into one cohesive mobile notary & signing-agent booking-bio hub — pairing built-in downloadable QR codes, explicit UPL and sensitive-PII/PHI/non-HIPAA disclaimers, native 30-minute weekday signing-window requests, native client star ratings & written testimonials, and open live visitor chat while keeping external RON audio-video sessions, 60–90 minute closing packages, eJournals, title/escrow dispatch, apostille tracking, and invoicing outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable business-card, closing-folder & invoice QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Tomorrow, Mocha, Tokyo, Frappe, Monokai, and more) so title teams, borrowers, and families scan straight from business cards, closing folders, or printed invoices.`,
        tier: "free",
      },
      {
        title: "Travel-radius notes, closing surges & UPL/PII/PHI safety routing",
        description: `Group metro travel-radius pins, hospital/assisted-living/title-office availability notes, and scheduled end-of-month closing windows using ${LINK_TEMPLATE_COUNT} one-click templates — paired with an explicit Unauthorized Practice of Law (UPL) disclaimer (notaries are not attorneys and cannot provide legal advice, explain legal effects, draft legal documents, or select which notarial act/certificate such as acknowledgment vs. jurat applies) and a strict privacy notice warning visitors NEVER to submit SSNs, loan packets, government ID photos/numbers, dates of birth, bank/wire info, notarizable documents, patient health/medical details (PHI), capacity notes, or hospital room, facility, building, gate, door, or lockbox access codes in bio-page chat or booking notes (GetAt.Me is not a HIPAA portal).`,
        tier: "free",
      },
      {
        title: "Unlimited outbound commission, NNA, E&O, fee & RON links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to official state notary commission lookup portals, NNA signing profiles, notary bond & E&O insurance pages (GetAt.Me links out to official external records rather than verifying commissions or certifying credentials), state statutory fee schedules, external state-approved RON platforms, title/escrow portals, and Venmo or external invoicing portals with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute weekday signing-window & coordination booking",
        description:
          "Capture 30-minute signing-coordination calls or standard single-document notarization window requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping multi-document 60–90 minute real-estate closing packages, title/escrow signing-order dispatch, lawful personal-appearance and government-ID verification, state-approved RON audio-video sessions, notarial eJournals, apostille/Secretary of State courier tracking, and external invoicing outbound with zero commission.",
        tier: "pro",
      },
      {
        title: "Client ratings, closing-team referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from signers and escrow officers, cross-refer trusted local real estate agents, consultants, movers, and local service pros via the client referral network, answer general travel-radius, witness, or scheduling questions in open live visitor chat (keeping all UPL questions routed to a licensed attorney and keeping SSNs, loan packets, ID photos, dates of birth, bank/wire info, notarizable documents, PHI, capacity notes, and hospital/facility/building/lockbox access codes strictly inside external title, escrow, or RON portals), track 30-day clicks, and launch your custom domain (such as mobile-notary.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Evening & Saturday signing hours, payment settings & badges",
        description:
          "Open early-morning, evening, or Saturday signing-window coordination hours with custom weekly availability, configure appointment payment settings, publish rich witness-prep or apostille-checklist updates, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Notary handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound commission/NNA/E&O links, statutory fee schedules, RON portals & billing URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound title, escrow, RON, compliance, or invoicing portals",
      },
      {
        capability:
          "Native 30-min signing slots, client ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent mobile notaries, loan signing agents, apostille couriers & RON providers",
      },
      {
        capability:
          "Evening/Saturday signing hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For high-volume signing agents, hospital/assisted-living mobile notaries & weekend closing schedules",
      },
    ],
    launchSteps: [
      {
        title: "Claim your notary handle free and pick a starter blueprint",
        description:
          "Choose Tomorrow or Mocha for mobile notary & loan signing hubs, Mocha/Tokyo for real estate and consultant referral partners, Frappe/Tokyo for neighborhood storefront services, or Monokai/Tomorrow for closing-day moving referrals — then upload your cover banner and download your business-card, closing-folder, or invoice QR code.",
      },
      {
        title: "Organize commission/E&O links, UPL/PII notices & external RON URLs",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair tap-to-call phone numbers, Google Maps travel-radius pins, hospital/assisted-living/title-office availability notes, an explicit UPL and sensitive-PII/PHI/non-HIPAA disclaimer, outbound state commission lookup, NNA profile, notary bond/E&O insurance, statutory fee-schedule pages, and zero-commission external RON or invoicing links — plus scheduled end-of-month closing windows.`,
      },
      {
        title: "Activate Pro signing-window slots, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday signing-window requests with .ics export, showcase native client star ratings & written testimonials, cross-refer complementary local real estate, consulting, and moving pros, answer general scheduling questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should mobile notaries handle UPL boundaries, sensitive PII/PHI, and external RON or escrow portals?",
        answer:
          "Always state clearly that commissioned notaries are not attorneys and cannot provide legal advice, explain legal effects of documents, draft legal documents, or select which notarial act/certificate (acknowledgment vs. jurat) applies (Unauthorized Practice of Law / UPL). Warn visitors NEVER to submit SSNs, loan packets, government ID photos or driver's license numbers, dates of birth, bank/wire info, notarizable documents, patient health/medical details (PHI), capacity/competency notes, or hospital room, assisted-living, building, gate, door, or lockbox access codes in GetAt.Me open live visitor chat or native booking notes (GetAt.Me is not a HIPAA portal). Keep lawful personal-appearance and ID checks, 60–90 minute multi-document closings, title/escrow signing-order dispatch, state-approved RON sessions, notarial eJournals, apostille tracking, and external invoicing strictly inside dedicated external tools (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this notaries & mobile signing hub connect GetAt.Me's consulting, real-estate, moving, and local-service blueprints?",
        answer:
          "Real-estate closings, estate signings, and business transactions naturally bring together mobile notaries, loan signing agents, real estate agents, solo consultants, moving crews, and local service shops. This hub unites GetAt.Me's mobile notary & signing-agent blueprint alongside consultant booking, real estate agent, moving/hauling, and local-service blueprints into one consistent QR-to-signing referral workflow.",
      },
      {
        question:
          "Can mobile notaries link external commission lookup, RON, and billing tools and open evening or weekend hours?",
        answer: `Yes. Outbound links to official state commission verification portals, NNA signing profiles, notary bond/E&O insurance pages (GetAt.Me links out to external records rather than verifying commissions or certifying credentials), statutory fee schedules, state-approved RON platforms, Venmo, PayPal, or invoicing software carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute signing-window slots with owner .ics export, native client star ratings & written testimonials, local referrals, live chat, 30-day analytics, and concierge DNS setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly early-morning, evening, and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "consultants",
      "local-businesses",
      "home-and-design-pros",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ],
    relatedTemplateSlugs: [
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "moving-junk-removal-delivery-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "bookkeepers-and-tax-pros",
    path: "/use-cases/bookkeepers-and-tax-pros",
    source: "use_case_bookkeepers_and_tax_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Bookkeepers & Tax Pros",
    description:
      "Unite bookkeepers, EAs, tax preparers & solo CPAs on one booking bio with folder QR, PTIN/CPA/portal links, PII notices & reviews.",
    eyebrow: "Use Case · Bookkeepers & Tax Pros",
    h1: "One Booking Bio Hub for Bookkeepers, Tax Preparers & Solo CPAs",
    lead: `Independent bookkeepers, enrolled agents (EAs), tax preparers, and solo CPAs turn business cards, email signatures, printed client tax-organizer folders, and LinkedIn visits into booked discovery and tax-season consultations when credential links, encrypted portal routing, non-CPA licensing-scope and IRS/financial-PII safety disclaimers, social proof, and weekday scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service sections, scheduled filing-season cutoff windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute weekday consultation booking with owner .ics export, native client star ratings & written testimonials, local partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    audienceName: "Bookkeepers & Tax Pros",
    shortSummary:
      "Unite bookkeepers, EAs, tax preparers & solo CPAs with card/folder QR codes, PTIN/portal links, PII notices & 30-min slots.",
    problemStatement:
      "Small-business owners and tax clients scanning a business-card, email-signature, or client-folder QR code drop off when IRS PTIN or CPA credential links, encrypted client portals, tax-season cutoff dates, licensing-scope notices, client reviews, and consultation scheduling are scattered across email threads and plain link lists.",
    outcomeHeadline: "One branded booking hub for every card, email & client-folder QR scan",
    outcomeBody:
      "Bring GetAt.Me's bookkeeper, tax-prep & CPA blueprint together with complementary consultant booking, local-service hub, mobile notary, and freelancer portfolio workflows into one cohesive bookkeeping & tax-pro booking-bio hub — pairing built-in downloadable QR codes, explicit non-CPA licensing-scope and IRS/financial-PII safety disclaimers, native 30-minute weekday consultation slots, native client star ratings & written testimonials, and open live visitor chat while keeping external encrypted client portals, e-filing, Form 8879 e-signatures, general-ledger bookkeeping, payroll, and invoicing outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable business-card, email-signature & client-folder QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Mocha, Tomorrow, Tokyo, Frappe, One, and more) so business owners and families scan straight from business cards, email signatures, or tax-organizer folders.`,
        tier: "free",
      },
      {
        title: "Tax-season cutoffs & explicit non-CPA scope and IRS/financial-PII notice",
        description: `Group office hours, scheduled filing-season intake windows, and document-submission cutoff reminders using ${LINK_TEMPLATE_COUNT} one-click templates — paired with an explicit licensing-scope and privacy disclaimer stating that only state-licensed CPAs or registered CPA firms may use the CPA title or perform attest/audit, review, or compilation services (non-CPA bookkeepers cannot provide attest/audit services or hold themselves out as CPAs, and unenrolled PTIN preparers have limited IRS representation rights compared to CPAs, Enrolled Agents, and attorneys), that a GetAt.Me bio page is informational and scheduling only (never formal tax, accounting, financial, or legal advice, and creates no engagement without a signed engagement letter), and warning visitors NEVER to submit SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank account or routing numbers, payroll records, or QuickBooks, Xero, or accounting logins in bio-page chat or booking notes.`,
        tier: "free",
      },
      {
        title: "Unlimited outbound PTIN, CPA/EA, ProAdvisor & encrypted portal links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to official IRS PTIN directory, state board of accountancy CPA lookup, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor verification pages (GetAt.Me links out to official external records rather than verifying licenses, PTINs, or certifications), external encrypted client portals, engagement-letter links, and PayPal or external invoicing software with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute weekday discovery & tax-season consultation booking",
        description:
          "Capture 30-minute bookkeeping discovery calls and tax-season consultation requests directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping encrypted tax-document vaults, engagement letters, Form 8879 e-signatures, IRS and state e-filing, general-ledger bookkeeping (QuickBooks/Xero), payroll processing, and recurring client invoicing strictly inside external accounting and portal tools with zero commission.",
        tier: "pro",
      },
      {
        title: "Client ratings, local partner referrals, live chat & custom domain",
        description:
          "Showcase native client star ratings & written testimonials from business owners and tax clients, cross-refer trusted local consultants, mobile notaries, freelancers, and local service pros via the client referral network, answer general onboarding, document-cutoff, or scheduling questions in open live visitor chat (keeping formal tax or accounting advice inside signed engagements and keeping SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank routing numbers, payroll records, and accounting logins strictly inside external encrypted client portals), track 30-day clicks, and launch your custom domain (such as clearbooks-tax.example) via Pro concierge DNS setup.",
        tier: "pro",
      },
      {
        title: "Tax-season evening & Saturday hours, payment settings & badges",
        description:
          "Open extended tax-season evening or Saturday consultation hours with custom weekly availability, configure appointment payment settings, publish rich filing-deadline or checklist posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Practice handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound PTIN/CPA/EA/ProAdvisor links, encrypted client portals & billing URLs",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound encrypted portals, credential lookups, engagement letters, or invoicing tools",
      },
      {
        capability:
          "Native 30-min consult slots, client ratings, referrals, live chat, 30-day analytics & domain",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent bookkeepers, enrolled agents (EAs), tax preparers & solo CPAs",
      },
      {
        capability:
          "Tax-season evening/Saturday hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy filing-season schedules, advisory practices & extended weekend consult availability",
      },
    ],
    launchSteps: [
      {
        title: "Claim your practice handle free and pick a starter blueprint",
        description:
          "Choose Mocha or Tomorrow for bookkeeping, tax-prep & solo CPA hubs, Mocha/Tokyo for advisory consultant partners, Frappe/Tokyo for local storefront offices, or Tomorrow/Mocha for mobile notary referral partners — then upload your cover banner and download your business-card, email-signature, or client-folder QR code.",
      },
      {
        title: "Organize PTIN/CPA links, scope/PII notices & external encrypted portals",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair website, email, tap-to-call phone, LinkedIn, Google Maps office pins, an explicit non-CPA licensing-scope and sensitive IRS/financial-PII safety disclaimer, outbound IRS PTIN, state board CPA lookup, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor links, and zero-commission external encrypted client-portal or invoicing links — plus scheduled filing-season cutoff windows.`,
      },
      {
        title: "Activate Pro consult slots, client ratings, referrals & domain",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday discovery and tax-season consults with .ics export, showcase native client star ratings & written testimonials, cross-refer complementary local consultants, mobile notaries, and small-business pros, answer general onboarding questions in live chat, and launch on your branded domain.`,
      },
    ],
    faqs: [
      {
        question:
          "How should bookkeepers, tax preparers, and solo CPAs handle licensing scope, sensitive IRS/financial PII, and external portals?",
        answer:
          "State clearly that only state-licensed CPAs or registered CPA firms may use the CPA title or perform attest/audit, review, or compilation services (independent bookkeepers who are not licensed CPAs cannot provide attest/audit services or hold themselves out as CPAs, and unenrolled PTIN preparers have limited IRS representation rights compared to CPAs, Enrolled Agents, and attorneys). Clarify that your GetAt.Me bio page is informational and scheduling only — never formal tax, accounting, financial, or legal advice — and creates no engagement without a signed engagement letter. Warn visitors NEVER to submit SSNs, ITINs, EINs, W-2s, 1099s, K-1s, tax returns, IRS notices, bank account or routing numbers, payroll records, or QuickBooks, Xero, or accounting logins in GetAt.Me open live visitor chat or native booking notes; route all tax documents, Form 8879 e-signatures, e-filing, bookkeeping, payroll, and invoicing strictly through external encrypted client portals and accounting platforms (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this bookkeepers & tax pros hub connect GetAt.Me's consultant, local-service, mobile notary, and freelancer blueprints?",
        answer:
          "Small-business finances, entity filings, and real-estate or estate closings naturally bring together independent bookkeepers, enrolled agents, solo CPAs, advisory consultants, mobile notaries, freelancers, and local service businesses. This hub unites GetAt.Me's bookkeeper, tax-prep & CPA blueprint alongside consultant booking, local-service hub, mobile notary, and freelancer portfolio blueprints into one consistent QR-to-consultation referral workflow.",
      },
      {
        question:
          "Can bookkeepers and tax pros link external PTIN/CPA lookups, encrypted portals, and billing tools and open tax-season weekend hours?",
        answer: `Yes. Outbound links to official IRS PTIN, state board of accountancy CPA lookup, Enrolled Agent, QuickBooks ProAdvisor, and Xero Advisor verification pages (GetAt.Me links out to official external records rather than verifying licenses or certifying credentials), external encrypted client portals, engagement-letter systems, PayPal, or accounting/invoicing software carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute consultation slots with owner .ics export, native client star ratings & written testimonials, local referrals, live chat, 30-day analytics, and concierge DNS setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly tax-season evening and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "insurance-and-financial-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "freelancers",
      "coaches",
    ],
    relatedTemplateSlugs: [
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "notary-mobile-signing-agent-bio",
      "freelancer-portfolio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "insurance-and-financial-pros",
    path: "/use-cases/insurance-and-financial-pros",
    source: "use_case_insurance_and_financial_pros",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "Link-in-Bio for Insurance & Financial Pros",
    description:
      "Unite insurance brokers, Medicare pros & fiduciary advisors on one booking bio with NIPR/FINRA/SEC links, compliance/PII notices & QR.",
    eyebrow: "Use Case · Insurance & Financial Pros",
    h1: "One Booking Bio Hub for Insurance Brokers & Financial Advisors",
    lead: `Independent insurance brokers and agents, Medicare and benefits specialists, and independent fiduciary financial advisors turn business cards, email signatures, annual policy-review folders, seminar handouts, and LinkedIn visits into booked discovery calls when official NIPR, FINRA BrokerCheck, and SEC IAPD lookup links, carrier or compliance-archived firm portals, explicit regulatory and sensitive-PII/PHI safety disclaimers, and weekday scheduling live on one hub. Start Free forever with ${THEME_COUNT} built-in dark themes, collapsible service sections, scheduled open-enrollment windows, and built-in downloadable profile QR code sharing — then scale into Pro (${PRO_PRICE_LABEL}) for native 30-minute weekday policy-review and retirement-readiness booking with owner .ics export, concierge custom domain setup, local partner referrals, 30-day analytics, and optional firm-approved reviews or live visitor chat.`,
    audienceName: "Insurance & Financial Pros",
    shortSummary:
      "Unite insurance brokers, benefits specialists & financial advisors with QR codes, NIPR/FINRA/SEC links, compliance notices & 30-min slots.",
    problemStatement:
      "Prospective policyholders and advisory households scanning a business-card, email-signature, or policy-folder QR code drop off when NIPR or state insurance license lookups, FINRA BrokerCheck and SEC IAPD disclosures, carrier or compliance-archived firm portals, regulatory boundaries, and consultation scheduling are scattered across emails and plain link lists.",
    outcomeHeadline: "One compliance-ready booking hub for every card, email & folder QR scan",
    outcomeBody:
      "Bring GetAt.Me's insurance broker & financial advisor blueprint together with complementary bookkeeper & tax-prep, consultant booking, mobile notary, and local-service hub workflows into one cohesive insurance & financial-pro booking-bio hub — pairing built-in downloadable QR codes, explicit FINRA/SEC/CMS/state-insurance compliance, recordkeeping, and PII/PHI/non-HIPAA safety disclaimers, native 30-minute weekday consultation slots, concierge custom domain DNS setup, and optional firm-approved reviews or live chat while keeping external carrier quote portals, custodian platforms, compliance-archived firm portals, underwriting, policy binding, and billing outbound with zero GetAt.Me commission.",
    featureHighlights: [
      {
        title: "Downloadable business-card, email-signature & policy-folder QR sharing",
        description: `Launch Free forever with a built-in downloadable profile QR code and ${THEME_COUNT} dark themes (Tokyo, Mocha, Tomorrow, Frappe, One, and more) so households and business owners scan straight from business cards, email signatures, seminar packets, or annual review folders.`,
        tier: "free",
      },
      {
        title: "Open-enrollment windows & explicit FINRA/SEC/state-DOI & PII/PHI notice",
        description: `Group office hours, Medicare Annual Enrollment Period (AEP) or ACA open-enrollment links, and review-season reminders using ${LINK_TEMPLATE_COUNT} one-click templates — paired with an explicit regulatory and privacy disclaimer stating that a GetAt.Me bio page is informational and scheduling only (never personalized investment advice, securities solicitation, insurance underwriting, or binding coverage; no performance guarantees; fiduciary vs. non-fiduciary capacity depends on registration, capacity, and a signed written advisory or broker agreement, and visiting or messaging creates no advisory, fiduciary, or broker-client relationship and never binds coverage), that advisors and licensed producers must follow broker-dealer, RIA, CMS/carrier, and state insurance pre-approval, recordkeeping/archiving (SEC Rule 17a-4, Advisers Act Rule 204-2, FINRA Rule 4511), and testimonial/advertising disclosure rules (SEC Marketing Rule / Advisers Act Rule 206(4)-1, FINRA Rule 2210, and state insurance regulations) before enabling public reviews, live visitor chat, or marketing claims, and warning visitors NEVER to submit SSNs, policy numbers, health/medical records (PHI — GetAt.Me is not a HIPAA portal), brokerage account numbers, or carrier/custodian logins in bio-page chat or booking notes.`,
        tier: "free",
      },
      {
        title: "Unlimited outbound NIPR, FINRA BrokerCheck, SEC IAPD & portal links",
        description: `Expand past ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites) into unlimited links on ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) — pointing to official NIPR and state Department of Insurance license lookups, FINRA BrokerCheck (brokercheck.finra.org), SEC IAPD (adviserinfo.sec.gov), Form ADV Part 2 / CRS disclosures (GetAt.Me links out to official external registries rather than verifying insurance licenses, Series registrations, fiduciary status, or RIA credentials), external carrier quote portals, compliance-archived firm client portals, and custodian platforms with zero GetAt.Me commission.`,
        tier: "premium",
      },
      {
        title: "Native 30-minute weekday policy-review & retirement-readiness booking",
        description:
          "Capture 30-minute policy-review calls, Medicare or benefits orientation intros, and retirement-readiness discovery consultations directly on your hub (default Mon–Fri 9–5) with one-click owner .ics calendar export on Pro — keeping insurance quoting, underwriting, policy binding, securities execution, Form ADV delivery, regulatory communication archiving, and carrier or advisory billing strictly inside external carrier, custodian, and compliance-archived firm portals with zero commission.",
        tier: "pro",
      },
      {
        title: "Concierge custom domain, partner referrals, analytics & optional proof",
        description:
          "Launch your branded custom domain (such as harborview-ins.example) via Pro concierge DNS setup, track 30-day clicks and booking trends, cross-refer trusted local bookkeepers, tax pros, estate consultants, mobile notaries, and neighborhood service pros via the client referral network, and optionally enable native client star ratings, written testimonials, or open live visitor chat ONLY when pre-approved, disclosed, and archived under your broker-dealer, RIA, CMS, or state insurance compliance policies (keeping SSNs, policy numbers, health/medical records, brokerage account numbers, and carrier logins strictly inside encrypted carrier or firm portals).",
        tier: "pro",
      },
      {
        title: "Open-enrollment evening & Saturday hours, payment settings & badges",
        description:
          "Open extended Medicare AEP, ACA open-enrollment, or year-end planning evening and Saturday consultation hours with custom weekly availability, configure appointment payment settings where permitted, publish compliance-approved educational checklist posts, and submit Verified & Vetted badge applications on ProMax.",
        tier: "promax",
      },
    ],
    tierMappingRows: [
      {
        capability: `Practice handle, ${THEME_COUNT} dark themes, downloadable QR code, collapsible sections & scheduled links`,
        tier: "Free forever",
        details: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites = ${FREE_MAX_LINKS} max) & basic view/click totals`,
      },
      {
        capability:
          "Unlimited outbound NIPR/FINRA/SEC lookup links, carrier quote portals & compliance-archived firm portals",
        tier: `${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL})`,
        details:
          "Unlimited links with zero GetAt.Me commission on outbound verification registries, carrier quote tools, firm portals, or custodian links",
      },
      {
        capability:
          "Native 30-min consult slots, concierge custom domain, referrals, 30-day analytics & optional firm-approved proof/chat",
        tier: `${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL})`,
        details:
          "Recommended for independent insurance brokers/agents, Medicare & benefits specialists & fiduciary financial advisors",
      },
      {
        capability:
          "Open-enrollment evening/Saturday hours, payment settings, rich posts & badge applications",
        tier: `${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL})`,
        details:
          "For busy AEP/open-enrollment schedules, year-end advisory reviews & extended weekend consult availability",
      },
    ],
    launchSteps: [
      {
        title: "Claim your practice handle free and pick a starter blueprint",
        description:
          "Choose Tokyo or Mocha for insurance broker & financial advisor hubs, Mocha/Tomorrow for bookkeeper & tax-pro referral partners, Mocha/Tokyo for advisory consultant partners, or Tomorrow/Mocha for mobile notary closing partners — then upload your cover banner and download your business-card, email-signature, or policy-folder QR code.",
      },
      {
        title: "Organize NIPR/FINRA/SEC links, compliance/PII notices & external portals",
        description: `Use collapsible sections and GetAt.Me's ${LINK_TEMPLATE_COUNT} one-click templates to pair website, email, tap-to-call phone, LinkedIn, Google Maps office pins, explicit FINRA/SEC/CMS/state-insurance regulatory compliance, recordkeeping, and sensitive PII/PHI safety disclaimers, outbound NIPR / state DOI, FINRA BrokerCheck, and SEC IAPD lookup links, and zero-commission external carrier quote or compliance-archived firm portal links — plus scheduled open-enrollment windows.`,
      },
      {
        title: "Activate Pro consult slots, custom domain, partner referrals & optional blocks",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture 30-minute weekday policy-review and retirement-readiness discovery consults with .ics export, launch on your branded custom domain via concierge DNS setup, track 30-day analytics, cross-refer complementary local bookkeepers, consultants, and mobile notaries, and enable client ratings or live chat strictly if pre-approved and archived under firm policy.`,
      },
    ],
    faqs: [
      {
        question:
          "How should insurance brokers and financial advisors handle FINRA/SEC/state-DOI compliance, archiving, and sensitive PII/PHI?",
        answer:
          "State clearly that your GetAt.Me bio page is informational and scheduling only — never personalized investment advice, securities solicitation, insurance underwriting, or binding coverage, with zero performance guarantees — and creates no advisory, fiduciary, or broker-client relationship without a signed written agreement (fiduciary vs. non-fiduciary capacity depends on registration and capacity). Advisors and licensed insurance producers must follow broker-dealer, RIA, CMS/carrier, and state insurance pre-approval, communication recordkeeping/archiving (SEC Rule 17a-4, Advisers Act Rule 204-2, FINRA Rule 4511), and testimonial/advertising disclosure rules (SEC Marketing Rule / Advisers Act Rule 206(4)-1, FINRA Rule 2210, and state insurance regulations) before enabling public reviews, live visitor chat, or marketing claims (and can keep public reviews or live chat disabled if firm policy restricts unarchived communications or testimonials). Warn visitors NEVER to submit SSNs, policy numbers, health/medical records (PHI — GetAt.Me is not a HIPAA portal), brokerage account numbers, or carrier/custodian logins in GetAt.Me open live visitor chat or native booking notes; route all quotes, applications, underwriting, and account records strictly through encrypted carrier or compliance-archived firm portals (outbound links carry zero GetAt.Me commission across every tier).",
      },
      {
        question:
          "How does this insurance & financial pros hub connect GetAt.Me's bookkeeper, consultant, mobile notary, and local-service blueprints?",
        answer:
          "Household retirement planning, business protection, estate documentation, and tax coordination naturally connect independent insurance brokers, fiduciary financial advisors, bookkeepers, solo CPAs, advisory consultants, mobile notaries, and local service businesses. This hub unites GetAt.Me's insurance broker & financial advisor blueprint alongside bookkeeper & tax-prep, consultant booking, mobile notary, and local-service hub blueprints into one consistent QR-to-consultation referral workflow.",
      },
      {
        question:
          "Can insurance brokers and financial advisors link NIPR, BrokerCheck, SEC IAPD, and carrier portals and open enrollment-season weekend hours?",
        answer: `Yes. Outbound links to official NIPR and state Department of Insurance license lookups, FINRA BrokerCheck (brokercheck.finra.org), SEC IAPD (adviserinfo.sec.gov), Form ADV Part 2 / CRS disclosures (GetAt.Me links out to official external registries rather than verifying licenses, Series registrations, fiduciary status, or RIA credentials), external carrier quote portals, and compliance-archived firm or custodian portals carry zero GetAt.Me commission across every tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes default Monday–Friday 9:00 AM–5:00 PM 30-minute consultation slots with owner .ics export, concierge custom domain DNS setup, local referrals, 30-day analytics, and optional firm-approved ratings or live chat — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly open-enrollment evening and Saturday hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "carrd",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "coaches",
    ],
    relatedTemplateSlugs: [
      "insurance-broker-financial-advisor-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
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
