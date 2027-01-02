import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { LINK_TEMPLATES } from "@/lib/link-templates";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { SEO_LAST_MODIFIED } from "./sections";
import type { CompetitorComparison, ComparisonSlug } from "./types";

const THEME_COUNT = BUILT_IN_THEMES.length;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;
const FREE_MAX_LINKS = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
const FREE_LINKS_LABEL = `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites, up to ${FREE_MAX_LINKS} total)`;
const PRO_PRICE_LABEL = `${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly)`;
const PREMIUM_PRICE_LABEL = `${PLAN_CATALOG.premium.price.annual} annual (${PLAN_CATALOG.premium.price.month} monthly)`;
const PROMAX_PRICE_LABEL = `${PLAN_CATALOG.promax.price.annual} annual (${PLAN_CATALOG.promax.price.month} monthly)`;

export const COMPARISON_DISCLAIMER =
  "Third-party plan structures and capabilities reviewed December 2026; check each provider's website for current pricing and plan terms.";

export const COMPARISON_PAGES: readonly CompetitorComparison[] = [
  {
    slug: "linktree",
    path: "/compare/linktree",
    source: "compare_linktree",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
    title: "GetAt.Me vs Linktree (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Linktree on plans, custom domains, native bookings, client reviews, live chat, and referrals. Start free and upgrade when ready.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Linktree: Links vs Client Conversion",
    lead: `Linktree is the recognizable default for a plain list of buttons. GetAt.Me starts Free forever and scales to Pro (${PRO_PRICE_LABEL}) with native booking forms, 30-day analytics, client reviews, referrals, live messaging, and concierge custom domain setup.`,
    competitorName: "Linktree",
    competitorCategory: "Classic Link List",
    shortSummary:
      "Compare native bookings, concierge custom domains, reviews, live messaging, and Pro pricing against Linktree.",
    verdictHeadline: "Choose GetAt.Me when your bio link needs to book calls and build trust",
    verdictBody: `Linktree wins if you only want unlimited free links with zero setup and do not mind linktr.ee URLs. GetAt.Me wins for consultants, coaches, freelancers, and service creators who want native bookings, client testimonials, live visitor chat, referral tracking, and a custom domain under one ${PLAN_CATALOG.pro.price.annual} annual Pro plan.`,
    competitorFreeTier: "Free tier available (unlimited links, Linktree branding)",
    competitorPaidSummary:
      "Multiple paid tiers (Starter, Pro, Premium — see linktr.ee/pricing for current rates)",
    competitorCustomDomain: "No native custom domain on standard plans (stays on linktr.ee)",
    competitorBooking: "Third-party embed / paid commerce add-ons",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in themes`,
        competitor: "Free tier with unlimited links and Linktree branding",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} for unlimited links; ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL}`,
        competitor: "Starter, Pro, and Premium paid tiers (check linktr.ee/pricing)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax (concierge DNS setup)",
        competitor: "No native custom domain on standard plans (stays on linktr.ee)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "Third-party embed / paid commerce add-ons",
      },
      {
        feature: "Ratings & client reviews",
        getAtMe: "Built-in social proof showcase on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Included on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Client referral network",
        getAtMe: "Included on Pro; referral commissions tracking on ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic totals on Free; 30-day trends & daily breakdown on Pro",
        competitor: "Basic analytics on Free; expanded history on paid tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You need unlimited outbound links on a free tier immediately and do not need booking or reviews.",
      "You already rely on Linktree's commerce integrations or Instagram auto-reply workflows.",
      "You prefer staying on a linktr.ee URL and have no plans to connect a custom domain.",
    ],
    chooseGetAtMePoints: [
      `You want a custom domain via concierge DNS setup on Pro (${PRO_PRICE_LABEL}) instead of staying locked to linktr.ee.`,
      "You want visitors to book appointments, read verified client reviews, and message you directly without bouncing across separate tools.",
      `You want a clear tier ladder — Free forever, ${PLAN_CATALOG.premium.name} (${PLAN_CATALOG.premium.price.annual} annual), ${PLAN_CATALOG.pro.name} (${PLAN_CATALOG.pro.price.annual} annual), and ${PLAN_CATALOG.promax.name} (${PLAN_CATALOG.promax.price.annual} annual).`,
    ],
    migrationSteps: [
      {
        title: "Claim your getat.me handle for free",
        description: `Create your free account in under 2 minutes with no credit card required and choose one of ${THEME_COUNT} built-in themes.`,
      },
      {
        title: `Add your top links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Start with your ${FREE_LINK_LIMIT} highest-converting links (unlock up to ${FREE_MAX_LINKS} free links via friend invites) or upgrade to ${PLAN_CATALOG.premium.name}/${PLAN_CATALOG.pro.name} for unlimited links and collapsible sections.`,
      },
      {
        title: "Swap your social bio URL and turn on Pro conversion tools",
        description:
          "Replace linktr.ee/yourname in your bio, then activate Pro bookings, testimonials, live messaging, and concierge custom domain setup whenever you are ready.",
      },
    ],
    faqs: [
      {
        question: "Does Linktree offer a custom domain like GetAt.Me Pro?",
        answer:
          "No. Linktree does not natively support mapping a custom domain on its standard self-serve plans, so your page remains at linktr.ee/yourname. GetAt.Me includes concierge custom domain DNS setup on Pro and ProMax.",
      },
      {
        question: "How does GetAt.Me Pro pricing compare to Linktree paid plans?",
        answer: `GetAt.Me Pro is ${PLAN_CATALOG.pro.price.annual} billed annually (${PLAN_CATALOG.pro.price.month} monthly) and includes unlimited links, native bookings, 30-day analytics, client reviews, referrals, live chat, and concierge custom domain setup. If you only need unlimited links, GetAt.Me Premium starts at ${PLAN_CATALOG.premium.price.annual} billed annually (${PLAN_CATALOG.premium.price.month} monthly).`,
      },
      {
        question: "Can I start on GetAt.Me for free before moving away from Linktree?",
        answer: `Yes. GetAt.Me Free is free forever with ${FREE_LINK_LIMIT} base links (plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus link slots through friend invites), ${THEME_COUNT} built-in themes, custom branding, and QR sharing so you can test your page live before upgrading.`,
      },
      {
        question: "Will switching from Linktree to GetAt.Me break my existing social bio links?",
        answer:
          "No. Keep your Linktree live while you build your GetAt.Me page, then update the single bio URL in Instagram, TikTok, LinkedIn, and YouTube once you preview your new page.",
      },
    ],
    relatedComparisonSlugs: [
      "beacons",
      "stan-store",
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
      "direct-me",
      "hopp",
      "solo-to",
      "komi",
      "zaap",
      "pensight",
      "pillar",
      "bio-site",
      "bio-link",
    ],
    relatedUseCaseSlugs: [
      "consultants",
      "creators",
      "musicians-and-artists",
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
    ],
    relatedTemplateSlugs: [
      "consultant-booking-page",
      "creator-media-kit-bio",
      "dj-event-booking-bio",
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
    ],
    relatedBlogSlugs: ["linktree-vs-getat-me", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "beacons",
    path: "/compare/beacons",
    source: "compare_beacons",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
    title: "GetAt.Me vs Beacons (2026): Fees & Features",
    description:
      "Compare GetAt.Me vs Beacons on seller fees, bookings, custom domains, reviews, and live chat. See which link-in-bio fits your workflow best.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Beacons: Focused Client Conversion vs AI Suite",
    lead: `Beacons packs an AI media kit and digital store with a platform seller fee on lower tiers. GetAt.Me focuses on a clean, fast link page with native bookings, client reviews, live messaging, referrals, and concierge custom domains at ${PRO_PRICE_LABEL}.`,
    competitorName: "Beacons",
    competitorCategory: "AI Creator Suite",
    shortSummary:
      "Compare Beacons' seller fees and dense creator suite against GetAt.Me's streamlined Pro bookings, reviews, and live chat.",
    verdictHeadline: "Choose GetAt.Me for a cleaner client-conversion page with flat pricing",
    verdictBody: `Beacons excels if you want auto-updating brand-deal media kits and a full digital product store. GetAt.Me is built for consultants, coaches, freelancers, and creators who want a focused link-in-bio with native booking inquiries, client reviews, live chat, referrals, and concierge custom domain setup for ${PLAN_CATALOG.pro.price.annual} annual.`,
    competitorFreeTier: "Free tier available (unlimited links, AI media kit, platform seller fee)",
    competitorPaidSummary:
      "Tiered Creator & Store plans (higher tier required to remove seller fee — see beacons.ai/pricing)",
    competitorCustomDomain: "Paid tiers only",
    competitorBooking: "Paid bookings via Beacons Store (seller fee on lower tiers)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in themes`,
        competitor: "Free tier with unlimited links, AI media kit, and platform seller fee",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "Multi-tier Creator plans (check beacons.ai/pricing for current rates)",
      },
      {
        feature: "Platform seller / booking inquiry fees",
        getAtMe: "No GetAt.Me percentage cut on booking requests or outbound payment links",
        competitor: "Platform seller fee on Free and entry paid tier; removed on upper tiers",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax (concierge DNS setup)",
        competitor: "Included on paid tiers",
      },
      {
        feature: "Booking workflow",
        getAtMe: "Native booking form + owner .ics export (Pro); custom schedules (ProMax)",
        competitor: "Bookings routed through Beacons Store",
      },
      {
        feature: "Ratings & client testimonials",
        getAtMe: "Built-in social proof widget on Pro & ProMax",
        competitor: "Store product reviews only; no dedicated service review section",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Built-in real-time chat on Pro & ProMax",
        competitor: "Email marketing focused; no native live profile chat",
      },
      {
        feature: "Dashboard simplicity",
        getAtMe: "Focused link, section, theme & client-relationship editor",
        competitor: "Dense multi-app suite with steeper setup curve",
      },
    ],
    chooseCompetitorPoints: [
      "You pitch brand sponsorships frequently and rely on Beacons' automated AI media kit.",
      "You want an integrated digital download and course storefront inside your bio tool.",
      "You need unlimited outbound links on a free plan and do not mind a denser admin UI.",
    ],
    chooseGetAtMePoints: [
      `You want native appointment requests, live visitor chat, client testimonials, and concierge custom domain setup for ${PRO_PRICE_LABEL}.`,
      "You prefer a fast, uncluttered profile page that converts visitors into conversations instead of juggling a heavy creator suite.",
      "You want to link your own Venmo, Cash App, PayPal, or Buy Me a Coffee pages with zero platform cuts, or configure appointment payment settings on ProMax.",
    ],
    migrationSteps: [
      {
        title: "Start free and select a theme",
        description: `Sign up at getat.me with no credit card required and choose from ${THEME_COUNT} dark-mode themes tailored for readability.`,
      },
      {
        title: "Recreate your primary links and payment links",
        description: `Use GetAt.Me's ${LINK_TEMPLATE_COUNT} link templates (including Social, Music, Business, and Venmo/Cash App/PayPal/Buy Me a Coffee) to structure your core destinations.`,
      },
      {
        title: "Enable Pro bookings, reviews, and concierge custom domain",
        description:
          "Turn on native booking forms, live messaging, and client testimonials on Pro, then request concierge DNS setup to connect your domain.",
      },
    ],
    faqs: [
      {
        question: "Does GetAt.Me take a platform percentage fee like Beacons' lower tiers?",
        answer:
          "No. GetAt.Me does not take a percentage cut of your booking inquiries or outbound payment links. You pay only your flat monthly or annual plan rate.",
      },
      {
        question: "How does GetAt.Me Pro compare to upgrading Beacons to remove seller fees?",
        answer: `GetAt.Me Pro is ${PLAN_CATALOG.pro.price.annual} billed annually (${PLAN_CATALOG.pro.price.month} monthly) with no percentage cut on booking inquiries or outbound payment links, whereas Beacons requires upgrading to a higher paid tier to eliminate its platform seller fee.`,
      },
      {
        question: "Does GetAt.Me include an AI media kit generator like Beacons?",
        answer:
          "No. GetAt.Me focuses on relationship-first conversion features — clean link organization, native bookings, ratings and reviews, referrals, 30-day analytics, live messaging, and concierge custom domains — rather than auto-synced sponsor media kits.",
      },
      {
        question: "Can I still link my digital products or tip jars on GetAt.Me?",
        answer:
          "Yes. You can link any external store or checkout URL plus use built-in templates for PayPal, Venmo, Cash App, and Buy Me a Coffee directly on your page.",
      },
    ],
    relatedComparisonSlugs: [
      "linktree",
      "flowcode",
      "liinks",
      "allmylinks",
      "direct-me",
      "hopp",
      "komi",
      "zaap",
      "pensight",
      "pillar",
      "snipfeed",
      "hoo-be",
      "later-linkinbio",
      "campsite",
    ],
    relatedUseCaseSlugs: ["creators", "podcasters-and-newsletter-writers", "musicians-and-artists"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "podcast-newsletter-bio",
      "dj-event-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "stan-store",
    path: "/compare/stan-store",
    source: "compare_stan_store",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
    title: "GetAt.Me vs Stan Store (2026): Free Alternative",
    description:
      "Compare GetAt.Me vs Stan Store on free plan access, custom domains, native bookings, reviews, and live chat. Start free and upgrade to Pro anytime.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Stan Store: Free Forever vs Trial-Only Storefront",
    lead: `Stan Store requires a paid subscription after its short free trial and limits custom domain availability compared to standard creator tiers. GetAt.Me gives you a permanent Free plan and puts bookings, analytics, reviews, live chat, and concierge custom domains in Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Stan Store",
    competitorCategory: "Creator Commerce Storefront",
    shortSummary:
      "Compare Stan Store's trial-only access and top-tier custom domain gate against GetAt.Me Free forever and Pro.",
    verdictHeadline:
      "Choose GetAt.Me when you want a permanent free tier and accessible custom domain",
    verdictBody: `Stan Store is built for creators who need built-in course hosting and native digital checkout funnels. GetAt.Me is the smarter choice for consultants, coaches, freelancers, and growing creators who want a permanent Free plan and a streamlined Pro plan (${PRO_PRICE_LABEL}) that already includes concierge custom domain setup, native bookings, reviews, referrals, and live chat.`,
    competitorFreeTier: "No permanent free plan (14-day free trial only)",
    competitorPaidSummary:
      "Paid-only Creator and Pro tiers (see stan.store for current subscription rates)",
    competitorCustomDomain:
      "Limited availability (check stan.store for current custom domain options)",
    competitorBooking: "Native calendar booking & coaching checkout on paid tiers",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Yes — Free forever (${FREE_LINKS_LABEL})`,
        competitor: "No permanent free plan (14-day free trial only)",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "Paid-only Creator tiers (check stan.store for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe: `Included on ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}) via concierge DNS setup`,
        competitor: "Limited availability (check stan.store for current custom domain options)",
      },
      {
        feature: "Native booking form",
        getAtMe: "Included on Pro (Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "Native calendar booking & coaching checkout on paid tiers",
      },
      {
        feature: "Digital product & course checkout",
        getAtMe:
          "Outbound payment/store link templates (Free) + appointment payment settings (ProMax)",
        competitor: "Native Stripe/PayPal digital product, course & coaching checkout",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Included on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Client referral network & social proof",
        getAtMe: "Ratings, reviews & referral tracking on Pro; commissions on ProMax",
        competitor: "Affiliate tools on higher paid tier; no profile review widget",
      },
      {
        feature: "Visual customization",
        getAtMe: `${THEME_COUNT} built-in dark themes, cover photo, custom brand colors & collapsible sections`,
        competitor: "Storefront-first templates with fixed mobile layout",
      },
    ],
    chooseCompetitorPoints: [
      "You sell digital downloads, hosted video courses, or automated upsell funnels directly inside your bio link.",
      "You want built-in email broadcast flows and native checkout bumps and are ready to commit to a paid-only storefront.",
    ],
    chooseGetAtMePoints: [
      "You want a real Free plan to launch today without a 14-day trial clock.",
      `You want bookings, 30-day analytics, client reviews, live chat, and a custom domain on Pro (${PRO_PRICE_LABEL}) without needing a storefront-only tier.`,
      "You book discovery calls, consulting sessions, or local appointments and value direct relationships over a course checkout funnel.",
    ],
    migrationSteps: [
      {
        title: "Launch your GetAt.Me page free before your trial or renewal",
        description: `Claim getat.me/yourname free forever, pick one of ${THEME_COUNT} themes, and add your core offers and social links.`,
      },
      {
        title: "Turn on Pro bookings, reviews, and live chat",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to capture appointment bookings with owner .ics export, collect client testimonials, and chat with warm visitors.`,
      },
      {
        title: "Connect your own domain via concierge DNS setup",
        description:
          "Submit your custom domain from your Pro dashboard with concierge DNS assistance included.",
      },
    ],
    faqs: [
      {
        question: "Is there a free alternative to Stan Store?",
        answer: `Yes. Unlike Stan Store (which only offers a 14-day trial before requiring a paid subscription), GetAt.Me includes a permanent Free plan with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), ${THEME_COUNT} built-in themes, custom branding, and QR sharing.`,
      },
      {
        question: "How does custom domain access compare between GetAt.Me and Stan Store?",
        answer: `GetAt.Me includes concierge custom domain DNS setup starting on Pro (${PRO_PRICE_LABEL}), so you can run your bio hub on your own domain without committing to a storefront-only platform (check stan.store for current domain options).`,
      },
      {
        question: "Can GetAt.Me replace Stan Store if I sell hosted video courses?",
        answer:
          "If you need native video-course hosting and built-in order bumps inside your link page, Stan Store is purpose-built for that. If you book client calls, showcase social proof, link to external checkout tools, and want a custom domain on an accessible Pro tier, GetAt.Me Pro is a stronger fit.",
      },
      {
        question: "How does GetAt.Me handle payments compared to Stan Store?",
        answer: `GetAt.Me lets you add outbound payment links (Venmo, Cash App, PayPal, Buy Me a Coffee, or any checkout URL) on Free, and lets ProMax (${PROMAX_PRICE_LABEL}) users configure appointment payment settings (currency and default pricing) alongside custom booking availability.`,
      },
    ],
    relatedComparisonSlugs: [
      "linktree",
      "komi",
      "zaap",
      "pensight",
      "pillar",
      "snipfeed",
      "beacons",
      "carrd",
    ],
    relatedUseCaseSlugs: ["coaches", "consultants"],
    relatedTemplateSlugs: ["consultant-booking-page", "freelancer-portfolio-hub"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "link-in-bio-for-consultants"],
  },
  {
    slug: "carrd",
    path: "/compare/carrd",
    source: "compare_carrd",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
    title: "GetAt.Me vs Carrd (2026): Bio Page & Bookings",
    description:
      "Compare GetAt.Me vs Carrd for link-in-bio pages, native bookings, reviews, live chat, analytics, and maintenance. See when each tool wins.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Carrd: Turnkey Relationship Hub vs Static Builder",
    lead: `Carrd is a lightweight static one-page site builder on annual-only paid tiers, but booking, reviews, live chat, and analytics require bolting on third-party embeds. GetAt.Me gives you all of those natively in one Pro plan (${PRO_PRICE_LABEL}).`,
    competitorName: "Carrd",
    competitorCategory: "Static One-Page Builder",
    shortSummary:
      "Compare Carrd's DIY static pages and third-party embed stack against GetAt.Me's built-in bookings, reviews, chat, and analytics.",
    verdictHeadline: "Choose GetAt.Me when you want bookings, chat, and reviews without glue code",
    verdictBody:
      "Carrd is tough to beat if you want pixel-level control over static landing pages and enjoy wiring third-party embeds yourself. GetAt.Me wins when you want a mobile-ready bio hub that ships native appointment booking, ratings and reviews, live visitor messaging, referral tracking, and 30-day link analytics out of the box.",
    competitorFreeTier: "Free tier (up to 3 static sites on .crd.co with Carrd branding)",
    competitorPaidSummary:
      "Annual-only Pro tiers for custom domains and extra sites (see carrd.co for current rates)",
    competitorCustomDomain: "Self-serve custom domains on paid Pro Standard and above",
    competitorBooking: "No native booking (requires external Calendly/embed)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in themes`,
        competitor: "Up to 3 static sites on .crd.co with Carrd branding",
      },
      {
        feature: "Paid billing & tiers",
        getAtMe: `Monthly or annual: ${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "Annual-only Pro tiers (check carrd.co for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Concierge DNS setup included on Pro & ProMax",
        competitor: "Self-serve custom domains on paid Pro Standard and above",
      },
      {
        feature: "Native booking form",
        getAtMe: "Built-in on Pro (owner .ics export); custom schedules on ProMax",
        competitor: "No native booking (requires external Calendly/embed)",
      },
      {
        feature: "Ratings & testimonials",
        getAtMe: "Native review collection & display on Pro & ProMax",
        competitor: "Manual static text blocks only (no collection workflow)",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Built-in live profile chat on Pro & ProMax",
        competitor: "Requires third-party chat widget script",
      },
      {
        feature: "Link & page analytics",
        getAtMe: "Built-in totals on Free; 30-day trends & daily breakdown on Pro",
        competitor: "External tracking ID (Google Analytics) on paid tiers",
      },
      {
        feature: "Editing speed & mobile layout",
        getAtMe: `Structured sections, drag-and-drop links & ${LINK_TEMPLATE_COUNT} templates — no layout debugging`,
        competitor: "Freeform canvas requiring manual responsive spacing tweaks",
      },
    ],
    chooseCompetitorPoints: [
      "You want an ultra-minimal static brochure or waitlist microsite and prefer self-serve DNS configuration.",
      "You need freeform canvas layouts or multiple separate static microsites on one account.",
      "You already pay for external scheduling, chat, and analytics tools and prefer embedding them.",
    ],
    chooseGetAtMePoints: [
      "You do not want to pay for and stitch together separate booking, chat, testimonial, and link-analytics subscriptions.",
      "You want to update links, schedule offers, and manage client bookings from a purpose-built creator dashboard in seconds.",
      "You prefer concierge custom domain setup over manually debugging DNS records and third-party embed iframes.",
    ],
    migrationSteps: [
      {
        title: "Launch your GetAt.Me profile free",
        description: `Pick one of ${THEME_COUNT} dark themes, upload your avatar and cover image, and drop in your primary links in minutes.`,
      },
      {
        title: "Replace brittle embeds with native Pro tools",
        description: `Upgrade to Pro (${PRO_PRICE_LABEL}) to turn on native booking requests, client reviews, referral tracking, live messaging, and 30-day click analytics.`,
      },
      {
        title: "Move your custom domain with concierge DNS help",
        description:
          "Request concierge DNS setup directly from your GetAt.Me Pro dashboard so your branded URL points cleanly to your new hub.",
      },
    ],
    faqs: [
      {
        question: "Why choose GetAt.Me over Carrd's low-cost annual static builder?",
        answer:
          "Carrd is strictly a static page builder. Once you add paid scheduling, live chat, testimonial collection, and link click analytics via third-party tools, your combined monthly cost and maintenance overhead typically exceed GetAt.Me Pro.",
      },
      {
        question: "Does GetAt.Me require coding or manual mobile layout tweaks like Carrd?",
        answer: `No. GetAt.Me profiles are mobile-first out of the box with ${THEME_COUNT} built-in themes, drag-and-drop link ordering, collapsible sections, and ${LINK_TEMPLATE_COUNT} link templates — zero CSS or breakpoint tuning required.`,
      },
      {
        question: "Can I use my existing domain from Carrd with GetAt.Me?",
        answer: `Yes. On GetAt.Me Pro (${PRO_PRICE_LABEL}) or ProMax (${PROMAX_PRICE_LABEL}), you can submit your existing domain for concierge DNS setup.`,
      },
      {
        question: "Does GetAt.Me support monthly billing as well as annual billing?",
        answer: `Yes. Unlike Carrd's annual-only billing, GetAt.Me lets you pay monthly (${PLAN_CATALOG.pro.price.month} for Pro) or save with annual billing (${PLAN_CATALOG.pro.price.annual} for Pro), and switch or cancel anytime.`,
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
      "hopp",
      "solo-to",
      "bio-site",
      "linktree",
      "taplink",
      "bento",
    ],
    relatedUseCaseSlugs: [
      "freelancers",
      "local-businesses",
      "event-and-wedding-pros",
      "home-and-design-pros",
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
    ],
    relatedTemplateSlugs: [
      "freelancer-portfolio-hub",
      "interior-designer-staging-booking-bio",
      "local-service-booking-hub",
      "wedding-planner-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "bio-link",
    path: "/compare/bio-link",
    source: "compare_bio_link",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
    title: "GetAt.Me vs Bio.link (2026): Upgrade Comparison",
    description:
      "Compare GetAt.Me vs Bio.link on plans, native bookings, reviews, live chat, and custom domains. See why service creators upgrade to GetAt.Me.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Bio.link: Simple Link List vs Relationship Hub",
    lead: `Bio.link is clean and lightweight for a basic list of links, but stops short of native client conversion. GetAt.Me Pro (${PRO_PRICE_LABEL}) adds native bookings, client reviews, referrals, live chat, and concierge custom domains in one hub.`,
    competitorName: "Bio.link",
    competitorCategory: "Minimalist Bio Link",
    shortSummary:
      "Compare Bio.link's minimalist link page against GetAt.Me Pro's bookings, reviews, live chat, referrals, and custom domain.",
    verdictHeadline: "Step up from a plain link list to native bookings, reviews, and live chat",
    verdictBody: `Bio.link works well if you only want a fast minimalist link directory. When you are ready for your bio page to book appointments, showcase client testimonials, track referrals, and start live conversations, GetAt.Me Pro (${PRO_PRICE_LABEL}) delivers a complete relationship stack in one place.`,
    competitorFreeTier: "Free tier available (unlimited links, basic stats)",
    competitorPaidSummary:
      "Paid Pro and Business/Agency tiers (see bio.link for current subscription rates)",
    competitorCustomDomain: "Custom domain mapping on Pro and above",
    competitorBooking: "No native booking form (requires external embed/link)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in themes`,
        competitor: "Free tier with unlimited links and basic stats",
      },
      {
        feature: "Pro pricing & tiers",
        getAtMe: `${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL}; ${PLAN_CATALOG.premium.name} (unlimited links) ${PREMIUM_PRICE_LABEL}`,
        competitor: "Paid Pro and Business tiers (check bio.link for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax (concierge DNS setup)",
        competitor: "Custom domain mapping on Pro and above",
      },
      {
        feature: "Native booking form",
        getAtMe: "Included on Pro (owner .ics export); custom schedules on ProMax",
        competitor: "No native booking form (requires external embed/link)",
      },
      {
        feature: "Ratings & client reviews",
        getAtMe: "Included on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Included on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Referral system",
        getAtMe: "Client referrals on Pro; referral commissions tracking on ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic totals on Free; 30-day trends & daily breakdown on Pro",
        competitor: "Basic stats on Free; expanded analytics on Pro",
      },
    ],
    chooseCompetitorPoints: [
      "You only need an ultra-minimal link list with unlimited free links and no client-conversion features.",
      "You want built-in email newsletter capture inside a minimalist link directory.",
    ],
    chooseGetAtMePoints: [
      `You want complete conversion tools in one plan: native booking, client testimonials, referrals, live messaging, 30-day analytics, and concierge custom domain at ${PRO_PRICE_LABEL}.`,
      `You only need unlimited links right now and want an affordable entry tier — GetAt.Me ${PLAN_CATALOG.premium.name} is ${PREMIUM_PRICE_LABEL}.`,
      "You want a clear upgrade path to ProMax for appointment payment settings, custom schedules, rich media posts, and Verified & Vetted badge applications.",
    ],
    migrationSteps: [
      {
        title: "Claim your getat.me handle free",
        description: `Sign up free in under 2 minutes and choose one of ${THEME_COUNT} dark themes to match your personal brand.`,
      },
      {
        title: `Import your links using ${LINK_TEMPLATE_COUNT} ready-made templates`,
        description:
          "Add your social, music, business, and payment links with drag-and-drop ordering and collapsible sections.",
      },
      {
        title: "Turn on Pro conversion features",
        description:
          "Enable native bookings, reviews, live visitor messaging, and concierge custom domain setup when you are ready to convert traffic into clients.",
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me Pro compare on features vs Bio.link Pro?",
        answer: `GetAt.Me Pro is ${PLAN_CATALOG.pro.price.month} monthly (${PLAN_CATALOG.pro.price.annual} billed annually) and includes native bookings with owner .ics export, client reviews, referrals, live visitor messaging, 30-day analytics, and concierge custom domain setup.`,
      },
      {
        question: "Does GetAt.Me load fast like a minimalist bio page?",
        answer:
          "Yes. GetAt.Me profiles are streamlined, mobile-first pages built with clean dark-mode themes and lightweight sections so visitors can click, message, or book immediately.",
      },
      {
        question: "What if I only want unlimited links without booking or chat?",
        answer: `Choose GetAt.Me ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), which removes the ${FREE_LINK_LIMIT}-link Free cap without paying for full Pro conversion tools until you need them.`,
      },
    ],
    relatedComparisonSlugs: [
      "allmylinks",
      "direct-me",
      "solo-to",
      "linktree",
      "lnk-bio",
      "bento",
      "campsite",
    ],
    relatedUseCaseSlugs: ["creators", "freelancers"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "campsite",
    path: "/compare/campsite",
    source: "compare_campsite",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Campsite.bio (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Campsite.bio on native bookings, live chat, reviews, concierge custom domains, and Pro pricing. Start free today.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Campsite.bio: Visual Links vs Client Conversion",
    lead: `Campsite.bio focuses on visual link cards, carousels, and multi-profile team features. GetAt.Me starts Free forever with ${THEME_COUNT} curated dark themes and brings native 30-minute bookings, client reviews, referrals, live messaging, 30-day analytics, and concierge custom domain setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Campsite.bio",
    competitorCategory: "Visual Link Hub",
    shortSummary:
      "Compare Campsite.bio's visual link hub against GetAt.Me's native bookings, reviews, live chat, and concierge custom domain.",
    verdictHeadline: "Choose GetAt.Me when you want native bookings, reviews, and live chat",
    verdictBody: `Campsite.bio is a solid fit for brands managing multiple team profiles, tracking pixels, and visual link carousels. GetAt.Me is built for consultants, coaches, freelancers, creators, and local service pros who want visitors to book calls, read testimonials, message live, and visit a concierge-configured custom domain on Pro (${PRO_PRICE_LABEL}).`,
    competitorFreeTier: "Free tier available (unlimited links, pre-made themes, Campsite branding)",
    competitorPaidSummary:
      "Paid Pro and Pro+ tiers for custom domains, analytics & multi-profile seats (see campsite.bio)",
    competitorCustomDomain: "Self-serve custom domain mapping on paid Pro and Pro+ tiers",
    competitorBooking: "No native booking form (requires external scheduling link or embed)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes`,
        competitor: "Free tier with unlimited links, pre-made themes, and Campsite branding",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "Paid Pro and Pro+ plans (check campsite.bio for current pricing)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with concierge DNS setup",
        competitor: "Self-serve custom domain mapping on paid Pro and Pro+ tiers",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in on Pro (default Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "No native booking form (requires external scheduling embed or link)",
      },
      {
        feature: "Ratings & client reviews",
        getAtMe: "Built-in social proof showcase on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Built-in real-time profile chat on Pro & ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Client referral network",
        getAtMe: "Included on Pro; referral commission tracking on ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Analytics & link organization",
        getAtMe: `30-day trends & 14-day daily breakdown on Pro; collapsible sections & ${LINK_TEMPLATE_COUNT} templates`,
        competitor: "Expanded click history, tracking pixels & link carousels on paid tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You manage multiple brand profiles and team collaborator seats under one Campsite.bio Pro+ account.",
      "You rely on built-in image link carousels, email opt-in forms, or retargeting pixels inside your bio page.",
      "You need unlimited free outbound links right away and do not need native booking or live chat.",
    ],
    chooseGetAtMePoints: [
      `You want native appointment booking with owner .ics export, client reviews, referrals, and live visitor chat in one Pro plan (${PRO_PRICE_LABEL}).`,
      "You prefer concierge custom domain DNS setup instead of configuring DNS records on your own.",
      `You want a focused, high-contrast hub with ${THEME_COUNT} curated dark themes and ${LINK_TEMPLATE_COUNT} one-click templates that convert visitors into booked conversations.`,
    ],
    migrationSteps: [
      {
        title: "Claim your getat.me handle and theme free",
        description: `Create a free GetAt.Me account with no credit card required and choose one of ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: `Rebuild your core links with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Add your highest-impact offers using one-click Social, Music, Business, and Payment templates (start with ${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Activate Pro conversion tools and swap your bio URL",
        description: `Enable native bookings, client reviews, live messaging, and concierge custom domain setup on Pro (${PRO_PRICE_LABEL}), then update your social bios.`,
      },
    ],
    faqs: [
      {
        question:
          "Does Campsite.bio include native appointment booking and live chat like GetAt.Me Pro?",
        answer: `No. Campsite.bio focuses on visual links, carousels, and click analytics, so booking and live chat require external tools. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking form with owner .ics export, client reviews, referrals, and real-time visitor messaging out of the box.`,
      },
      {
        question: "How does custom domain setup compare between GetAt.Me and Campsite.bio?",
        answer: `Both platforms support custom domains on paid tiers. GetAt.Me includes guided concierge DNS setup on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), helping you point your domain cleanly without manual DNS guesswork.`,
      },
      {
        question: "Can I keep using GetAt.Me free while migrating from Campsite.bio?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), ${THEME_COUNT} dark themes, cover branding, and QR sharing so you can preview your new hub before changing any social bio.`,
      },
    ],
    relatedComparisonSlugs: ["liinks", "linktree", "later-linkinbio", "bio-link"],
    relatedUseCaseSlugs: ["creators", "coaches"],
    relatedTemplateSlugs: ["coach-discovery-call-bio", "creator-media-kit-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "taplink",
    path: "/compare/taplink",
    source: "compare_taplink",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Taplink (2026): Bookings & Themes",
    description:
      "Compare GetAt.Me vs Taplink on 9 dark themes, native bookings, client reviews, live messaging, referrals, and custom domains in 2026.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Taplink: Turnkey Conversion Hub vs Micro-Landing Builder",
    lead: `Taplink lets you assemble block-by-block mobile micro-landing pages across Basic, Pro, and Business tiers. GetAt.Me skips manual block layout work with ${THEME_COUNT} built-in dark themes, native 30-minute bookings, client reviews, live messaging, referrals, and concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Taplink",
    competitorCategory: "Micro-Landing Builder",
    shortSummary:
      "Compare Taplink's micro-landing blocks against GetAt.Me's curated dark themes, native bookings, reviews, and live messaging.",
    verdictHeadline: "Choose GetAt.Me for turnkey dark themes, bookings, and client chat",
    verdictBody: `Taplink shines if you want a custom block-based micro-site with external CRM hooks or native product catalogs on its Business plan. GetAt.Me is faster and cleaner for consultants, coaches, freelancers, and local service pros who want monthly or annual flexibility, native appointment bookings, client testimonials, live visitor chat, and concierge custom domain setup in Pro (${PRO_PRICE_LABEL}).`,
    competitorFreeTier: "Basic free tier (unlimited links, text blocks, QR code, Taplink branding)",
    competitorPaidSummary:
      "Multi-tier Pro and Business plans with upfront multi-month discounts (see taplink.at)",
    competitorCustomDomain: "Included on higher-tier Business plan (self-serve setup)",
    competitorBooking: "Lead forms & third-party scheduling integrations on paid tiers",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes & QR code`,
        competitor: "Basic free tier with unlimited links, text blocks, and Taplink branding",
      },
      {
        feature: "Paid billing & tiers",
        getAtMe: `Monthly or annual: ${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "Pro and Business tiers (check taplink.at for current multi-month rates)",
      },
      {
        feature: "Custom domain",
        getAtMe: `Included on ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}) via concierge DNS setup`,
        competitor: "Reserved for higher-tier Business plan",
      },
      {
        feature: "Native booking form",
        getAtMe: "Included on Pro (Mon–Fri 9–5 + owner .ics export); custom weekly hours on ProMax",
        competitor: "Lead forms and external scheduling embeds on paid tiers",
      },
      {
        feature: "Ratings & client reviews",
        getAtMe: "Native review collection & rating display on Pro & ProMax",
        competitor: "Manual static text/carousel blocks; no native review system",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Built-in real-time chat right on your profile (Pro & ProMax)",
        competitor: "Outbound messenger app buttons (WhatsApp, Telegram, etc.)",
      },
      {
        feature: "Client referral network",
        getAtMe: "Included on Pro; referral commission tracking on ProMax",
        competitor: "Not included natively",
      },
      {
        feature: "Setup speed & visual polish",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections & ${LINK_TEMPLATE_COUNT} templates — zero block tuning`,
        competitor: "Modular block editor requiring manual spacing and design setup",
      },
    ],
    chooseCompetitorPoints: [
      "You want to build a custom multi-block mobile micro-site with HTML blocks, price lists, or embedded product catalogs.",
      "You rely on Taplink Business's built-in CRM hooks or multi-messenger button bars.",
      "You prefer upfront multi-month billing on a micro-landing page builder.",
    ],
    chooseGetAtMePoints: [
      `You want concierge custom domain setup, native bookings, client reviews, referrals, and live chat in one transparent Pro plan (${PRO_PRICE_LABEL}) with flexible monthly or annual billing.`,
      `You want a polished mobile-first page in minutes using ${THEME_COUNT} curated dark themes and ${LINK_TEMPLATE_COUNT} one-click templates instead of configuring layout blocks.`,
      "You convert local service, consulting, or coaching visitors into booked appointments and direct conversations.",
    ],
    migrationSteps: [
      {
        title: "Claim your free GetAt.Me handle",
        description: `Launch free in under 2 minutes and pick from ${THEME_COUNT} dark themes designed for crisp mobile readability.`,
      },
      {
        title: "Add your core offers, contact, and location templates",
        description: `Drop in Website, Phone, Location, Email, and Payment links from the ${LINK_TEMPLATE_COUNT} one-click templates and organize them into collapsible sections.`,
      },
      {
        title: "Turn on Pro bookings, reviews, and custom domain",
        description: `Activate Pro (${PRO_PRICE_LABEL}) for native booking requests with owner .ics export, client reviews, live visitor messaging, and concierge DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me Pro compare to Taplink's Pro and Business tiers?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) bundles unlimited links, native 30-minute bookings with owner .ics export, 30-day analytics, client reviews, referrals, live messaging, and concierge custom domain setup into one mid-tier plan, whereas Taplink reserves custom domains and advanced lead tools for its Business tier.`,
      },
      {
        question: "Does GetAt.Me offer flexible monthly billing instead of multi-month lock-in?",
        answer: `Yes. Every paid GetAt.Me tier supports both monthly billing (${PLAN_CATALOG.pro.price.month} for Pro) and discounted annual billing (${PLAN_CATALOG.pro.price.annual} for Pro), with no long-term lock-in.`,
      },
      {
        question: "Can local businesses and coaches replace Taplink forms with GetAt.Me?",
        answer: `Yes. Pair GetAt.Me's built-in QR sharing and Location/Phone/Email templates on Free with Pro's native booking form, live visitor chat, and client testimonials to capture inquiries directly on your page.`,
      },
    ],
    relatedComparisonSlugs: ["flowcode", "liinks", "carrd", "shorby", "linktree"],
    relatedUseCaseSlugs: [
      "local-businesses",
      "coaches",
      "pet-and-animal-pros",
      "auto-and-mobile-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
    ],
    relatedTemplateSlugs: [
      "local-service-booking-hub",
      "pet-groomer-trainer-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "fitness-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "bento",
    path: "/compare/bento",
    source: "compare_bento",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    isDiscontinued: true,
    discontinuedDateLabel: "February 13, 2026",
    discontinuedAlternativeHeading: "Consider a Dedicated Grid Builder Instead When…",
    title: "Best Bento.me Alternative (2026): Migrate to GetAt.Me",
    description:
      "Bento.me shut down on February 13, 2026. Move your bio page to GetAt.Me Free forever with 9 dark themes, native bookings, and reviews.",
    eyebrow: "Discontinued Platform Migration",
    h1: "Best Bento.me Alternative After the February 2026 Shutdown",
    lead: `Following its Linktree acquisition, Bento.me permanently shut down on February 13, 2026 and old bento.me links now redirect to Linktree. Rebuild your bio hub on GetAt.Me Free forever with ${THEME_COUNT} curated dark themes, then unlock native bookings, client reviews, live chat, and concierge custom domains on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Bento.me",
    competitorCategory: "Discontinued Grid Profile (Shut Down Feb 2026)",
    shortSummary:
      "Bento.me shut down Feb 13, 2026 and redirects to Linktree. Rebuild fast on GetAt.Me Free forever or Pro with bookings and custom domains.",
    verdictHeadline: "Best Bento.me alternative after the February 2026 shutdown",
    verdictBody: `Because Bento.me permanently sunset on February 13, 2026 and deleted hosted profiles, every former bento.me bio URL needs a permanent home. GetAt.Me gives displaced creators, designers, freelancers, and consultants a clean dark-mode hub that starts Free forever and adds native bookings, client testimonials, live visitor chat, referrals, 30-day analytics, and concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorFreeTier: "Discontinued February 13, 2026 (bento.me redirects to Linktree)",
    competitorPaidSummary: "No active plans — Bento.me was permanently sunset on February 13, 2026",
    competitorCustomDomain: "Discontinued (legacy bento.me links redirect to Linktree)",
    competitorBooking: "Discontinued (previously relied on external scheduling embeds)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Platform status (2026)",
        getAtMe: "Active, independently operated platform with Free forever & Clerk Billing plans",
        competitor:
          "Permanently shut down February 13, 2026 (profiles deleted; redirects to Linktree)",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes & QR sharing`,
        competitor: "Discontinued — no longer accepting sign-ups or hosting pages",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "No active plans (users were prompted to migrate to Linktree before shutdown)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with concierge DNS setup so you own your URL",
        competitor: "Discontinued (old bento.me handles redirect to Linktree's homepage)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "Not available — previously required external scheduling embeds",
      },
      {
        feature: "Ratings & client reviews",
        getAtMe: "Built-in social proof showcase on Pro & ProMax",
        competitor: "Not available",
      },
      {
        feature: "Live visitor messaging",
        getAtMe: "Built-in real-time chat right on your profile (Pro & ProMax)",
        competitor: "Not available",
      },
      {
        feature: "Design & layout maintenance",
        getAtMe: `${THEME_COUNT} curated dark themes, cover photo, collapsible sections & ${LINK_TEMPLATE_COUNT} templates`,
        competitor: "Tile grid layout discontinued; requires rebuilding on a new platform",
      },
    ],
    chooseCompetitorPoints: [
      "Bento.me itself is permanently shut down and cannot host new pages — if your only priority is a visual bento-tile card mosaic, look at dedicated grid-only builders instead.",
      "If you accepted Linktree's migration offer and only need an unlimited plain button list on linktr.ee without bookings, reviews, or a custom domain.",
      "If you want to hand-build a freeform static portfolio microsite from scratch on a static site builder like Carrd.",
    ],
    chooseGetAtMePoints: [
      "You want to replace a dead bento.me link in minutes with a fast, curated dark-mode hub that starts Free forever.",
      `You want to own your branded URL via Pro concierge custom domain setup (${PRO_PRICE_LABEL}) so a future platform shutdown never breaks your social bio links.`,
      "You want your new bio page to do more than display tiles — capturing 30-minute bookings, client reviews, referrals, 30-day click trends, and live visitor chat natively.",
    ],
    migrationSteps: [
      {
        title: "Claim your getat.me handle free",
        description: `Sign up free in under 2 minutes with no credit card required and choose from ${THEME_COUNT} curated dark themes (including Mocha, One, Tokyo, and Rosepine).`,
      },
      {
        title: `Rebuild your links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Re-add your portfolio, social, music, and contact links with drag-and-drop ordering and collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace every old bento.me link and lock in your own domain",
        description: `Swap outdated bento.me URLs across Instagram, X, LinkedIn, and YouTube — and connect your custom domain on Pro (${PRO_PRICE_LABEL}) via concierge DNS setup so you always control your destination.`,
      },
    ],
    faqs: [
      {
        question: "What happened to Bento.me in 2026?",
        answer:
          "After acquiring Bento.me, Linktree permanently shut down Bento.me on February 13, 2026. Hosted Bento.me profiles were deleted and legacy bento.me links now redirect to Linktree, so former users need an active replacement.",
      },
      {
        question: "How can I prevent losing my bio link again if another platform shuts down?",
        answer: `Connect a domain you own. GetAt.Me Pro (${PRO_PRICE_LABEL}) includes concierge custom domain DNS setup so your audience visits your own domain rather than a third-party subdomain you do not control.`,
      },
      {
        question: "Does GetAt.Me use a tile grid like Bento.me or a structured dark-mode hub?",
        answer: `GetAt.Me uses a structured, mobile-first layout with ${THEME_COUNT} built-in dark themes, cover banners, collapsible sections, and ${LINK_TEMPLATE_COUNT} one-click templates — paired with Pro bookings, client reviews, referrals, live chat, and 30-day analytics.`,
      },
      {
        question: "Can former Bento.me users start on GetAt.Me for free?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} dark themes, custom branding, and QR code sharing, with optional upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) or ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}).`,
      },
    ],
    relatedComparisonSlugs: ["tap-bio", "koji", "linktree", "carrd"],
    relatedUseCaseSlugs: ["freelancers", "creators"],
    relatedTemplateSlugs: ["freelancer-portfolio-hub", "creator-media-kit-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "later-linkinbio",
    path: "/compare/later-linkinbio",
    source: "compare_later_linkinbio",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Later Linkin.bio (2026): Comparison",
    description:
      "Compare GetAt.Me vs Later Linkin.bio on Free forever plans, native bookings, reviews, live chat, 30-day analytics, and concierge custom domains.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Later Linkin.bio: Standalone Conversion Hub vs Social Scheduler Add-On",
    lead: `Later Linkin.bio works best if you already manage Instagram grids inside Later's social scheduler. GetAt.Me gives creators, consultants, and service brands a dedicated bio hub that starts Free forever and scales to Pro (${PRO_PRICE_LABEL}) with native bookings, client reviews, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    competitorName: "Later Linkin.bio",
    competitorCategory: "Social-Scheduler Link Page",
    shortSummary:
      "Compare Later Linkin.bio's scheduler-tied Instagram grid against GetAt.Me's standalone Free plan, native bookings, reviews, and custom domains.",
    verdictHeadline: "Choose GetAt.Me for a standalone booking & relationship hub",
    verdictBody: `Later Linkin.bio shines when your team already uses Later to schedule Instagram and TikTok feeds and wants a clickable post grid or Shopify product links. GetAt.Me wins when you want a focused, standalone bio hub without paying for a full social-scheduling suite — combining ${THEME_COUNT} curated dark themes, scheduled link publish windows, native 30-minute bookings with owner .ics export, client reviews, live messaging, 30-day analytics, and concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorFreeTier:
      "Basic Linkin.bio access available with Later account (advanced styling and multi-channel features sit on paid Later plans)",
    competitorPaidSummary:
      "Bundled inside Later's tiered social-scheduling subscriptions (check later.com/pricing for current plans)",
    competitorCustomDomain:
      "Centered on linkin.bio URLs; advanced brand customization depends on higher-tier Later plans",
    competitorBooking: "Relies on outbound external scheduling links rather than native booking",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Core product focus",
        getAtMe: "Dedicated relationship-first bio hub built for links, bookings, reviews & chat",
        competitor: "Link page bundled alongside Later's social media scheduling suite",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor:
          "Starter Linkin.bio page available; customization and scheduling depth expand on paid plans",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Bundled with Later's multi-tier social scheduling plans (check later.com/pricing)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with hands-on concierge DNS setup",
        competitor: "Primarily hosted on linkin.bio URLs (see Later's current plan documentation)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "Not included natively — link out to a separate booking tool",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe: "Built-in client testimonials, referral network & real-time visitor chat on Pro",
        competitor: "Not included natively",
      },
      {
        feature: "Link scheduling & templates",
        getAtMe: `Scheduled publish/unpublish link windows + ${LINK_TEMPLATE_COUNT} one-click templates included on Free`,
        competitor: "Clickable Instagram/TikTok post grid synced with Later's content calendar",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic totals on Free; 30-day trends & 14-day daily breakdown on Pro",
        competitor: "Basic Linkin.bio click tracking with deeper analytics on paid Later tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You already pay for Later's visual social scheduler and want Instagram posts to mirror automatically into a clickable photo grid.",
      "Your primary goal is tagging Shopify products onto individual Instagram posts from inside a social scheduling workflow.",
      "You do not need native appointment booking forms, verified client testimonials, or live visitor chat on your bio page.",
    ],
    chooseGetAtMePoints: [
      `You want a standalone creator & client hub without paying for an all-in-one social scheduler — Free forever or Pro at ${PRO_PRICE_LABEL}.`,
      "You want visitors to book 30-minute sponsor, guest, or client calls, read verified reviews, and chat live without leaving your bio URL.",
      `You want concierge custom domain DNS setup on Pro plus ${THEME_COUNT} built-in dark themes, scheduled drop links, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a Free GetAt.Me account in under 2 minutes with no credit card required and pick from ${THEME_COUNT} curated dark themes (like Tokyo, Dracula, or Mocha).`,
      },
      {
        title: `Rebuild your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social, podcast, newsletter, website, and tip links with optional scheduled publish windows (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your linkin.bio URL and activate Pro conversion tools",
        description: `Replace your linkin.bio link across Instagram, TikTok, YouTube, and X, then turn on Pro (${PRO_PRICE_LABEL}) for native bookings, 30-day analytics, client reviews, live chat, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "Do I need a social media scheduler subscription to use GetAt.Me?",
        answer: `No. GetAt.Me is a standalone link-in-bio and client conversion hub that starts Free forever and upgrades cleanly to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}), or ${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL}) without bundling an unrelated social scheduler.`,
      },
      {
        question: "Can I schedule time-sensitive promo or episode links on GetAt.Me like Later?",
        answer: `Yes. Every GetAt.Me account — including Free — supports scheduled link publish and unpublish windows alongside drag-and-drop ordering, collapsible sections, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      },
      {
        question: "What does GetAt.Me Pro include that Later Linkin.bio leaves to external tools?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) brings a native 30-minute booking form with owner .ics calendar export, client ratings and reviews, a referral network, live visitor messaging, 30-day click/view analytics, and concierge custom domain setup directly into your bio page.`,
      },
    ],
    relatedComparisonSlugs: ["linktree", "snipfeed", "shorby", "beacons"],
    relatedUseCaseSlugs: ["creators", "podcasters-and-newsletter-writers"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "podcast-newsletter-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "shorby",
    path: "/compare/shorby",
    source: "compare_shorby",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Shorby (2026): Comparison",
    description:
      "Compare GetAt.Me vs Shorby on permanent Free plans, native bookings, client reviews, live visitor chat, 30-day analytics, and custom domains.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Shorby: Permanent Free Plan & Native Bookings vs Paid SmartPage",
    lead: `Shorby focuses on paid SmartPages, messenger buttons, and RSS content feeds. GetAt.Me lets coaches, creators, and local service pros start Free forever and scale to Pro (${PRO_PRICE_LABEL}) with native 30-minute bookings, client reviews, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    competitorName: "Shorby",
    competitorCategory: "SmartPage & Link Tracker",
    shortSummary:
      "Compare Shorby's paid SmartPage hub against GetAt.Me's permanent Free plan, native bookings, client reviews, and concierge custom domains.",
    verdictHeadline: "Choose GetAt.Me for a permanent Free plan & native client booking",
    verdictBody: `Shorby is built around paid SmartPage tiers, outbound messenger buttons, dynamic RSS blocks, and ad retargeting pixels. GetAt.Me wins when you want a permanent Free tier to launch immediately and an all-in-one client conversion hub on Pro (${PRO_PRICE_LABEL}) — uniting ${THEME_COUNT} curated dark themes, ${LINK_TEMPLATE_COUNT} one-click link templates, native 30-minute bookings with owner .ics export, verified client ratings and reviews, live visitor chat, 30-day analytics, and concierge custom domain DNS setup.`,
    competitorFreeTier:
      "Limited free trial with paid subscription tiers required for ongoing SmartPage hosting (check shorby.com for current plans)",
    competitorPaidSummary:
      "Multi-tier paid SmartPage subscriptions scaled by pages, pixels & custom domains (check shorby.com)",
    competitorCustomDomain: "Available on higher-tier Shorby plans with self-managed DNS setup",
    competitorBooking: "Relies on outbound external scheduling links rather than native booking",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor:
          "Centered on paid SmartPage subscriptions after initial trial (check shorby.com for current terms)",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered SmartPage subscriptions scaled by page count, dynamic feeds & tracking pixels",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with hands-on concierge DNS setup",
        competitor: "Reserved for higher-tier plans with self-managed DNS configuration",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 + owner .ics export); custom schedules on ProMax",
        competitor: "Not included natively — link out to an external scheduling tool",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe: "Built-in client testimonials, referral network & real-time visitor chat on Pro",
        competitor: "Outbound messenger buttons (WhatsApp/Messenger), no native client reviews",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes + ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor: "Block-based SmartPage styling with outbound messenger and RSS feed blocks",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic totals on Free; 30-day trends & 14-day daily breakdown on Pro",
        competitor: "Click tracking and ad retargeting pixel integrations on paid plans",
      },
      {
        feature: "Offline QR & local contact",
        getAtMe: "Built-in QR code sharing plus Location, Phone & Email templates included on Free",
        competitor: "Focused primarily on social bio traffic and outbound messenger redirects",
      },
    ],
    chooseCompetitorPoints: [
      "Your campaigns depend heavily on ad retargeting pixels and automated RSS/podcast feed blocks inside a SmartPage.",
      "You primarily want outbound buttons linking into third-party chat apps rather than native in-page messaging and booking.",
      "You already manage multiple SmartPages inside Shorby and do not need a permanent Free plan or client reviews.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free plan to start immediately and predictable Pro pricing (${PRO_PRICE_LABEL}) with zero lock-in.`,
      "You want visitors to book 30-minute discovery or coaching calls natively, read client reviews, and chat live without leaving your bio URL.",
      `You want concierge custom domain DNS setup on Pro plus ${THEME_COUNT} curated dark themes, QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and pick a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (like Monokai, Mocha, or Tokyo).`,
      },
      {
        title: `Rebuild your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social, website, phone, location, and payment links with drag-and-drop ordering (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your Shorby link and enable Pro bookings & custom domain",
        description: `Replace your shorby.com URL across Instagram, TikTok, LinkedIn, and QR signage, then turn on Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client reviews, live chat, 30-day analytics, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "Does GetAt.Me offer a permanent Free plan unlike Shorby?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, ${LINK_TEMPLATE_COUNT} one-click link templates, scheduled links, and QR sharing — with optional upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}), or ${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL}).`,
      },
      {
        question: "How does GetAt.Me handle client bookings and messaging compared to Shorby?",
        answer: `Instead of sending visitors out to separate booking and chat apps, GetAt.Me Pro (${PRO_PRICE_LABEL}) embeds a native 30-minute booking request form with owner .ics calendar export, live visitor messaging, and client ratings and reviews directly on your profile.`,
      },
      {
        question: "Can I keep my own branded custom domain when switching from Shorby?",
        answer: `Yes. Concierge custom domain DNS setup is included on GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), so our team guides you through pointing your existing domain cleanly with zero guesswork.`,
      },
    ],
    relatedComparisonSlugs: ["linktree", "taplink", "later-linkinbio"],
    relatedUseCaseSlugs: ["coaches", "fitness-and-wellness-coaches", "local-businesses"],
    relatedTemplateSlugs: ["fitness-trainer-booking-bio", "coach-discovery-call-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "milkshake",
    path: "/compare/milkshake",
    source: "compare_milkshake",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Milkshake (2026): Comparison",
    description:
      "Compare GetAt.Me vs Milkshake on desktop + mobile editing, native bookings, client reviews, 30-day analytics, live chat, and custom domains.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Milkshake: Full Desktop & Mobile Conversion Hub vs Mobile-Only Card Site",
    lead: `Milkshake builds swipeable Insta-website card stacks exclusively from a mobile app on msha.ke URLs. GetAt.Me gives creators, photographers, and solo studios a desktop + mobile browser dashboard that starts Free forever and scales to Pro (${PRO_PRICE_LABEL}) with native 30-minute bookings, client reviews, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    competitorName: "Milkshake",
    competitorCategory: "Mobile-Only Insta-Website App",
    shortSummary:
      "Compare Milkshake's mobile-only card app against GetAt.Me's desktop + mobile editor, native bookings, client reviews, and custom domains.",
    verdictHeadline:
      "Choose GetAt.Me for desktop + mobile editing, native bookings & client reviews",
    verdictBody: `Milkshake is designed for mobile-only Insta-website card decks styled from an iOS or Android phone. GetAt.Me wins when you want to edit seamlessly on desktop or mobile browsers, launch Free forever without Milkshake branding lock-in, and upgrade to Pro (${PRO_PRICE_LABEL}) for native 30-minute slot booking with owner .ics export, built-in client ratings and reviews, referral tracking, real-time visitor messaging, 30-day analytics, and concierge custom domain DNS setup.`,
    competitorFreeTier:
      "Free mobile-app tier on msha.ke with Milkshake branding and 30-day card Insights (check milkshake.app)",
    competitorPaidSummary:
      "Paid Lite, Pro, and Pro+ tiers billed via App Store / Google Play (check milkshake.app for current pricing)",
    competitorCustomDomain: "Self-serve custom domain gated to Milkshake's top Pro+ tier",
    competitorBooking:
      "Outbound external scheduling links (paid Pro/Pro+ adds an email Contact Form Card, not slot booking)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Editing experience",
        getAtMe:
          "Full desktop & mobile browser dashboard with drag-and-drop link ordering and collapsible sections",
        competitor:
          "Mobile-only iOS and Android app centered on swipeable Insta-website card decks",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor: "Free msha.ke card site with Milkshake branding and basic 30-day Insights",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Lite, Pro, and Pro+ app-store subscriptions (check milkshake.app for current terms)",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with hands-on concierge DNS setup",
        competitor: "Reserved for top Pro+ tier with self-serve DNS configuration",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules on ProMax",
        competitor:
          "No native slot booking — use outbound booking links or a paid Pro/Pro+ email Contact Form Card",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe: "Built-in client testimonials, referral network & real-time visitor chat on Pro",
        competitor:
          "Email Contact Form Card & mailing-list sync on paid tiers; no native client reviews or live chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes + ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor: "Swipeable card looks focused on visual Instagram story layouts",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic totals on Free; 30-day trends & 14-day daily breakdown on Pro",
        competitor: "30-day card views and click Insights in-app (extended history on paid tiers)",
      },
    ],
    chooseCompetitorPoints: [
      "You strictly prefer designing magazine-style swipeable card decks from your phone and never need a desktop editor.",
      "An email-only Contact Form Card and mailing-list opt-in on paid tiers cover your needs without slot booking or reviews.",
      "You want an Instagram-story-inspired visual card aesthetic hosted on an msha.ke URL.",
    ],
    chooseGetAtMePoints: [
      "You want to manage links, sections, cover imagery, and bookings comfortably from both desktop and mobile browsers.",
      `You want native 30-minute slot booking with owner .ics export, built-in client reviews, referrals, live visitor chat, and 30-day analytics together on Pro (${PRO_PRICE_LABEL}).`,
      `You want concierge custom domain DNS setup on Pro plus ${THEME_COUNT} built-in dark themes, scheduled link windows, QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates starting Free forever.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle on desktop or mobile",
        description: `Create a Free GetAt.Me account in under 2 minutes with no credit card required, upload your avatar and cover banner, and choose from ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: `Rebuild your card links using ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your portfolio, social, email, and payment links with drag-and-drop ordering (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your msha.ke URL and turn on Pro bookings & custom domain",
        description: `Replace your msha.ke bio link across Instagram, TikTok, Pinterest, and email signatures, then activate Pro (${PRO_PRICE_LABEL}) for native bookings, client reviews, live chat, 30-day analytics, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question: "Can I edit my GetAt.Me page on both desktop and mobile unlike Milkshake?",
        answer:
          "Yes. GetAt.Me runs in any modern desktop or mobile browser, so you can organize links, collapsible sections, scheduled drops, bookings, and reviews comfortably from a laptop or phone without needing a separate mobile-only app.",
      },
      {
        question: "How does GetAt.Me handle client inquiries and bookings compared to Milkshake?",
        answer: `While Milkshake relies on outbound booking links or a paid email Contact Form Card, GetAt.Me Pro (${PRO_PRICE_LABEL}) includes a native 30-minute booking slot request form with owner .ics calendar export, built-in client ratings and reviews, and real-time visitor messaging on one page.`,
      },
      {
        question: "Do I need the highest tier on GetAt.Me to connect a custom domain?",
        answer: `No. Concierge custom domain DNS setup is included on GetAt.Me Pro (${PRO_PRICE_LABEL}) as well as ProMax (${PROMAX_PRICE_LABEL}), so you do not have to upgrade to a top-tier plan just to host your hub on your own domain.`,
      },
    ],
    relatedComparisonSlugs: ["bio-site", "tap-bio", "linktree", "beacons", "carrd"],
    relatedUseCaseSlugs: ["creators", "freelancers", "beauty-and-grooming-pros"],
    relatedTemplateSlugs: [
      "photographer-booking-portfolio",
      "hair-stylist-salon-booking-bio",
      "creator-media-kit-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "koji",
    path: "/compare/koji",
    source: "compare_koji",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    isDiscontinued: true,
    discontinuedDateLabel: "January 31, 2024",
    discontinuedAlternativeHeading: "Consider a Dedicated Creator Storefront Instead When…",
    title: "Best Koji Alternative (2026): Migrate to GetAt.Me",
    description:
      "Koji shut down January 31, 2024 after Linktree acquired it. Rebuild on GetAt.Me Free forever with bookings, reviews, analytics, and custom domains.",
    eyebrow: "Discontinued Platform Migration",
    h1: "Best Koji Alternative After the Shutdown: Durable Creator Hub on GetAt.Me",
    lead: `Following Linktree's December 2023 acquisition of Koji, Koji permanently shut down on January 31, 2024 and retired legacy withkoji.com pages. Rebuild a durable bio hub on GetAt.Me Free forever with ${THEME_COUNT} curated dark themes and ${LINK_TEMPLATE_COUNT} one-click templates, then add native bookings, client reviews, live chat, 30-day analytics, and your own custom domain on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Koji",
    competitorCategory: "Discontinued Mini-App Bio Hub (Shut Down Jan 2024)",
    shortSummary:
      "Koji shut down Jan 31, 2024 after Linktree's acquisition. Rebuild on GetAt.Me Free forever or Pro with bookings, reviews, and custom domains.",
    verdictHeadline: "Best Koji alternative for a durable bio hub with bookings & your own domain",
    verdictBody: `Koji stood out for interactive creator mini-apps before Linktree acquired and permanently shut it down on January 31, 2024. If you are replacing old withkoji.com links or searching for a dependable Koji replacement, GetAt.Me gives creators, artists, and service pros a permanent Free tier to relaunch fast — plus Pro (${PRO_PRICE_LABEL}) with native 30-minute bookings, client ratings and reviews, live visitor messaging, 30-day analytics, and concierge custom domain DNS setup so you own your bio URL long-term.`,
    competitorFreeTier: "Discontinued January 31, 2024 (acquired and sunset by Linktree)",
    competitorPaidSummary:
      "No active plans — Koji and its mini-app marketplace permanently shut down January 31, 2024",
    competitorCustomDomain: "Discontinued (legacy withkoji.com profiles are no longer hosted)",
    competitorBooking: "Discontinued (previously relied on third-party mini-app widgets)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Platform status (2026)",
        getAtMe: "Active, independently operated platform with Free forever & Clerk Billing plans",
        competitor:
          "Permanently shut down January 31, 2024 following Linktree's December 2023 acquisition",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor: "Discontinued — no longer accepting sign-ups or hosting withkoji.com pages",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "No active plans — Koji App Store and hosted creator pages were sunset",
      },
      {
        feature: "Custom domain",
        getAtMe: "Included on Pro & ProMax with concierge DNS setup so you own your URL",
        competitor: "Discontinued — legacy withkoji.com URLs stopped resolving active profiles",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules on ProMax",
        competitor: "Not available — Koji booking mini-apps shut down with the platform",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe: "Built-in client reviews, referral network & real-time visitor chat on Pro",
        competitor: "Discontinued — Koji's Q&A and engagement mini-apps were retired",
      },
      {
        feature: "Tip, music & social templates",
        getAtMe: `${LINK_TEMPLATE_COUNT} one-click templates (including Venmo, Cash App, PayPal, Buy Me a Coffee & Music) with zero GetAt.Me cut`,
        competitor: "Previously used interactive mini-apps; now permanently offline",
      },
      {
        feature: "Analytics",
        getAtMe: "Basic view & click totals on Free; 30-day trends & 14-day daily breakdown on Pro",
        competitor: "Discontinued — historical Koji dashboard analytics are offline",
      },
    ],
    chooseCompetitorPoints: [
      "Koji itself permanently shut down on January 31, 2024 — if your primary need is hosting paid digital file downloads or gated courses directly inside a storefront, pair GetAt.Me with a dedicated checkout platform.",
      "If you only want a basic free directory of unlimited outbound buttons on linktr.ee without native bookings, client reviews, or a custom domain.",
      "If you need custom embedded third-party web apps rather than a fast mobile-first hub with native bookings, live chat, and outbound links.",
    ],
    chooseGetAtMePoints: [
      `You want to replace dead withkoji.com links in minutes with a fast, independently operated hub that starts Free forever (${THEME_COUNT} dark themes & ${LINK_TEMPLATE_COUNT} one-click templates).`,
      `You want to own your branded URL via Pro concierge custom domain setup (${PRO_PRICE_LABEL}) so a future link-in-bio shutdown never breaks your social profiles.`,
      "You want native 30-minute bookings with owner .ics export, client ratings and reviews, live visitor messaging, 30-day analytics, and zero platform cut on outbound tip or payment links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and apply any of the ${THEME_COUNT} built-in dark themes (such as Dracula, Rosepine, or Mocha).`,
      },
      {
        title: `Rebuild your creator links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social, music, portfolio, and zero-commission outbound tip links (Venmo, Cash App, PayPal, Buy Me a Coffee) with drag-and-drop ordering (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace old withkoji.com URLs and lock in Pro tools & custom domain",
        description: `Update outdated withkoji.com links across TikTok, Instagram, YouTube, and X — and activate Pro (${PRO_PRICE_LABEL}) for native bookings, client reviews, live visitor chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "What happened to Koji and why do old withkoji.com links no longer work?",
        answer:
          "Linktree acquired Koji in December 2023 and permanently shut down the Koji platform on January 31, 2024. Legacy withkoji.com profiles and mini-apps were retired, so former creators need an active replacement hub.",
      },
      {
        question: "Can GetAt.Me replace Koji's creator links, tip jars, and audience engagement?",
        answer: `Yes. GetAt.Me includes ${LINK_TEMPLATE_COUNT} one-click templates — including Instagram, TikTok, YouTube, Spotify, Venmo, Cash App, PayPal, and Buy Me a Coffee with zero GetAt.Me commission — plus Pro (${PRO_PRICE_LABEL}) native 30-minute bookings, client reviews, live visitor messaging, and 30-day analytics.`,
      },
      {
        question: "How can former Koji users protect their bio URL from another platform shutdown?",
        answer: `Connect a domain you own. GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) include hands-on concierge custom domain DNS setup so your audience always visits your own domain instead of a third-party link.`,
      },
      {
        question: "Can former Koji creators start on GetAt.Me for free?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, scheduled links, custom branding, and QR sharing — with optional upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) or ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}).`,
      },
    ],
    relatedComparisonSlugs: ["bento", "tap-bio", "beacons", "linktree"],
    relatedUseCaseSlugs: ["creators", "musicians-and-artists"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "hoo-be",
    path: "/compare/hoo-be",
    source: "compare_hoo_be",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Hoo.be (2026): Comparison",
    description:
      "Compare GetAt.Me vs Hoo.be on open self-serve access, custom domains, native bookings, client reviews, live chat, zero seller cuts, and Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Hoo.be: Open Conversion Hub vs Creator Media Bio",
    lead: `Hoo.be built its brand as an invite-only creator bio hub focused on media embeds and tiered monetization, gating custom domains to Hoo.be's top paid tier (Hoo.be Premium). GetAt.Me lets any creator, artist, or service pro launch self-serve Free forever and scale to GetAt.Me Pro (${PRO_PRICE_LABEL}) with unlimited links, native 30-minute bookings, client star ratings & testimonials, live visitor chat, 30-day analytics, and concierge custom domain setup.`,
    competitorName: "Hoo.be",
    competitorCategory: "Creator Media Bio Hub",
    shortSummary:
      "Compare Hoo.be's invite-rooted creator bio against GetAt.Me's open Free plan, native bookings, client reviews, live chat, and Pro custom domains.",
    verdictHeadline:
      "Choose GetAt.Me for open access, native bookings, reviews & accessible custom domains",
    verdictBody: `Hoo.be fits influencers who want embedded social/video feeds and built-in commerce inside a creator-network aesthetic — though custom domains require Hoo.be's top paid tier (Hoo.be Premium) and lower Hoo.be tiers apply platform seller fees on tips or sales. GetAt.Me wins when you want open self-serve onboarding on a permanent Free tier, predictable GetAt.Me Pro pricing (${PRO_PRICE_LABEL}) with concierge custom domain DNS setup, native 30-minute bookings with owner .ics export, client star ratings & testimonials, live visitor chat, 30-day analytics, and zero GetAt.Me cut on outbound tip or payment links.`,
    competitorFreeTier:
      "Free tier with hoo.be branding, limited contact collection & platform seller fee on tips/sales (check hoo.be)",
    competitorPaidSummary:
      "Tiered Hoo.be Pro & Hoo.be Premium subscriptions with reduced/zero seller fees on upper tiers (check hoo.be)",
    competitorCustomDomain:
      "Reserved for Hoo.be's top paid tier (Hoo.be Premium) — unavailable on Hoo.be Free or Hoo.be Pro",
    competitorBooking:
      "Contact collection and outbound external booking links rather than native 30-min slot booking + .ics export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Access & positioning",
        getAtMe:
          "Open self-serve Free forever for creators, consultants, artists & local pros — zero invite codes",
        competitor:
          "Invite-only creator heritage now open via tiered onboarding with verification and network branding",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor:
          "Free hoo.be profile with unlimited links, hoo.be branding, limited contact capture & platform seller fee",
      },
      {
        feature: "Paid plans",
        getAtMe: `GetAt.Me ${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · GetAt.Me ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Hoo.be Pro and Hoo.be Premium tiers (note Hoo.be Premium is Hoo.be's top tier; check hoo.be for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup (no top-tier jump required)",
        competitor:
          "Gated to Hoo.be's top paid tier (Hoo.be Premium); unavailable on Hoo.be Free or Hoo.be Pro",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules on ProMax",
        competitor:
          "Audience contact collection and outbound scheduling links — no native 30-min slot booking + .ics export",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on media embeds and social links; no built-in client review showcase or live visitor chat",
      },
      {
        feature: "Tip & payment links",
        getAtMe: `${LINK_TEMPLATE_COUNT} one-click templates (Venmo, Cash App, PayPal, Buy Me a Coffee) with zero GetAt.Me cut`,
        competitor:
          "Built-in tips & commerce with platform seller fee on Hoo.be Free and Hoo.be Pro (0% on Hoo.be Premium)",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor: "Basic analytics on Hoo.be Free; expanded analytics on Hoo.be Pro and Premium",
      },
    ],
    chooseCompetitorPoints: [
      "You specifically want embedded video/music feeds, paywalled content shields, or Hoo.be's CreatorPass brand-deal ecosystem inside your bio page.",
      "You want an unlimited free link list immediately and do not mind hoo.be branding or lower-tier seller fees.",
      "You manage multiple creator profiles under one account and already plan to subscribe to Hoo.be's top paid tier (Hoo.be Premium).",
    ],
    chooseGetAtMePoints: [
      `You want a durable, self-serve getat.me/yourname hub with concierge custom domain DNS setup included on GetAt.Me Pro (${PRO_PRICE_LABEL}) rather than upgrading to Hoo.be's top paid tier.`,
      "You want visitors to request 30-minute discovery or client calls natively (with owner .ics calendar export), read client star ratings & testimonials, and message you in live chat on one page.",
      `You want zero GetAt.Me commission on outbound tip and payment links plus ${THEME_COUNT} curated dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates starting Free forever.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create an open, self-serve Free GetAt.Me account in under 2 minutes with no invite code or credit card required and choose from ${THEME_COUNT} built-in dark themes (like Dracula, Rosepine, or Mocha).`,
      },
      {
        title: `Rebuild your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social, music, portfolio, and zero-commission payment links (Venmo, Cash App, PayPal, Buy Me a Coffee) with drag-and-drop ordering and collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via invites, or unlimited links on GetAt.Me ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your hoo.be link and turn on GetAt.Me Pro tools & custom domain",
        description: `Replace your hoo.be URL across Instagram, TikTok, YouTube, and X, then activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for unlimited links, native 30-minute bookings, client ratings & testimonials, live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "Do I need an invite code to sign up for GetAt.Me unlike Hoo.be's legacy model?",
        answer:
          "No. GetAt.Me is 100% open and self-serve — claim your personal getat.me/yourname handle on the permanent Free plan in under 2 minutes with no waitlist, invite code, or credit card required.",
      },
      {
        question:
          "How does custom domain access compare between GetAt.Me Pro and Hoo.be's top paid tier?",
        answer: `Hoo.be reserves custom domain mapping for its top paid tier (Hoo.be Premium), whereas GetAt.Me includes hands-on concierge custom domain DNS setup on GetAt.Me Pro (${PRO_PRICE_LABEL}) as well as ProMax (${PROMAX_PRICE_LABEL}). If you only need unlimited links without a custom domain, GetAt.Me ${PLAN_CATALOG.premium.name} starts at ${PREMIUM_PRICE_LABEL}.`,
      },
      {
        question:
          "Does GetAt.Me charge a percentage seller fee on tip or payment links like Hoo.be?",
        answer:
          "No. Outbound links to Venmo, Cash App, PayPal, Buy Me a Coffee, or your own checkout page carry zero GetAt.Me platform fees on every tier — including Free forever and GetAt.Me Pro.",
      },
      {
        question: "What client-conversion features does GetAt.Me Pro include beyond Hoo.be?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) pairs unlimited links with a native 30-minute booking request form (default Mon–Fri 9–5 + owner .ics calendar export), client star ratings & written testimonials, a client referral network, live visitor messaging, 30-day daily analytics, and concierge custom domain setup — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
    ],
    relatedComparisonSlugs: ["solo-to", "komi", "beacons", "linktree", "koji"],
    relatedUseCaseSlugs: ["creators", "musicians-and-artists"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "lnk-bio",
    path: "/compare/lnk-bio",
    source: "compare_lnk_bio",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Lnk.Bio (2026): Comparison",
    description:
      "Compare GetAt.Me vs Lnk.Bio on custom domains, native bookings, client reviews, live chat, one-time vs subscription plans, and Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Lnk.Bio: All-in-One Conversion Hub vs Link Page",
    lead: `Lnk.Bio is well known for unlimited free links and low-cost one-time link tiers, while charging separately for external custom domains or booking add-ons and focusing on link lists rather than live client engagement. GetAt.Me starts Free forever and bundles unlimited links, native 30-minute bookings, client star ratings & testimonials, referral network, live visitor chat, 30-day analytics, and concierge custom domain DNS setup into one predictable Pro plan (${PRO_PRICE_LABEL}).`,
    competitorName: "Lnk.Bio",
    competitorCategory: "Lifetime-Tier Link-in-Bio",
    shortSummary:
      "Compare Lnk.Bio's one-time tiers & separate domain/booking add-ons against GetAt.Me Pro's bundled bookings, reviews, live chat & custom domain.",
    verdictHeadline:
      "Choose GetAt.Me for bundled native bookings, client reviews, live chat & concierge DNS",
    verdictBody: `Lnk.Bio shines if you strictly want an inexpensive one-time upgrade for an outbound link directory on lnk.bio without live chat or client reviews. Once you want an external custom domain, native appointment booking, client star ratings & testimonials, referrals, and live visitor chat working together without stacking separate add-ons or annual domain renewals, GetAt.Me Pro (${PRO_PRICE_LABEL}) delivers the full client-conversion hub under one transparent plan.`,
    competitorFreeTier:
      "Free lnk.bio profile with unlimited links, basic stats, and Lnk.Bio branding (check lnk.bio)",
    competitorPaidSummary:
      "Mini (monthly or one-time), Unique (one-time lifetime), and annual Ultra tiers plus optional add-ons (check lnk.bio)",
    competitorCustomDomain:
      "Separate annual external custom-domain add-on or first-year .bio domain promo on Unique/Ultra that renews annually",
    competitorBooking:
      "Booking calendar offered as a paid add-on or bundled into higher annual tiers (e.g., Ultra)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor: "Free lnk.bio profile with unlimited links, basic stats, and Lnk.Bio branding",
      },
      {
        feature: "Paid pricing model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Mini (monthly or one-time), Unique (one-time lifetime), and annual Ultra tiers (check lnk.bio for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup (no separate domain add-on fee)",
        competitor:
          "External custom domains billed as a separate annual add-on, or promotional first-year .bio domain on Unique/Ultra with annual renewal",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules on ProMax",
        competitor:
          "Booking calendar available as a paid add-on or bundled into higher annual tiers (such as Ultra)",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on link directories, grids, and embeds; no built-in client review showcase or live visitor chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Large visual theme/icon library with layout presets and Instagram-style grid blocks",
      },
      {
        feature: "Payment & tip links",
        getAtMe:
          "Zero GetAt.Me commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or store URLs across all tiers",
        competitor:
          "Supports outbound payment links and shop/donation blocks depending on plan tier",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor: "Basic stats on Free; expanded analytics and click tracking on paid tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You strictly want unlimited free outbound links on a lnk.bio URL or a one-time Mini/Unique payment for a static link directory without live chat or client reviews.",
      "You specifically want Lnk.Bio's first-year promotional .bio domain bundle or large icon/grid library and are comfortable paying separate add-on renewals for external domains or bookings.",
      "You manage multiple client link lists on Lnk.Bio's annual Ultra tier and prefer grid-style Instagram link directories.",
    ],
    chooseGetAtMePoints: [
      `You want concierge custom domain DNS setup, native 30-minute booking with owner .ics export, client star ratings & testimonials, live visitor chat, referrals, and 30-day analytics bundled into one Pro plan (${PRO_PRICE_LABEL}) instead of stacking add-ons.`,
      `You want a fast, dark-mode client-conversion hub starting Free forever (${THEME_COUNT} built-in themes, collapsible sections, scheduled links, QR sharing & ${LINK_TEMPLATE_COUNT} one-click templates) with ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) if you only need unlimited links.`,
      `You want a clear upgrade path to ProMax (${PROMAX_PRICE_LABEL}) for custom weekly booking availability, appointment payment settings, rich media posts, and Verified & Vetted badge applications.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and apply a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Mocha, Dracula, or Tokyo).`,
      },
      {
        title: `Organize your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Rebuild your social, portfolio, booking, and zero-commission payment links using collapsible sections and drag-and-drop ordering (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your lnk.bio URL and activate Pro bookings & concierge DNS",
        description: `Replace your lnk.bio link across Instagram, TikTok, YouTube, and X, then turn on GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, live chat, 30-day analytics, and concierge custom domain setup.`,
      },
    ],
    faqs: [
      {
        question:
          "How does GetAt.Me Pro compare to stacking Lnk.Bio's one-time tiers with domain and booking add-ons?",
        answer: `Lnk.Bio's Mini and Unique tiers keep base link directories low-cost, while connecting an external custom domain or adding a booking calendar typically requires separate recurring add-ons or moving to Lnk.Bio's annual Ultra tier. GetAt.Me Pro (${PRO_PRICE_LABEL}) bundles unlimited links, concierge custom domain DNS setup, native 30-minute booking with owner .ics export, client star ratings & testimonials, referrals, live visitor chat, and 30-day analytics under one flat rate.`,
      },
      {
        question: "Does GetAt.Me charge an extra annual fee to connect my existing custom domain?",
        answer: `No. Hands-on concierge custom domain DNS setup is included at no extra add-on charge on GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) — you simply keep your domain at your own registrar.`,
      },
      {
        question: "What if I only want unlimited links without bookings, chat, or a custom domain?",
        answer: `GetAt.Me ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) removes the Free ${FREE_LINK_LIMIT}-link base limit (${FREE_MAX_LINKS} max via friend invites) while keeping all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and QR sharing.`,
      },
      {
        question: "What client-conversion tools does GetAt.Me include beyond Lnk.Bio?",
        answer: `Beyond outbound link buttons, GetAt.Me Pro (${PRO_PRICE_LABEL}) gives service pros and creators a native 30-minute booking form (default Mon–Fri 9–5 + owner .ics calendar export), client star ratings & written testimonials, a client referral network, and real-time visitor messaging on one mobile-first page.`,
      },
    ],
    relatedComparisonSlugs: [
      "allmylinks",
      "direct-me",
      "hopp",
      "solo-to",
      "bio-link",
      "linktree",
      "taplink",
    ],
    relatedUseCaseSlugs: ["creators", "freelancers", "local-businesses"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "tattoo-artist-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "tap-bio",
    path: "/compare/tap-bio",
    source: "compare_tap_bio",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    isDiscontinued: true,
    discontinuedDateLabel: "October 31, 2026",
    discontinuedAlternativeHeading:
      "Consider a Swipeable Card or Instagram-Grid Tool Instead When…",
    title: "Best Tap Bio Alternative (2026): Migrate to GetAt.Me",
    description:
      "Tap Bio shut down October 31, 2026. Rebuild on GetAt.Me Free forever with 9 dark themes, native bookings, client reviews, live chat & custom domains.",
    eyebrow: "Discontinued Platform Migration",
    h1: "Best Tap Bio Alternative After the Shutdown: Durable Bio Hub on GetAt.Me",
    lead: `Tap Bio officially shut down on October 31, 2026, taking all hosted tap.bio profiles offline and directing visitors to Link in Profile. Rebuild a lasting bio hub on GetAt.Me Free forever with ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} one-click templates — then add native 30-minute bookings, client star ratings & written testimonials, live visitor chat, 30-day analytics, and your own custom domain on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Tap Bio",
    competitorCategory: "Discontinued Card Bio Tool (Shut Down Oct 2026)",
    shortSummary:
      "Tap Bio shut down Oct 31, 2026 and tap.bio profiles went offline. Rebuild on GetAt.Me Free forever or Pro with bookings, reviews & custom domains.",
    verdictHeadline:
      "Best Tap Bio alternative for a durable bio hub with bookings & your own domain",
    verdictBody: `Tap Bio was known for Instagram Story-style swipeable cards on tap.bio URLs before permanently shutting down on October 31, 2026 with all user profiles taken offline. If you are replacing broken tap.bio links across Instagram, TikTok, or YouTube, GetAt.Me lets creators, DJs, and service pros launch Free forever in minutes — and upgrade to GetAt.Me Pro (${PRO_PRICE_LABEL}) for unlimited links, native 30-minute bookings with owner .ics export, client star ratings & written testimonials, live visitor chat, 30-day analytics, and concierge custom domain DNS setup so you own your bio URL long-term.`,
    competitorFreeTier:
      "Discontinued October 31, 2026 (all tap.bio profiles offline; site directs visitors to Link in Profile)",
    competitorPaidSummary:
      "No active plans — Tap Bio permanently shut down October 31, 2026 (previously offered tiered card-limit plans)",
    competitorCustomDomain:
      "Discontinued (historically hosted on tap.bio URLs without native concierge custom domain setup)",
    competitorBooking:
      "Discontinued (previously relied on outbound external scheduling links rather than native slot booking)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Platform status (2026)",
        getAtMe: "Active, independently operated platform with Free forever & Clerk Billing plans",
        competitor:
          "Permanently shut down October 31, 2026; tap.bio displays a static shutdown notice pointing to Link in Profile",
      },
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor:
          "Discontinued — no longer accepting sign-ups or hosting tap.bio profiles (historically capped Free to a single card)",
      },
      {
        feature: "Paid plans",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor: "No active plans — historical card-tier subscriptions ended with the shutdown",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL",
        competitor:
          "Discontinued — legacy tap.bio profile links are offline and no longer serve creator pages",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules on ProMax",
        competitor:
          "Not available — Tap Bio relied on outbound links and is now permanently offline",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Discontinued — focused on swipeable link/media cards without native client reviews or live chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click templates on Free`,
        competitor: "Previously used horizontal Instagram Story-style swipeable cards; now offline",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view & click totals + printable QR code Free; 30-day trends & 14-day daily breakdown on Pro",
        competitor: "Discontinued — historical Tap Bio dashboards and stats are offline",
      },
    ],
    chooseCompetitorPoints: [
      "Tap Bio itself permanently shut down on October 31, 2026 — if you specifically want an Instagram-post grid companion, Tap Bio's shutdown notice points former users toward its sister product Link in Profile.",
      "If you strictly prefer designing swipeable card stacks on a phone app rather than managing links, bookings, and reviews from both desktop and mobile browsers, review mobile card builders like Milkshake.",
      "If you only want a static outbound link directory without native bookings, client reviews, live visitor messaging, or concierge custom domain setup.",
    ],
    chooseGetAtMePoints: [
      `You want to replace broken tap.bio links in minutes with a fast, desktop + mobile hub that starts Free forever (${THEME_COUNT} dark themes, collapsible sections & ${LINK_TEMPLATE_COUNT} one-click templates).`,
      `You want to own your branded URL via Pro concierge custom domain DNS setup (${PRO_PRICE_LABEL}) so a future bio-tool shutdown never breaks your social profiles.`,
      "You want native 30-minute bookings with owner .ics export, client star ratings & written testimonials, live visitor chat, 30-day analytics, and zero GetAt.Me cut on outbound tip or deposit links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and select from ${THEME_COUNT} built-in dark themes (such as Tokyo, Dracula, or Mocha).`,
      },
      {
        title: `Rebuild your links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Re-add your social, music, portfolio, press kit, and zero-commission payment links using collapsible sections and scheduled links (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace broken tap.bio links and lock in your own custom domain",
        description: `Update every outdated tap.bio URL across Instagram, TikTok, YouTube, and X — and activate Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client reviews, live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "What happened to Tap Bio and why do old tap.bio links no longer work?",
        answer:
          "Tap Bio officially shut down on October 31, 2026. All Tap Bio accounts and hosted tap.bio profile pages were taken offline, and visiting tap.bio now shows a shutdown notice directing users to Link in Profile.",
      },
      {
        question: "Can former Tap Bio users migrate links and start on GetAt.Me for free?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, ${LINK_TEMPLATE_COUNT} one-click link templates, and printable QR sharing — with optional upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}) or ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}).`,
      },
      {
        question: "How can former Tap Bio creators prevent broken bio links in the future?",
        answer: `Host your bio hub on a domain you own. GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) include hands-on concierge custom domain DNS setup so your audience always visits your own branded domain instead of a third-party link.`,
      },
      {
        question: "What does GetAt.Me Pro include that Tap Bio did not offer?",
        answer: `Beyond fast mobile links, GetAt.Me Pro (${PRO_PRICE_LABEL}) adds unlimited links, a native 30-minute booking form (default Mon–Fri 9–5 + owner .ics calendar export), client star ratings & written testimonials, a referral network, live visitor chat, 30-day daily analytics, and concierge custom domain setup.`,
      },
    ],
    relatedComparisonSlugs: ["milkshake", "bento", "koji"],
    relatedUseCaseSlugs: ["creators", "musicians-and-artists"],
    relatedTemplateSlugs: ["dj-event-booking-bio", "creator-media-kit-bio"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "bio-site",
    path: "/compare/bio-site",
    source: "compare_bio_site",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Bio Site (2026): Comparison",
    description:
      "Compare GetAt.Me vs Bio Site by Squarespace on custom domains, native bookings, client reviews, live chat, payment link fees, and Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Bio Site: Custom Domain & Client Hub vs Squarespace Bio Page",
    lead: `Bio Sites by Squarespace (bio.site, built alongside Squarespace's Unfold ecosystem) offers free visual link pages on bio.site URLs without requiring a full website plan, while keeping standalone pages on bio.site addresses and focusing on embeds and monetization blocks over live client relationships. GetAt.Me starts Free forever and bundles native custom domain hosting with concierge DNS setup, 30-minute bookings, client star ratings & written testimonials, referrals, live visitor chat, and 30-day analytics into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Bio Site",
    competitorCategory: "Squarespace Link-in-Bio",
    shortSummary:
      "Compare Squarespace's Bio Site (bio.site) against GetAt.Me Pro's concierge custom domain, native bookings, client reviews & live chat.",
    verdictHeadline:
      "Choose GetAt.Me for native custom domain hosting, client reviews & live visitor chat",
    verdictBody: `Bio Sites by Squarespace (bio.site — separate from Bio.link) is a clean free pick if you want unlimited links, Unfold/Squarespace design templates, mailing-list capture, or social embeds on a bio.site URL. Once you want your bio hub natively hosted on your own custom domain (without forwarding tricks or a full Squarespace website subscription), paired with client star ratings & written testimonials, a client referral network, live visitor chat, and zero GetAt.Me commission on outbound tip or deposit links, GetAt.Me Pro (${PRO_PRICE_LABEL}) puts the complete conversion stack in one place.`,
    competitorFreeTier:
      "Free bio.site pages with unlimited links, Squarespace/Unfold templates & basic stats (check biosites.com)",
    competitorPaidSummary:
      "Free core builder (standalone Bio Sites Pro retired); platform fees apply to built-in monetization blocks, or upgrade to a full Squarespace website plan (check biosites.com)",
    competitorCustomDomain:
      "Hosted on bio.site URLs; custom domains require domain forwarding/redirecting or a full paid Squarespace website plan",
    competitorBooking:
      "Built-in appointment scheduling / Squarespace ecosystem integrations (check biosites.com for current limits and fees)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} built-in dark themes, scheduled links & QR sharing`,
        competitor:
          "Free bio.site pages with unlimited links, Squarespace/Unfold templates, social embeds & basic stats",
      },
      {
        feature: "Pricing & upgrade path",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Free core Bio Sites builder (standalone Bio Sites Pro discontinued); monetization blocks carry platform transaction fees, and full sites/Acuity require separate paid Squarespace plans (check biosites.com)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Native custom domain hosting included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup",
        competitor:
          "Standalone pages stay on bio.site/yourname; custom domains rely on URL forwarding/redirecting or moving onto a full paid Squarespace website",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom schedules & payment settings on ProMax",
        competitor:
          "Built-in appointment scheduling and Squarespace/Acuity ecosystem workflows (check biosites.com for current terms)",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, client referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on link layouts, media embeds, mailing-list capture & monetization blocks; no native client review showcase, referral network, or live visitor chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Curated Squarespace & Unfold visual templates with custom font, color, and layout options",
      },
      {
        feature: "Payment & tip links",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or store URLs across all tiers",
        competitor:
          "Built-in Stripe/PayPal monetization blocks (tips, crowdfunding, digital downloads) carry Bio Sites platform transaction fees in addition to processor fees (check biosites.com)",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor: "Built-in views & link-click analytics inside the Bio Sites / Unfold dashboard",
      },
    ],
    chooseCompetitorPoints: [
      "You want an immediately free bio.site URL with unlimited outbound links, Squarespace/Unfold editorial styling, mailing-list sign-up, or social feed embeds without needing native custom domain hosting.",
      "You already run a Squarespace website or use the Unfold app and want to manage multiple bio.site pages or sell digital downloads and tips inside Squarespace's ecosystem.",
      "You do not need built-in client star ratings & written testimonials, a client referral network, or real-time visitor chat on your bio page.",
    ],
    chooseGetAtMePoints: [
      `You want native custom domain hosting with hands-on concierge DNS setup included on GetAt.Me Pro (${PRO_PRICE_LABEL}) instead of staying on bio.site URLs or paying for a full website builder.`,
      "You want visitors to book 30-minute consults (with owner .ics calendar export), read client star ratings & written testimonials, explore partner referrals, and message you in live chat on one mobile hub.",
      `You want zero GetAt.Me commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or checkout URLs plus ${THEME_COUNT} dark themes, collapsible sections, scheduled links, QR codes, and ${LINK_TEMPLATE_COUNT} one-click templates starting Free forever.`,
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Rosepine, Mocha, or Tokyo).`,
      },
      {
        title: `Rebuild your core links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your portfolio, social, vendor guide, booking, and zero-commission payment links using collapsible sections and scheduled links (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your bio.site link and connect your custom domain on Pro",
        description: `Replace your bio.site URL across Instagram, TikTok, Pinterest, and YouTube — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, referrals, live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How is Bio Site (bio.site by Squarespace) different from Bio.link?",
        answer:
          "Bio Sites (bio.site) is Squarespace's link-in-bio builder connected to the Unfold app ecosystem, whereas Bio.link is a separate minimalist link-list platform. GetAt.Me maintains dedicated head-to-head comparisons for both platforms so you can evaluate exact differences.",
      },
      {
        question: "Can I host a Squarespace Bio Site directly on my own custom domain?",
        answer: `Standalone Bio Sites are hosted on bio.site/yourname URLs, and using a custom domain typically requires domain forwarding/redirecting or building a page on a full paid Squarespace website plan. GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) include native custom domain hosting with hands-on concierge DNS setup.`,
      },
      {
        question:
          "Does GetAt.Me take a platform fee on tips or payment links like Bio Sites monetization blocks?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound links to Venmo, Cash App, PayPal, Buy Me a Coffee, or your own contract and checkout portals across Free, Premium, Pro, and ProMax.",
      },
      {
        question:
          "What client-conversion features does GetAt.Me Pro include that Bio Site does not?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) bundles native custom domain hosting, a 30-minute booking form (default Mon–Fri 9–5 + owner .ics export), client star ratings & written testimonials, a client referral network, real-time visitor messaging, and 30-day daily analytics — while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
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
      "hopp",
      "solo-to",
      "carrd",
      "linktree",
      "milkshake",
      "bio-link",
    ],
    relatedUseCaseSlugs: [
      "creators",
      "freelancers",
      "local-businesses",
      "beauty-and-grooming-pros",
      "event-and-wedding-pros",
      "home-and-design-pros",
      "pet-and-animal-pros",
    ],
    relatedTemplateSlugs: [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "personal-chef-catering-booking-bio",
      "interior-designer-staging-booking-bio",
      "photographer-booking-portfolio",
      "creator-media-kit-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "snipfeed",
    path: "/compare/snipfeed",
    source: "compare_snipfeed",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Snipfeed (2026): Comparison",
    description:
      "Compare GetAt.Me vs Snipfeed (Planoly Creator Store) on Free forever plans, concierge custom domains, native bookings, client reviews & live chat.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Snipfeed: Standalone Free Hub vs Planoly Creator Store",
    lead: `Snipfeed was acquired by Planoly in April 2024 and folded into Planoly's Creator Store ecosystem (with snipfeed.co redirecting to Planoly), bundling storefront tools inside Planoly's social-planning plans. GetAt.Me gives creators, coaches, consultants, and service pros a standalone permanent Free plan and scales to Pro (${PRO_PRICE_LABEL}) with native 30-minute bookings, client star ratings & written testimonials, referrals, live visitor chat, 30-day analytics, and concierge custom domain DNS setup.`,
    competitorName: "Snipfeed",
    competitorCategory: "Planoly Creator Store",
    shortSummary:
      "Compare Snipfeed (now Planoly Creator Store) against GetAt.Me Free forever, concierge custom domains, bookings, client reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for a standalone Free forever plan & client-relationship hub",
    verdictBody: `Snipfeed no longer runs as a standalone free link-in-bio service — following Planoly's April 2024 acquisition, its storefront lives inside Planoly's Creator Store alongside social scheduling, digital downloads, courses, and paid-tier custom domains (check planoly.com for current plans and fee terms). GetAt.Me wins when you want a standalone link-in-bio that starts Free forever without a trial clock or social-scheduler bundle, and brings native 30-minute bookings with owner .ics export, client star ratings & written testimonials, a client referral network, live visitor chat, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorFreeTier:
      "Merged into Planoly Creator Store (no standalone Snipfeed free tier; limited Planoly free access / trial — check planoly.com)",
    competitorPaidSummary:
      "Bundled inside paid Planoly Creator Store / social-planning subscription tiers (0% Planoly platform fee advertised; processor fees apply — check planoly.com)",
    competitorCustomDomain:
      "Supported on higher paid Planoly Creator Store tiers with self-managed DNS (check planoly.com)",
    competitorBooking:
      "Native 1:1 consultation & coaching bookings inside paid Planoly Creator Store plans",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Free tier & standalone access",
        getAtMe: `Standalone Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Standalone Snipfeed merged into Planoly Creator Store (snipfeed.co redirects to Planoly); Creator Store features sit inside Planoly plans (check planoly.com)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered Planoly social-planning + Creator Store subscriptions after free trial (check planoly.com for current rates)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL",
        competitor:
          "Available on upper paid Planoly Creator Store tiers with self-managed DNS setup (check planoly.com)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "Built-in 1:1 coaching and consultation booking inside paid Planoly Creator Store plans",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, client referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Storefront checkout & paid Q&A blocks focused on digital commerce; no native service review showcase, referral network, or live visitor chat",
      },
      {
        feature: "Digital products & payment links",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or store URLs across all tiers",
        competitor:
          "Native digital downloads, courses, memberships & print-on-demand via Planoly Creator Store (0% platform fee advertised; processor fees apply — check planoly.com)",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Storefront-first mobile page templates bundled with Planoly visual social-planning tools",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor: "Storefront sales and link analytics tied to Planoly workspace tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You already plan and schedule social posts inside Planoly and want an all-in-one Creator Store for digital downloads, courses, memberships, or print-on-demand merch.",
      "You need native in-page digital product checkout funnels rather than linking out to your existing store or payment portals.",
      "You do not need a permanent standalone Free link-in-bio tier, client star ratings & written testimonials, a client referral network, or live visitor chat.",
    ],
    chooseGetAtMePoints: [
      `You want a standalone bio hub that starts Free forever without subscribing to a social-scheduling suite (${THEME_COUNT} dark themes, collapsible sections, scheduled links, QR sharing & ${LINK_TEMPLATE_COUNT} one-click templates).`,
      `You want transparent flat pricing on GetAt.Me Pro (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup instead of stepping up to higher bundled suite tiers.`,
      "You convert clients through trust — combining native 30-minute bookings (with owner .ics calendar export), client star ratings & written testimonials, partner referrals, live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound payment links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Mocha, Rosepine, or Tokyo).`,
      },
      {
        title: `Rebuild your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social profiles, portfolio, service menu, booking URL, and zero-commission payment or storefront links inside collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace legacy snipfeed.co links and launch Pro on your own domain",
        description: `Swap every snipfeed.co or Planoly bio URL across Instagram, TikTok, YouTube, and LinkedIn — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, referrals, live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "What happened to Snipfeed and how does it relate to Planoly Creator Store?",
        answer:
          "Planoly acquired Snipfeed in April 2024 and integrated its monetization and link-in-bio features into Planoly's Creator Store ecosystem, with snipfeed.co redirecting to Planoly. Creators looking for a standalone link-in-bio without bundling a social-media scheduling suite often evaluate GetAt.Me as a clean alternative.",
      },
      {
        question: "Does GetAt.Me offer a permanent Free tier without a social-scheduler bundle?",
        answer: `Yes. GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, ${LINK_TEMPLATE_COUNT} one-click link templates, and printable QR sharing — with standalone upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}), or ${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL}).`,
      },
      {
        question:
          "How does custom domain setup compare between GetAt.Me Pro and Planoly Creator Store?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup starting on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Planoly gates custom domain support to higher paid tiers with self-managed DNS (check planoly.com for current tier eligibility).`,
      },
      {
        question: "Does GetAt.Me take a commission on outbound payment, tip, or product links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or external storefront URLs across Free, Premium, Pro, and ProMax — while Pro adds native 30-minute bookings, client star ratings & written testimonials, partner referrals, live visitor chat, and 30-day analytics.",
      },
    ],
    relatedComparisonSlugs: [
      "zaap",
      "pensight",
      "pillar",
      "stan-store",
      "beacons",
      "later-linkinbio",
      "linktree",
    ],
    relatedUseCaseSlugs: ["creators", "coaches", "consultants"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "coach-discovery-call-bio",
      "esthetician-medspa-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "pillar",
    path: "/compare/pillar",
    source: "compare_pillar",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Pillar (2026): Comparison",
    description:
      "Compare GetAt.Me vs Pillar (pillar.io) on permanent Free plans, concierge custom domains, native bookings, client star ratings & live chat.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Pillar: Free-Forever Hub vs Paid Creator Store Suite",
    lead: `Pillar (pillar.io) bundles a creator link-in-bio, auto-updating sponsor media kit, digital product & course storefront, and calendar bookings into paid subscription tiers after a trial. GetAt.Me gives creators, coaches, consultants, and service pros a permanent Free plan and puts native 30-minute bookings, client star ratings & written testimonials, a client referral network, live visitor chat, 30-day analytics, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Pillar",
    competitorCategory: "Media-Kit & Creator Store",
    shortSummary:
      "Compare Pillar's creator store & media kit suite against GetAt.Me Free forever, concierge custom domains, bookings, client reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for a permanent Free plan & flat-rate client-conversion hub",
    verdictBody: `Pillar (pillar.io) is built for influencers and digital-product creators who want an auto-updating social media kit, native digital download and course storefront, and email/funnel tools inside a paid subscription suite (check pillar.io for current tiers, custom domain eligibility, and transaction fee terms). GetAt.Me wins when you want a permanent Free link-in-bio without a trial clock, flat Pro pricing (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics export, client star ratings & written testimonials, an on-page client referral network, live visitor chat, and zero GetAt.Me commission on outbound payment or store links.`,
    competitorFreeTier:
      "Trial-oriented entry (no permanent full-featured free link-in-bio tier — check pillar.io)",
    competitorPaidSummary:
      "Paid Creator, Entrepreneur & Professional subscription tiers (entry tier carries platform sales fee; removed on upper tiers — check pillar.io)",
    competitorCustomDomain:
      "Gated to upper paid tiers (Entrepreneur & above) with self-managed DNS (check pillar.io)",
    competitorBooking: "Built-in 1:1 calendar & coaching appointment bookings on paid Pillar plans",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Trial-oriented creator suite focused on paid subscription tiers rather than a permanent Free link-in-bio (check pillar.io)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Creator, Entrepreneur, and Professional paid tiers (check pillar.io for current subscription rates and platform fee terms)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL",
        competitor:
          "Requires stepping up to upper paid tiers (Entrepreneur+) with self-managed DNS setup (check pillar.io)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "Native 1:1 calendar bookings and video-call integrations included on paid Pillar plans",
      },
      {
        feature: "Media kit & digital storefront",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or external store & media-kit URLs across all tiers",
        competitor:
          "Auto-updating social media kit, native digital download/course storefront, and sales funnels (platform sales fee applies on entry Creator tier; check pillar.io)",
      },
      {
        feature: "Ratings, referrals & live chat",
        getAtMe:
          "Built-in client star ratings, written testimonials, on-page client/partner referral network & real-time visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on creator commerce, media kits & SaaS affiliate links; no native on-page client star-rating showcase, partner referral network, or live visitor chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Mobile-first creator storefront and media-kit templates tied to paid Pillar plans",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor:
          "Social media-kit analytics (update frequency varies by tier), storefront reporting & QR business card on paid tiers",
      },
    ],
    chooseCompetitorPoints: [
      "You actively pitch brand sponsorships and want Pillar's auto-updating live media kit with synced social audience metrics.",
      "You sell hosted digital downloads, online courses, or event tickets directly inside an all-in-one creator storefront and email funnel.",
      "You are ready to budget for paid creator-commerce tiers and do not need a permanent Free plan, on-page client star ratings, a partner referral network, or live visitor chat.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio today with zero trial clock (${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing & ${LINK_TEMPLATE_COUNT} one-click templates).`,
      `You want flat, predictable pricing on GetAt.Me Pro (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup instead of upgrading to an upper-tier creator-commerce plan for custom domains.`,
      "You convert clients through trust and direct conversation — combining native 30-minute bookings (with owner .ics calendar export), client star ratings & written testimonials, an on-page client referral network, live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound payment links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Rosepine, Mocha, or Dracula).`,
      },
      {
        title: `Rebuild your priority links with ${LINK_TEMPLATE_COUNT} one-click templates`,
        description: `Add your social profiles, press/media-kit link, service menu, booking URL, and zero-commission payment or external store links inside collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your Pillar bio URL and activate Pro on your own domain",
        description: `Replace your pillar.io bio link across Instagram, TikTok, YouTube, and LinkedIn — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, partner referrals, live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "Does GetAt.Me offer a permanent Free tier compared to Pillar?",
        answer: `Yes. Unlike Pillar's trial-oriented creator-commerce model, GetAt.Me Free is permanent with ${FREE_LINK_LIMIT} base links (expandable to ${FREE_MAX_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, ${LINK_TEMPLATE_COUNT} one-click link templates, and printable QR sharing — with standalone upgrades to ${PLAN_CATALOG.premium.name} (${PREMIUM_PRICE_LABEL}), ${PLAN_CATALOG.pro.name} (${PRO_PRICE_LABEL}), or ${PLAN_CATALOG.promax.name} (${PROMAX_PRICE_LABEL}).`,
      },
      {
        question: "How does custom domain access compare between GetAt.Me Pro and Pillar?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup starting on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Pillar gates custom domain storefronts to upper paid tiers (such as Entrepreneur and above) with self-managed DNS (check pillar.io for current plan terms).`,
      },
      {
        question: "Does GetAt.Me include an auto-updating sponsor media kit like Pillar?",
        answer:
          "No. Pillar specializes in auto-synced social media kits and hosted digital-product/course storefronts. GetAt.Me focuses on relationship-first client conversion — pairing clean dark-mode bio pages with native 30-minute bookings, client star ratings & written testimonials, an on-page client referral network, live visitor chat, 30-day analytics, and concierge custom domains, while letting you link out to any media kit or store URL with zero GetAt.Me commission.",
      },
      {
        question: "Does GetAt.Me charge a transaction fee on outbound payment or store links?",
        answer:
          "No. GetAt.Me charges zero platform sales commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or external storefront links across Free, Premium, Pro, and ProMax — while ProMax also adds appointment payment settings and custom weekly booking availability.",
      },
    ],
    relatedComparisonSlugs: [
      "komi",
      "zaap",
      "pensight",
      "beacons",
      "stan-store",
      "snipfeed",
      "linktree",
    ],
    relatedUseCaseSlugs: ["creators", "coaches", "consultants"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "coach-discovery-call-bio",
      "nail-tech-lash-studio-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "pensight",
    path: "/compare/pensight",
    source: "compare_pensight",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Pensight (2026): Comparison",
    description:
      "Compare GetAt.Me vs Pensight (pensight.com) on custom domains, native bookings, client star ratings, referrals, live chat & pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Pensight: Flat-Rate Conversion Hub vs Coaching Storefront",
    lead: `Pensight (pensight.com) combines a creator and coaching link-in-bio with 1:1 and group coaching sessions, built-in video calling, paid Video Q&A, hosted courses, digital downloads, and memberships. GetAt.Me keeps your bio hub lightweight and relationship-first — starting Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and bringing native 30-minute bookings, client star ratings & written testimonials, an on-page client referral network, open visitor live chat, 30-day analytics, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Pensight",
    competitorCategory: "Coaching & Creator Storefront",
    shortSummary:
      "Compare Pensight's coaching & digital-product storefront against GetAt.Me Pro's concierge domains, bookings, client reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for flat Pro pricing, concierge DNS & on-page trust tools",
    verdictBody: `Pensight (pensight.com) is purpose-built for coaches, educators, and knowledge creators who want hosted courses, multi-session coaching bundles, group workshops, built-in video calling with recording, paid Video Q&A, memberships, and email marketing automations in one storefront (check pensight.com for current Free vs paid tier limits and published transaction-fee terms). GetAt.Me wins when you want a permanent Free link-in-bio with all ${THEME_COUNT} dark themes and custom avatar & cover branding, flat Pro pricing (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics calendar export, an on-page client/partner referral network, open visitor live chat without forcing prospects into a storefront account, and zero GetAt.Me commission on outbound payment or store links.`,
    competitorFreeTier:
      "Free starter tier for basic bio links, digital products & 1:1 sessions (Pensight branding; advanced commerce locked — check pensight.com)",
    competitorPaidSummary:
      "Higher-priced Pro & business subscription tiers plus published transaction-fee policy on storefront sales (check pensight.com)",
    competitorCustomDomain:
      "Gated to higher paid tiers (not on Free) with self-managed DNS setup (check pensight.com)",
    competitorBooking:
      "Native 1:1 & group coaching sessions, multi-session bundles, built-in video calling & paid Video Q&A",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Free starter tier with basic bio links, digital downloads & 1:1 booking; Pensight branding and locked advanced features (check pensight.com)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Higher-priced Pro and business subscription tiers for full commerce, memberships, courses & automations (check pensight.com)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL",
        competitor:
          "Unlocked only on higher paid Pensight tiers with self-managed DNS configuration (check pensight.com)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "Native 1:1 sessions, coaching bundles, group events, built-in video calling & call recording on Pensight",
      },
      {
        feature: "Payments & digital storefront",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or external store & checkout links across all tiers",
        competitor:
          "Hosted courses, digital downloads, memberships, upsells & built-in checkout under Pensight's published transaction-fee policy (check pensight.com)",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Post-session/purchase client reviews, in-platform client messaging & creator affiliate tools tied to Pensight storefront accounts",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Mobile-first creator & coaching storefront layouts tailored to product cards and session checkout",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor:
          "Storefront sales, conversion pixel integrations & email marketing automation analytics across Pensight plans",
      },
    ],
    chooseCompetitorPoints: [
      "You sell hosted multi-module online courses, recurring paid memberships, or digital downloads and want checkout upsells and email automations built directly into your bio storefront.",
      "You run paid 1:1 coaching bundles, live group workshops, or paid Video Q&A and want built-in video calling with automatic call recording inside one platform.",
      "You prefer an all-in-one knowledge-commerce suite over a lean, lower-cost link-in-bio hub with concierge custom domain setup and an on-page partner referral network.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio today with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
      `You want flat, lower-cost Pro pricing (${PRO_PRICE_LABEL}) that includes hands-on concierge custom domain DNS setup instead of paying for a full course-and-membership storefront tier just to own your URL.`,
      "You convert clients and local leads through fast personal trust — combining native 30-minute bookings (with owner .ics calendar export), on-page client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound payment or checkout links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Tomorrow, Mocha, or Monokai).`,
      },
      {
        title: `Add your coaching, booking & payment links with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Organize your top offers, social channels, external course or checkout URLs, and zero-commission PayPal, Venmo, or Cash App links inside collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your Pensight bio URL and activate Pro on your domain",
        description: `Replace your pensight.com bio link across Instagram, TikTok, LinkedIn, and YouTube — and turn on GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, partner referrals, open live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me Pro pricing compare to Pensight's paid storefront plans?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Check pensight.com for Pensight's current Free vs paid storefront subscription rates and transaction-fee terms.`,
      },
      {
        question: "Does GetAt.Me include built-in video calling or hosted courses like Pensight?",
        answer:
          "No. Pensight specializes in hosted courses, memberships, digital-download checkout, and built-in video calling for coaching calls. GetAt.Me focuses on fast, relationship-first link-in-bio conversion — letting you book 30-minute sessions with owner .ics export, collect client star ratings, answer pre-booking questions in open live chat, cross-refer trusted partners, and link to any external course, Zoom/Meet room, or payment URL with zero GetAt.Me commission.",
      },
      {
        question: "How does custom domain setup compare between GetAt.Me Pro and Pensight?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup starting on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Pensight gates custom domain support to higher-priced paid tiers with self-managed DNS configuration (check pensight.com for current tier eligibility).`,
      },
      {
        question: "Does GetAt.Me take a percentage fee on outbound coaching or payment links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external checkout and course URLs across Free, Premium, Pro, and ProMax — while ProMax also adds appointment payment settings, custom weekly booking availability, rich posts, and Verified & Vetted badge applications.",
      },
    ],
    relatedComparisonSlugs: ["zaap", "stan-store", "pillar", "beacons", "snipfeed", "linktree"],
    relatedUseCaseSlugs: [
      "coaches",
      "fitness-and-wellness-coaches",
      "educators-and-tutors",
      "consultants",
      "creators",
    ],
    relatedTemplateSlugs: [
      "coach-discovery-call-bio",
      "tutor-music-teacher-booking-bio",
      "consultant-booking-page",
      "barber-shop-booking-bio",
    ],
    relatedBlogSlugs: ["link-in-bio-for-consultants", "best-link-in-bio-alternatives-2026"],
  },
  {
    slug: "zaap",
    path: "/compare/zaap",
    source: "compare_zaap",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Zaap (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Zaap (zaap.ai) on custom domains, native bookings, client star ratings, referrals, live chat & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Zaap: Flat-Rate Conversion Hub vs Creator Storefront",
    lead: `Zaap (zaap.ai) combines a creator link-in-bio with digital-product downloads, 1:1 coaching offers, social media embeds, and built-in email list collection. GetAt.Me keeps your bio hub fast and relationship-first — starting Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and bringing native 30-minute bookings, client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Zaap",
    competitorCategory: "Creator Storefront & Email Bio",
    shortSummary:
      "Compare Zaap's digital-product, coaching & email storefront against GetAt.Me Pro's concierge domains, bookings, client reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for flat Pro pricing, concierge DNS & on-page trust tools",
    verdictBody: `Zaap (zaap.ai) is a strong fit for creators and educators who want hosted digital downloads, lead-magnet email capture, built-in newsletter broadcasts, social feed auto-sync, and 1:1 coaching checkout inside one creator storefront (check zaap.ai for current Free vs paid plan limits, subscription rates, and storefront transaction-fee terms). GetAt.Me wins when you want a permanent Free link-in-bio with all ${THEME_COUNT} dark themes and custom avatar & cover branding, flat Pro pricing (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics calendar export, on-page client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, and zero GetAt.Me commission on outbound store or payment links.`,
    competitorFreeTier:
      "Free starter tier for basic bio links, digital offers & email capture (Zaap branding and plan limits apply — check zaap.ai)",
    competitorPaidSummary:
      "Paid creator subscription tiers unlocking expanded storefront, email & domain features (check zaap.ai for current rates & fee terms)",
    competitorCustomDomain:
      "Gated to paid Zaap plans (not on Free) with self-managed DNS setup (check zaap.ai)",
    competitorBooking:
      "Native 1:1 coaching & consulting call booking paired with Stripe/PayPal storefront checkout",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Free starter tier with core bio links, starter storefront & lead capture; Zaap branding and tier limits apply (check zaap.ai)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Paid creator subscription tiers for expanded digital products, email broadcasts & domain features (check zaap.ai)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL",
        competitor: "Gated to paid Zaap tiers with self-managed DNS configuration (check zaap.ai)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "1:1 coaching & consulting call booking integrated into Zaap's creator storefront",
      },
      {
        feature: "Digital products & email marketing",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound store, newsletter signup, Venmo, Cash App, PayPal, or Buy Me a Coffee links across all tiers",
        competitor:
          "Hosted digital downloads, lead-magnet email capture & built-in email newsletter broadcasts inside Zaap (check zaap.ai for fee/send limits)",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Focused on creator product cards, coaching checkout & email list growth rather than an on-page partner referral network or open visitor live chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Foldered link blocks, thumbnail cards, social embeds & auto-synced feed widgets geared toward creator storefronts",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor:
          "Storefront sales, subscriber list & link click reporting across Zaap tiers (check zaap.ai)",
      },
    ],
    chooseCompetitorPoints: [
      "You want to host digital downloads (e-books, templates, presets) and collect payouts directly inside your link-in-bio without connecting an external storefront.",
      "You want lead-magnet email capture and built-in newsletter broadcasts bundled into the same creator tool instead of linking to a dedicated email platform.",
      "You prioritize foldered media embeds and social content auto-sync over on-page client star ratings, a partner referral network, open live visitor chat, and concierge custom domain DNS setup.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio today with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
      `You want flat, predictable Pro pricing (${PRO_PRICE_LABEL}) that includes hands-on concierge custom domain DNS setup instead of configuring DNS yourself on a creator-commerce tier.`,
      "You convert clients and local service leads through personal trust — combining native 30-minute bookings (with owner .ics export), client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound store or payment URLs.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Mocha, Macchiato, or Dracula).`,
      },
      {
        title: `Organize your offers, newsletter & payment links with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Add your social profiles, external digital store or newsletter signup URL, service menu, and zero-commission PayPal, Venmo, or Cash App links inside collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your Zaap bio URL and activate Pro on your domain",
        description: `Replace your zaap.ai bio link across Instagram, TikTok, YouTube, and LinkedIn — and turn on GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, partner referrals, open live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me compare to Zaap's Free and paid creator plans?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Zaap also offers a Free starter tier alongside paid creator plans — check zaap.ai for its current rates, feature limits, and transaction-fee terms.`,
      },
      {
        question: "Does GetAt.Me host digital downloads or send email newsletters like Zaap?",
        answer:
          "No. Zaap bundles digital-download hosting, lead-magnet email capture, and built-in email newsletter broadcasts inside its creator storefront. GetAt.Me focuses on fast, relationship-first conversion — pairing native 30-minute bookings, client star ratings & written testimonials, partner referrals, and open live visitor chat with zero-commission outbound links to whatever digital store or email platform you already use.",
      },
      {
        question: "How does custom domain setup compare between GetAt.Me Pro and Zaap?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup starting on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Zaap reserves custom domain connections for paid plans with self-managed DNS setup (check zaap.ai for current plan eligibility).`,
      },
      {
        question:
          "Does GetAt.Me charge a fee on outbound digital-product or coaching payment links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external storefront and checkout URLs across Free, Premium, Pro, and ProMax — while ProMax also unlocks appointment payment settings, custom weekly booking availability, rich posts, and Verified & Vetted badge applications.",
      },
    ],
    relatedComparisonSlugs: [
      "komi",
      "pensight",
      "stan-store",
      "beacons",
      "pillar",
      "snipfeed",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "creators",
      "coaches",
      "educators-and-tutors",
      "consultants",
      "beauty-and-grooming-pros",
    ],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "coach-discovery-call-bio",
      "massage-therapist-wellness-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "komi",
    path: "/compare/komi",
    source: "compare_komi",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Komi (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Komi (komi.io) on custom domains, native bookings, client star ratings, referrals, live chat & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Komi: Flat-Rate Conversion Hub vs Creator Talent Hub",
    lead: `Komi (komi.io) is a creator and talent hub built for artists, influencers, and managed rosters — pairing visual mini-sites and native media embeds with brand partnerships, digital product sales, and fan contact capture. GetAt.Me focuses on fast, relationship-first client conversion — starting Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and bringing native 30-minute bookings, client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Komi",
    competitorCategory: "Creator & Talent Hub",
    shortSummary:
      "Compare Komi's creator & talent hub for artists and brand deals against GetAt.Me Pro's concierge domains, bookings, reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for flat Pro pricing, concierge DNS & native booking",
    verdictBody: `Komi (komi.io) is a strong fit for digital creators, recording artists, and talent teams that want a media-kit mini-site with native YouTube, Spotify, TikTok, and Shopify embeds, brand-partnership workflows, digital-product checkout, and fan email/SMS capture across its Starter free tier and paid Pro/Enterprise plans (check komi.io for current plan limits, trial terms, and transaction-fee details). GetAt.Me wins when you want a permanent Free link-in-bio with all ${THEME_COUNT} dark themes and custom avatar & cover branding, flat Pro pricing (${PRO_PRICE_LABEL}) with hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics calendar export, on-page client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, and zero GetAt.Me commission on outbound store, booking, or payment URLs.`,
    competitorFreeTier:
      "Starter free tier with mini-site, links, Brand Hub access & fan contact capture (Komi branding and tier limits apply — check komi.io)",
    competitorPaidSummary:
      "Paid Pro and enterprise talent subscription tiers unlocking custom domains, expanded campaigns & digital-product tools (check komi.io)",
    competitorCustomDomain:
      "Gated to paid Komi plans (not on Starter/Free), with support-assisted domain setup on eligible paid tiers (check komi.io)",
    competitorBooking:
      "Primarily outbound booking links or commerce/request modules inside creator mini-sites rather than a built-in Mon–Fri consultation calendar (check komi.io)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Starter free tier with creator mini-site, links, Brand Hub access & fan capture; Komi branding and feature limits apply (check komi.io)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Paid Pro and enterprise creator/talent plans with optional trials for custom domains, campaigns & lower sales fees (check komi.io)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup at flat transparent pricing",
        competitor:
          "Gated to paid Komi tiers (not on Starter/Free) with domain mapping assistance on eligible plans (check komi.io)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "Built around media embeds, brand-deal workflows & outbound booking or commerce links rather than native 30-min consultation slots (check komi.io)",
      },
      {
        feature: "Brand partnerships & monetization",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, merch, or external checkout links across all tiers",
        competitor:
          "Built-in Brand Hub partnership workflows, affiliate networks, on-page digital product checkout & fan email/SMS tools (check komi.io for fee terms)",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Focused on fan-list CRM, talent roster management & brand campaigns rather than native client star ratings, partner referral lists & open live chat",
      },
      {
        feature: "Themes & link templates",
        getAtMe: `${THEME_COUNT} curated dark themes, collapsible sections, scheduled links & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Media-kit mini-site modules with native YouTube, Spotify, TikTok & Shopify embeds tailored to entertainment and creator talent",
      },
      {
        feature: "Analytics & QR sharing",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro",
        competitor:
          "Audience engagement, campaign reporting & tracking-pixel support across Komi tiers (check komi.io)",
      },
    ],
    chooseCompetitorPoints: [
      "You are a recording artist, influencer, or managed talent roster prioritizing native Spotify/YouTube/Shopify embeds and built-in brand-partnership marketplace workflows.",
      "You want on-page digital-product checkout, affiliate networks, and fan email/SMS capture bundled directly into one creator mini-site.",
      "You prefer a talent-roster and campaign-management suite over a lean, flat-rate link-in-bio built around native client bookings, star ratings, partner referrals, and open live chat.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio today with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
      `You want flat, lower-cost Pro pricing (${PRO_PRICE_LABEL}) that includes hands-on concierge custom domain DNS setup without upgrading into a higher-priced creator/talent suite.`,
      "You convert clients, couples, sponsors, and local leads through personal trust — combining native 30-minute bookings (with owner .ics calendar export), on-page client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound store or payment URLs.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Dracula, Rosepine, or Tokyo).`,
      },
      {
        title: `Organize your media, portfolio & payment links with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Add your Spotify, YouTube, Instagram, TikTok, media-kit, merch store, and zero-commission Venmo, Cash App, or PayPal URLs inside collapsible sections (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your Komi bio URL and activate Pro on your domain",
        description: `Replace your komi.io bio link across Instagram, TikTok, YouTube, and X — and turn on GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, partner referrals, open live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me Pro pricing compare to Komi's Starter and paid plans?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Komi also offers a Starter free tier alongside paid Pro and enterprise talent tiers — check komi.io for its current subscription rates, trial terms, and transaction-fee details.`,
      },
      {
        question:
          "Does GetAt.Me include a brand-partnership marketplace or fan email CRM like Komi?",
        answer:
          "No. Komi focuses on creator and talent ecosystems with Brand Hub campaign workflows, native media embeds, affiliate networks, and fan contact campaigns. GetAt.Me focuses on fast, relationship-first conversion — giving you native 30-minute booking requests (with owner .ics export), client star ratings & written testimonials, an on-page partner referral network, open live visitor chat, and zero-commission outbound links to your existing merch store, press kit, or email platform.",
      },
      {
        question: "How does custom domain access compare between GetAt.Me Pro and Komi?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup starting on flat-rate Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Komi gates custom domains to its paid Pro and enterprise plans rather than its Starter free tier (check komi.io for current plan eligibility and setup details).`,
      },
      {
        question:
          "Does GetAt.Me take a percentage fee on outbound merch, booking, or payment links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, Shopify merch, or external booking and checkout URLs across Free, Premium, Pro, and ProMax — while ProMax also adds appointment payment settings, custom weekly booking availability, rich posts, and Verified & Vetted badge applications.",
      },
    ],
    relatedComparisonSlugs: ["hoo-be", "beacons", "pillar", "zaap", "stan-store", "linktree"],
    relatedUseCaseSlugs: [
      "creators",
      "musicians-and-artists",
      "freelancers",
      "event-and-wedding-pros",
    ],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "musician-artist-epk",
      "florist-event-design-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "solo-to",
    path: "/compare/solo-to",
    source: "compare_solo_to",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Solo.to (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Solo.to on custom domains, native bookings, client star ratings, referrals, live chat, embeds & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Solo.to: Client Conversion Hub vs Bio Page Builder",
    lead: `Solo.to (solo.to) is a lightweight link-in-bio page builder known for clean visual layouts, social and music/video embeds, custom domains, analytics, and social ad-pixel tools. GetAt.Me focuses on relationship-first client conversion — starting Free forever with ${THEME_COUNT} built-in dark themes and ${LINK_TEMPLATE_COUNT} one-click templates, and bringing native 30-minute bookings, client star ratings & written testimonials, an on-page client/partner referral network, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup into Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Solo.to",
    competitorCategory: "Link-in-Bio & Media Embeds",
    shortSummary:
      "Compare Solo.to's bio page builder with media embeds & ad pixels against GetAt.Me Pro's bookings, reviews, live chat & concierge DNS.",
    verdictHeadline: "Choose GetAt.Me for native bookings, client reviews & concierge DNS",
    verdictBody: `Solo.to (solo.to) is a solid choice if you prioritize a larger free outbound link allowance, inline YouTube/Spotify/SoundCloud embeds, or Meta and TikTok ad-pixel retargeting across its Free Beginner tier and paid subscription tiers (check solo.to for current rates, embed limits, and pixel availability). GetAt.Me wins when your bio link needs to convert visitors into booked clients — combining a permanent Free tier (all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} link templates) with flat Pro pricing (${PRO_PRICE_LABEL}) that bundles hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics export, on-page client star ratings & written testimonials, partner referrals, open live visitor chat, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free Beginner tier with generous outbound links, contact buttons & basic analytics (solo.to branding and plan limits apply — check solo.to)",
    competitorPaidSummary:
      "Tiered paid subscription plans unlocking richer media embeds, extended analytics, ad pixels, branding removal & custom domains (check solo.to)",
    competitorCustomDomain:
      "Available on higher paid Solo.to plans with self-managed DNS setup (not on the Free Beginner tier — check solo.to)",
    competitorBooking:
      "Outbound booking links and quick email/phone/SMS contact buttons rather than a built-in Mon–Fri consultation booking calendar (check solo.to)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Free Beginner tier with generous outbound links, social/contact buttons & basic analytics; solo.to branding and feature limits apply (check solo.to)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered paid subscriptions unlocking expanded media embeds, extended analytics, Meta/TikTok ad pixels, custom domains & branding removal (check solo.to)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup at transparent flat pricing",
        competitor:
          "Gated to higher paid Solo.to plans with self-managed DNS configuration (check solo.to for current tier eligibility)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & payment settings on ProMax",
        competitor:
          "Centers on outbound booking URLs and quick email, phone, or SMS contact buttons rather than native 30-min consultation slots (check solo.to)",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Focused on link layout, contact buttons & media embeds rather than native client star ratings, partner referral lists & open live chat",
      },
      {
        feature: "Media embeds & link tools",
        getAtMe: `${THEME_COUNT} built-in dark themes, collapsible sections, scheduled publish/unpublish windows & ${LINK_TEMPLATE_COUNT} one-click Social, Music, Business & Payment templates on Free`,
        competitor:
          "Inline social, music, and video embeds (YouTube, Spotify, SoundCloud, etc.) alongside link cards and contact buttons across Solo.to tiers (check solo.to)",
      },
      {
        feature: "Analytics & ad pixels",
        getAtMe:
          "Basic view/click totals & printable QR code Free; 30-day trends & 14-day daily breakdown on GetAt.Me Pro (no built-in ad-pixel scripts)",
        competitor:
          "Built-in traffic analytics plus Meta/Facebook and TikTok ad-pixel integrations on higher paid Solo.to plans (check solo.to)",
      },
      {
        feature: "Payments & outbound fees",
        getAtMe:
          "Zero GetAt.Me platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external checkout URLs across all tiers",
        competitor:
          "Supports outbound payment, tip, and storefront links across Solo.to pages (check solo.to for current monetization options)",
      },
    ],
    chooseCompetitorPoints: [
      "You want inline YouTube, Spotify, or SoundCloud media players embedded directly inside your bio page rather than fast outbound music and video link buttons.",
      "You actively run paid Meta or TikTok ad campaigns and rely on built-in ad-pixel retargeting scripts on your bio URL.",
      "You prefer a larger free outbound link allowance on a minimalist link directory and do not need native 30-minute bookings, client star ratings, partner referrals, or live visitor chat.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio today with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click link templates.`,
      `You want flat, predictable Pro pricing (${PRO_PRICE_LABEL}) that includes hands-on concierge custom domain DNS setup instead of troubleshooting DNS records alone.`,
      "You convert social, QR, and referral visitors into booked clients — combining native 30-minute bookings (with owner .ics calendar export), native client star ratings & written testimonials, an on-page partner referral network, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and pick a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and choose from ${THEME_COUNT} built-in dark themes (such as Mocha, Tokyo, or Rosepine).`,
      },
      {
        title: `Recreate your top social, media & payment links with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Use GetAt.Me's one-click Social, Music, Business, and Payment templates plus collapsible sections and scheduled link windows (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your solo.to bio URL and activate Pro on your domain",
        description: `Replace your solo.to link across Instagram, TikTok, YouTube, X, and LinkedIn — and turn on GetAt.Me Pro (${PRO_PRICE_LABEL}) for native 30-minute bookings, client star ratings, partner referrals, open live chat, 30-day analytics, and concierge custom domain DNS setup.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Solo.to's Free and paid plans?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Solo.to also offers a Free Beginner tier alongside paid subscription plans — check solo.to for its current rates and tier limits.`,
      },
      {
        question:
          "Does GetAt.Me support Meta/TikTok ad pixels or inline music/video embeds like Solo.to?",
        answer:
          "No. Solo.to emphasizes inline media embeds (YouTube, Spotify, SoundCloud) and paid-tier Meta/TikTok ad-pixel scripts for retargeting campaigns. GetAt.Me keeps pages lean and relationship-focused — pairing fast one-click Social, Music, Business, and Payment link buttons with native 30-minute bookings, native client star ratings & written testimonials, partner referrals, open live visitor chat, and 30-day click analytics on Pro.",
      },
      {
        question: "How does custom domain setup compare between GetAt.Me Pro and Solo.to?",
        answer: `GetAt.Me includes native custom domain hosting with hands-on concierge DNS setup on Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}), whereas Solo.to reserves custom domain connections for higher paid tiers with self-managed DNS configuration (check solo.to for current plan eligibility).`,
      },
      {
        question: "Does GetAt.Me charge commission on outbound payment, tip, or booking links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound Venmo, Cash App, PayPal, Buy Me a Coffee, or external booking and checkout URLs across Free, Premium, Pro, and ProMax — while ProMax also unlocks custom weekly booking availability, appointment payment settings, rich posts, and Verified & Vetted badge applications.",
      },
    ],
    relatedComparisonSlugs: [
      "allmylinks",
      "direct-me",
      "hopp",
      "bio-link",
      "lnk-bio",
      "carrd",
      "hoo-be",
      "bio-site",
      "linktree",
    ],
    relatedUseCaseSlugs: [
      "creators",
      "freelancers",
      "musicians-and-artists",
      "fitness-and-wellness-coaches",
    ],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "musician-artist-epk",
      "interior-designer-staging-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "hopp",
    path: "/compare/hopp",
    source: "compare_hopp",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Hopp by Wix (2026): Comparison",
    description:
      "Compare GetAt.Me vs Hopp by Wix on custom domains, URL shortener, promos, pre-rolls, native bookings, reviews, live chat & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Hopp by Wix: Durable Client Hub vs Wix Link-in-Bio",
    lead: `Hopp by Wix (hopp.co / hopp.bio) paired a link-in-bio microsite builder with a branded URL shortener, custom domain options, search and promo banners, and pre-roll link redirects — and Wix has announced plans to wind down Hopp on January 13, 2027 and direct users to Base44. GetAt.Me is an independent, relationship-first link-in-bio built to last: start Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and unlock native 30-minute bookings, client star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Hopp",
    competitorCategory: "Wix Link-in-Bio & URL Shortener",
    shortSummary:
      "Compare Hopp by Wix's link-in-bio, URL shortener, promos & pre-roll tools against GetAt.Me Pro's bookings, reviews, live chat & concierge DNS.",
    verdictHeadline: "Choose GetAt.Me for a durable domain, native bookings, reviews & live chat",
    verdictBody: `Hopp by Wix (hopp.co / hopp.bio) combined a link-in-bio page builder, branded URL shortener, custom domain/microsite features, promotional banners, and pre-roll interstitial redirects under the Wix ecosystem. Because Wix has announced Hopp's closure on January 13, 2027 — guiding users toward Base44 while leaving short links, analytics history, and historical bookings or inbox messages behind for manual backup (check hopp.co and Wix Support for current plan availability and transition terms) — creators and service pros looking for a dedicated, long-term link-in-bio choose GetAt.Me. Start Free forever with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to flat Pro pricing (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics export, on-page client star ratings & written testimonials, partner referrals, open live visitor chat, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Historically offered a Free hopp.bio link-in-bio tier; Wix announced Hopp closes January 13, 2027 with migration directed to Base44 (check hopp.co / Wix Support)",
    competitorPaidSummary:
      "Previously offered tiered plans for branding removal, URL shortener, pre-rolls & custom domains; Wix announced closure January 13, 2027 (check hopp.co / Wix Support)",
    competitorCustomDomain:
      "Offered custom domain/microsite connections on paid tiers with self-managed DNS; custom domains must be reconnected elsewhere before Hopp's January 13, 2027 closure",
    competitorBooking:
      "Focused on link-in-bio microsites, promos, pre-rolls & Wix/outbound booking links; historical Hopp bookings do not auto-transfer to Base44 (check Wix Support)",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Platform outlook & continuity",
        getAtMe:
          "Active, independently operated link-in-bio platform with permanent Free forever and transparent Clerk Billing plans",
        competitor:
          "Wix announced Hopp by Wix (hopp.co / hopp.bio) closes January 13, 2027, directing users to Base44 while free hopp.bio links stop working (check Wix Support)",
      },
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & QR sharing`,
        competitor:
          "Historically offered a Free link-in-bio tier on hopp.bio with Wix/Hopp branding; free hopp.bio URLs cease functioning upon closure (check hopp.co)",
      },
      {
        feature: "Paid tiers",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Previously packaged paid tiers for branding removal, URL shortener, pre-rolls & custom domains; active plans do not transfer to Base44 (check Wix Support)",
      },
      {
        feature: "Custom domain",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL long-term",
        competitor:
          "Supported custom domain/microsite connections with self-managed DNS; requires manually reconnecting DNS to a new host ahead of January 13, 2027",
      },
      {
        feature: "URL shortener, promos & pre-rolls",
        getAtMe:
          "Focused single-hub architecture: fast personal handle or custom domain, collapsible sections, scheduled publish/unpublish link windows & printable QR sharing (no interstitial pre-rolls)",
        competitor:
          "Built around a branded URL shortener, searchable promo/code blocks, instant landing pages, and pre-roll interstitial banners before redirecting visitors (short links do not migrate to Base44)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Supported Wix ecosystem and outbound booking workflows; Wix Support notes historical Hopp bookings and inbox messages require manual backup before closure",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Centered on promo cards, short-link redirects, and lead forms rather than native on-page client star ratings, partner referral lists & open live chat",
      },
      {
        feature: "Analytics & outbound fees",
        getAtMe:
          "Basic view/click totals Free; 30-day trends & 14-day daily breakdown on Pro — with zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, or checkout links",
        competitor:
          "Provided link and promo click tracking inside Hopp (historical analytics do not auto-migrate to Base44; check hopp.co / Wix Support for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You already run active Hopp by Wix promos, pre-roll redirects, or branded short links during its remaining pre-closure window and want to follow Wix's guided in-dashboard migration to Base44 before January 13, 2027.",
      "You specifically want an AI app-builder destination inside Wix's Base44 ecosystem rather than a dedicated link-in-bio hub built for client bookings and reviews.",
      "You primarily need standalone short-link interstitial pre-rolls or promo-code search directories and plan to adopt a dedicated URL-shortener tool once Hopp closes.",
    ],
    chooseGetAtMePoints: [
      `You want a dedicated, independently operated link-in-bio that starts Free forever with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      `You want to move off hopp.bio URLs onto your own domain with hands-on concierge DNS setup included on flat Pro pricing (${PRO_PRICE_LABEL}) so a vendor sunset never breaks your social profiles or printed QR codes.`,
      "You want native 30-minute bookings (with owner .ics calendar export), native client star ratings & written testimonials, a partner referral network, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Back up Hopp links & claim your free getat.me handle",
        description: `Export or copy your active Hopp links, bios, and any bookings or messages before January 13, 2027, then create a permanent Free GetAt.Me account in under 2 minutes with no credit card required and pick from ${THEME_COUNT} dark themes.`,
      },
      {
        title: `Rebuild your links & promos with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Use GetAt.Me's one-click Social, Music, Business, and Payment templates plus collapsible sections and scheduled publish/unpublish link windows (${FREE_LINK_LIMIT} base links on Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace hopp.bio URLs and launch on your custom domain",
        description: `Swap every hopp.bio bio link and printed QR code across Instagram, TikTok, YouTube, X, and LinkedIn — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "What is happening to Hopp by Wix and why are users migrating to GetAt.Me?",
        answer:
          "Wix announced that Hopp by Wix (hopp.co / hopp.bio) is scheduled to close on January 13, 2027, with free hopp.bio links stopping once the service closes and Wix guiding users toward Base44 (where short links, analytics history, and past bookings or inbox messages do not automatically transfer). Creators and service pros who want a dedicated, independently operated link-in-bio hub — rather than rebuilding inside an AI app builder — switch to GetAt.Me Free forever or Pro. Always check hopp.co and Wix Support for the latest transition notices.",
      },
      {
        question: "How does GetAt.Me pricing compare to Hopp by Wix?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Hopp subscriptions do not transfer to Base44 — check hopp.co and Wix Support for Wix's current refund and Base44 transition terms.`,
      },
      {
        question:
          "Does GetAt.Me include a standalone URL shortener or pre-roll interstitials like Hopp by Wix?",
        answer:
          "No. Hopp by Wix emphasized branded short links, promo search blocks, and pre-roll interstitial banners that pause visitors before forwarding them elsewhere. GetAt.Me sends visitors straight into one fast mobile-first conversion hub — replacing pre-roll detours with collapsible offer sections, scheduled promo link windows, native 30-minute bookings with owner .ics export, client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question:
          "Can I reconnect my custom domain from Hopp by Wix to GetAt.Me without fighting DNS alone?",
        answer: `Yes. Instead of manually reconfiguring DNS records by yourself before Hopp's closure, GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) include hands-on concierge custom domain DNS setup so your existing domain stays live across social bios, business cards, and QR codes — with zero GetAt.Me commission on outbound payment or booking links.`,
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
      "direct-me",
      "bio-site",
      "carrd",
      "solo-to",
      "linktree",
      "beacons",
      "lnk-bio",
    ],
    relatedUseCaseSlugs: ["creators", "freelancers", "local-businesses", "home-and-design-pros"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "local-service-booking-hub",
      "personal-chef-catering-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "direct-me",
    path: "/compare/direct-me",
    source: "compare_direct_me",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Direct.me (2026): Comparison",
    description:
      "Compare GetAt.Me vs Direct.me on link tiles, tags, deep links, QR codes, media kits, bookings, reviews, live chat & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Direct.me: Client Booking Hub vs Minimalist Link Tiles",
    lead: `Direct.me pairs a minimalist link-in-bio builder with auto-populated link tiles, clickable tag pills, link scheduling, native mobile app deep linking, dynamic QR codes, branded short links, and built-in creator media kits. GetAt.Me focuses on turning social clicks into booked clients: start Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and unlock native 30-minute weekday bookings with owner .ics export, on-page client star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Direct.me",
    competitorCategory: "Minimalist Link-in-Bio, Tags & Media Kit",
    shortSummary:
      "Compare Direct.me's link tiles, tags, scheduling, deep links, short links & media kit against GetAt.Me Pro's bookings, reviews & live chat.",
    verdictHeadline:
      "Choose GetAt.Me for native bookings, client reviews, live chat & concierge DNS",
    verdictBody: `Direct.me gives creators a sleek tile-based bio hub featuring URL metadata auto-population, clickable topic and service tag pills, scheduled tile windows, automatic app-intent deep linking (YouTube, Instagram, TikTok, Spotify), companion QR codes, branded short links, built-in media kits, and optional inquiry or monetization tiles across a Free tier and paid tiers (Starter, Pro, Business, and Specialist — check direct.me for current rates, selling fees, and tier limits). Service pros, educators, freelancers, and creators who want a focused client-conversion stack choose GetAt.Me: start Free forever with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates, then scale into flat Pro pricing (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute time-slot bookings with owner .ics export, on-page client star ratings & written testimonials, partner referrals, open live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free tier with auto-populated link tiles, tags, scheduling, deep links & QR sharing; Direct.me branding and tier limits apply (check direct.me)",
    competitorPaidSummary:
      "Multiple paid tiers (Starter, Pro, Business, Specialist; 7-day trials) unlocking branding removal, custom domains, short links & monetization (check direct.me)",
    competitorCustomDomain:
      "Available on paid plans (starting on Pro) via built-in purchase or self-managed registrar DNS records with automatic SSL (check direct.me)",
    competitorBooking:
      "Supports brand-inquiry or paid-request tiles and embedded external scheduling calendars rather than a bundled native slot picker with owner .ics export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & printable QR sharing`,
        competitor:
          "Free tier with minimalist link tiles, clickable tag pills, scheduling, app deep linking & QR code sharing (check direct.me for current limits)",
      },
      {
        feature: "Paid tiers & pricing model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Multiple paid tiers (Starter, Pro, Business, and Specialist, with 7-day trials) layering branding removal, domains, automation & vertical tools (check direct.me)",
      },
      {
        feature: "Link tiles, tags, deep links & short links",
        getAtMe: `Fast personal handle or custom domain, ${LINK_TEMPLATE_COUNT} one-click templates, collapsible offer sections, scheduled publish/unpublish windows & printable QR sharing`,
        competitor:
          "Auto-populated URL metadata tiles, clickable skill/service tag pills, mobile app-intent deep linking (YouTube, Instagram, TikTok, Spotify) & branded short links",
      },
      {
        feature: "Media kit & creator showcase",
        getAtMe:
          "Links out to your media kit or deck with zero commission while featuring on-page client star ratings, written testimonials & 30-day click trends on Pro",
        competitor:
          "Built-in Media Kit page and embeddable Media Kit tile displaying creator stats, past collaborations, and brand-inquiry blocks",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Supported on paid plans (starting on Pro) via direct domain purchase or manual third-party registrar DNS records (check direct.me)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Supports inquiry/paid-request tiles and third-party calendar embeds rather than a bundled native time-slot form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "On-page client star ratings & written testimonials, client/partner referral network & open live visitor chat right on GetAt.Me Pro",
        competitor:
          "Centered on link tiles, tag navigation, media kits, and inquiry blocks rather than native client star ratings, partner referral networks & open live chat",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external booking and checkout links across every tier",
        competitor:
          "Offers direct monetization tiles (downloads, tips, paid requests) with platform selling fees on applicable transactions (check direct.me for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You rely heavily on mobile app-intent deep linking (forcing YouTube, Instagram, TikTok, or Spotify links into native apps), clickable tag pills, and branded short links.",
      "You actively pitch brand sponsorships and want Direct.me's built-in Media Kit page and Media Kit tile bundled directly into your bio link.",
      "You prefer Direct.me's auto-populated tile cards and multi-page or vertical-module paid tiers (Business / Specialist) over a single relationship-first client hub.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free link-in-bio with all ${THEME_COUNT} built-in dark themes, collapsible offer sections, scheduled publish/unpublish link windows, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside native 30-minute bookings with owner .ics calendar export.`,
      "You convert clients through trust — pairing native on-page client star ratings & written testimonials, a partner referral network, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound payment or booking links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and select a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, upload your avatar and cover banner, and choose from ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: `Organize your links & offers with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Group your Direct.me links and tag categories into clean collapsible sections using GetAt.Me's one-click Social, Music, Business, and Payment templates plus scheduled link windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your direct.me bio link and activate Pro conversion tools",
        description: `Replace your direct.me URL across Instagram, TikTok, YouTube, X, and LinkedIn — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Direct.me's Free and paid tiers?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} link templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Direct.me offers a Free tier alongside multiple paid plans (Starter, Pro, Business, and Specialist) — check direct.me for its current rates and feature caps.`,
      },
      {
        question:
          "Does GetAt.Me include app-intent deep linking, branded short links, or a built-in Media Kit like Direct.me?",
        answer:
          "No. Direct.me specializes in auto-populated link tiles, clickable tag pills, mobile app-intent deep linking, branded short links, and a built-in creator Media Kit tile. GetAt.Me focuses on fast client conversion — pairing collapsible sections, scheduled link windows, and printable QR sharing with native 30-minute bookings (with owner .ics export), on-page client star ratings & written testimonials, partner referrals, open live visitor chat, and 30-day analytics on Pro.",
      },
      {
        question:
          "How do custom domains and booking tools compare between GetAt.Me Pro and Direct.me?",
        answer: `GetAt.Me Pro (${PRO_PRICE_LABEL}) bundles native custom domain hosting with hands-on concierge DNS setup AND a built-in 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications. Direct.me unlocks custom domains via purchase or self-managed registrar DNS on paid plans and emphasizes inquiry tiles or embedded external calendars (check direct.me for current plan eligibility).`,
      },
      {
        question: "Does GetAt.Me take a percentage fee on outbound tip, tuition, or booking links?",
        answer:
          "No. GetAt.Me charges zero platform commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external booking and checkout URLs across Free, Premium, Pro, and ProMax — so you keep 100% of every client payment beyond your external processor's standard fees.",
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
      "allmylinks",
      "bio-link",
      "solo-to",
      "hopp",
      "lnk-bio",
      "linktree",
      "beacons",
    ],
    relatedUseCaseSlugs: [
      "creators",
      "freelancers",
      "musicians-and-artists",
      "educators-and-tutors",
    ],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "musician-artist-epk",
      "tutor-music-teacher-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "allmylinks",
    path: "/compare/allmylinks",
    source: "compare_allmylinks",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs AllMyLinks (2026): Comparison",
    description:
      "Compare GetAt.Me vs AllMyLinks on profile links, themes, QR codes, custom domains, native bookings, reviews, live chat & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs AllMyLinks: Client Booking Hub vs Free Link Directory",
    lead: `AllMyLinks (allmylinks.com) is a predominantly free, ad-free link-in-bio hub built around outbound profile links, social icons, section dividers, visual/dark styling, customizable QR codes, basic view and click stats, verified creator badges, and self-managed registrar CNAME custom domains. GetAt.Me focuses on turning bio clicks into booked clients: start Free forever with ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates, and unlock hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics export, native client star ratings & written testimonials, partner referrals, open live visitor chat, and 30-day analytics on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "AllMyLinks",
    competitorCategory: "Free Link-in-Bio & Social Icon Directory",
    shortSummary:
      "Compare AllMyLinks' free link directory, social icons, QR codes & CNAME domains against GetAt.Me Pro's bookings, reviews & live chat.",
    verdictHeadline:
      "Choose GetAt.Me for concierge DNS, native bookings, client reviews & live chat",
    verdictBody: `AllMyLinks (allmylinks.com) is well suited for creators who mainly want a free, ad-free outbound link list with social icons, section dividers, visual/dark profile themes, customizable QR codes, basic click stats, verified creator badges via linked verified social accounts, optional 18+ link separation, and DIY custom domains via manual registrar CNAME records (check allmylinks.com for current plan terms & features). Consultants, local service businesses, pet-care pros, freelancers, and creators who want their bio link to convert visitors into booked clients choose GetAt.Me: start Free forever with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled publish/unpublish link windows, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates, then scale into flat Pro pricing (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings with owner .ics export, native client star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Predominantly free, ad-free creator profile with outbound links, social icons, visual styling, QR codes, basic stats & 18+ link separation (check allmylinks.com)",
    competitorPaidSummary:
      "Focuses on its free core link directory without a published multi-tier client booking suite (check allmylinks.com for current plan terms & features)",
    competitorCustomDomain:
      "Self-managed custom domain or subdomain via manual registrar CNAME records (or Cloudflare root CNAME flattening; check allmylinks.com)",
    competitorBooking:
      "Outbound links to third-party booking tools rather than a native on-page time-slot picker with owner .ics calendar export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & printable QR sharing`,
        competitor:
          "Predominantly free, ad-free profile with outbound links, social icons, section dividers, customizable QR codes & visual/dark styling (check allmylinks.com)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Centered on a free link-aggregation hub rather than a tiered client-conversion suite (check allmylinks.com for current plan terms & features)",
      },
      {
        feature: "Profile links, themes & QR sharing",
        getAtMe: `All ${THEME_COUNT} built-in dark themes, ${LINK_TEMPLATE_COUNT} one-click Social/Music/Business/Payment templates, collapsible sections, scheduled link windows & printable QR sharing`,
        competitor:
          "Outbound profile link cards, social icons, section dividers, dark/visual profile themes, customizable QR codes & optional 18+ link separation",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Self-managed custom domain or subdomain via manual registrar CNAME records or Cloudflare root CNAME flattening (check allmylinks.com)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Included on GetAt.Me Pro (default Mon–Fri 9–5 30-min slots + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "No bundled native appointment slot form — relies on outbound links to external scheduling tools",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client star ratings & written testimonials, client/partner referral network & open live visitor chat directly on GetAt.Me Pro",
        competitor:
          "Outbound link directory without native on-page client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & profile badges",
        getAtMe:
          "Basic totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Basic profile view and link click stats plus verified creator badges tied to linked verified social accounts (check allmylinks.com)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external booking and checkout links across every tier",
        competitor:
          "Routes visitors directly to external creator, tip, or store URLs (check allmylinks.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You only need a free, ad-free list of outbound profile links and social icons with section dividers, basic click stats, and optional 18+ link separation.",
      "You are comfortable managing your own registrar CNAME records (or Cloudflare root CNAME flattening) and prefer sending visitors to separate third-party booking tools.",
      "You already link verified social accounts for AllMyLinks' creator badge and do not need on-page booking forms, client star ratings, partner referrals, or live visitor chat.",
    ],
    chooseGetAtMePoints: [
      `You want a fast, client-ready dark hub starting Free forever with all ${THEME_COUNT} built-in dark themes, collapsible offer sections, scheduled publish/unpublish link windows, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside native 30-minute weekday bookings with owner .ics calendar export.`,
      "You win clients through trust and fast answers — pairing native client star ratings & written testimonials, a partner referral network, open live visitor chat, 30-day daily analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and choose a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, upload your avatar and cover banner, and choose from ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: `Organize your links & offers with ${LINK_TEMPLATE_COUNT} templates`,
        description: `Group your AllMyLinks URLs and social icons into clean collapsible sections using GetAt.Me's one-click Social, Music, Business, and Payment templates plus scheduled link windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your allmylinks.com bio URL and activate Pro tools",
        description: `Replace your allmylinks.com bio URL and printed QR codes across Instagram, TikTok, YouTube, X, and LinkedIn — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to AllMyLinks?",
        answer: `AllMyLinks (allmylinks.com) centers on a predominantly free, ad-free outbound link directory (check allmylinks.com for current plan terms & features). GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (bundling concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}.`,
      },
      {
        question: "How do custom domains compare between AllMyLinks and GetAt.Me Pro?",
        answer: `AllMyLinks supports custom domains or subdomains through self-managed registrar CNAME records (or Cloudflare root CNAME flattening; check allmylinks.com for current domain instructions). GetAt.Me Pro (${PRO_PRICE_LABEL}) and ProMax (${PROMAX_PRICE_LABEL}) include hands-on concierge custom domain DNS setup so you never have to debug registrar records alone while keeping every bio link and QR code on your brand domain.`,
      },
      {
        question:
          "What client conversion tools does GetAt.Me Pro include that AllMyLinks does not?",
        answer: `Whereas AllMyLinks focuses on outbound links, social icons, visual themes, QR codes, and basic click counts, GetAt.Me Pro (${PRO_PRICE_LABEL}) adds a native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics calendar export), native client star ratings & written testimonials, a client/partner referral network, open live visitor chat, and 30-day daily analytics — while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly booking schedules, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question: "Does GetAt.Me charge commissions on outbound payment or booking links?",
        answer:
          "No. Outbound links to PayPal, Venmo, Cash App, Buy Me a Coffee, external scheduling apps, and third-party checkout pages carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: ["bio-link", "direct-me", "solo-to", "lnk-bio", "linktree", "beacons"],
    relatedUseCaseSlugs: ["creators", "freelancers", "local-businesses", "pet-and-animal-pros"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "local-service-booking-hub",
      "pet-groomer-trainer-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "liinks",
    path: "/compare/liinks",
    source: "compare_liinks",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Liinks (2026): Comparison",
    description:
      "Compare GetAt.Me vs Liinks (liinks.co) on layouts, folders, custom domains, branding, API access, native bookings, reviews & flat Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Liinks: Client Booking Hub vs Visual Mini-Website Builder",
    lead: `Liinks (liinks.co) is a visual mini-website link-in-bio builder offering grid, carousel, and highlight layouts, folders and multi-tab navigation, embedded media and form blocks, link scheduling, direct redirects, a public REST API, and higher paid tiers for custom domains and branding removal. GetAt.Me starts Free forever with all ${THEME_COUNT} built-in dark themes and ${LINK_TEMPLATE_COUNT} templates, then bundles hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client star ratings & written testimonials, partner referrals, direct human live visitor chat, and 30-day analytics on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Liinks",
    competitorCategory: "Visual Mini-Website & Link-in-Bio Builder",
    shortSummary:
      "Compare Liinks' grid/carousel layouts, folders, redirects & paid domain tiers against GetAt.Me Pro's bookings, reviews & live chat.",
    verdictHeadline: "Choose GetAt.Me for Free forever, concierge DNS, bookings, reviews & chat",
    verdictBody: `Liinks (liinks.co) excels when you want a visual mini-website link-in-bio with grid, carousel, and highlight cards, folders and multi-tab navigation, embedded media or FAQ blocks, link scheduling, direct or tab-level redirects, and a public REST API across its paid tiers (check liinks.co for current plan terms & pricing). Creators, consultants, freelancers, and local or mobile service pros who want a permanent Free starting tier plus client-conversion tools choose GetAt.Me: launch Free forever with ${THEME_COUNT} dark themes, collapsible sections, scheduled publish/unpublish link windows, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates, then scale into Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, direct human live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free to build and preview drafts with a limited free trial upon publishing; no permanent free published plan (check liinks.co for current plan terms & pricing)",
    competitorPaidSummary:
      "Paid subscription tiers for solo profiles and multi-profile teams with branding removal & custom domains on higher tiers (check liinks.co for current plan terms & pricing)",
    competitorCustomDomain:
      "Available on higher paid tier via self-managed registrar DNS configuration (check liinks.co for current plan terms & pricing)",
    competitorBooking:
      "Supports embedding third-party scheduling calendars or outbound booking links rather than a built-in native booking form with owner .ics export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, collapsible sections, ${THEME_COUNT} dark themes, scheduled links & printable QR sharing`,
        competitor:
          "Free to build and customize drafts plus a limited free trial to publish, rather than a permanent free live tier (check liinks.co for current plan terms & pricing)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Paid solo and multi-profile tiers unlocking branding removal, custom domains, and team profile packs on higher plans (check liinks.co for current plan terms & pricing)",
      },
      {
        feature: "Layouts, folders & content blocks",
        getAtMe: `Turnkey ${THEME_COUNT} built-in dark themes, ${LINK_TEMPLATE_COUNT} one-click Social/Music/Business/Payment templates, collapsible offer sections & printable QR sharing`,
        competitor:
          "Visual mini-website builder featuring grid, carousel, and highlight layouts, folders and multi-tab navigation, and embedded media, form, or FAQ blocks",
      },
      {
        feature: "Custom domain & branding",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Custom domains and Liinks branding removal live on higher paid tiers with self-managed registrar DNS setup (check liinks.co for current plan terms & pricing)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Relies on embedding external scheduling calendars or outbound booking URLs rather than a built-in native booking form with owner .ics export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & direct human live visitor chat on GetAt.Me Pro",
        competitor:
          "Static/authored testimonial blocks and an AI assistant widget on paid tiers rather than native client-submitted ratings, referral networks, and direct human live chat",
      },
      {
        feature: "Scheduling, redirects, analytics & API",
        getAtMe:
          "Scheduled link publish/unpublish windows on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Built-in analytics, link scheduling, direct/skip-to-link and tab-level redirects, Instagram auto-sync, and a public REST API for programmatic updates",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, or external booking and checkout links across every tier",
        competitor:
          "Outbound links and embedded forms/stores route to your connected tools without a bundled native booking checkout (check liinks.co for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You want a visual mini-website layout with grid, carousel, and highlight cards, multi-tab navigation, and folders for extensive portfolios or media embeds.",
      "You specifically need direct/skip-to-link redirects, Instagram post auto-sync, or a public REST API to update bio blocks programmatically.",
      "You manage multiple brand profiles in one multi-profile pack and prefer embedding external scheduling calendars over a built-in native booking workflow.",
    ],
    chooseGetAtMePoints: [
      `You want a permanent Free published bio page with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled publish/unpublish link windows, printable QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You close clients through social proof and direct conversation — pairing native client-submitted star ratings & written testimonials, a client/partner referral network, direct human live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and pick a dark theme",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, upload your avatar and cover banner, and pick from ${THEME_COUNT} built-in dark themes.`,
      },
      {
        title: `Map your Liinks folders into ${LINK_TEMPLATE_COUNT} templates & sections`,
        description: `Organize your Liinks tabs, embeds, and key destinations into clean collapsible sections using GetAt.Me's one-click Social, Music, Business, and Payment templates plus scheduled link windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap your liinks.co bio URL and activate Pro conversion tools",
        description: `Update your bio link and printed QR codes from liinks.co to GetAt.Me — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, direct live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Liinks (liinks.co)?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, QR sharing, and ${LINK_TEMPLATE_COUNT} one-click templates) and prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, direct live chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Liinks lets you build drafts free with a limited trial before requiring a paid subscription for live publishing, with custom domains and branding removal on higher tiers (check liinks.co for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me include Liinks' grid/carousel layouts, folders, direct redirects, or public REST API?",
        answer:
          "No. Liinks specializes in visual mini-website grid, carousel, and highlight cards, multi-tab folders, direct/skip-to-link redirects, and a public REST API. GetAt.Me focuses on fast mobile client conversion — pairing curated dark themes, collapsible offer sections, scheduled link publish/unpublish windows, and printable QR sharing with native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and direct human live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Liinks and GetAt.Me Pro?",
        answer: `Liinks unlocks custom domains and branding removal on its higher paid tier with self-managed registrar DNS configuration and embeds external scheduling calendars for bookings (check liinks.co for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can service pros moving from Liinks keep external schedulers and payment apps with zero fees?",
        answer:
          "Yes. Outbound links to external multi-hour scheduling software, PayPal, Venmo, Cash App, Buy Me a Coffee, or client invoice portals carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "flowcode",
      "carrd",
      "bio-site",
      "campsite",
      "taplink",
      "linktree",
      "beacons",
    ],
    relatedUseCaseSlugs: ["creators", "freelancers", "local-businesses", "auto-and-mobile-pros"],
    relatedTemplateSlugs: [
      "creator-media-kit-bio",
      "freelancer-portfolio-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "flowcode",
    path: "/compare/flowcode",
    source: "compare_flowcode",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Flowcode (2026): Comparison",
    description:
      "Compare GetAt.Me vs Flowcode & Flowpage on dynamic QR codes, custom domains, scan analytics, native 30-min bookings, client reviews & Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Flowcode: Client Booking Hub vs QR Code & Flowpage Platform",
    lead: `Flowcode (flowcode.com) pairs dynamic QR codes with Flowpage (flow.page) mobile landing pages for offline-to-online scan flows, print collateral, vCard downloads, contact-collection forms, and enterprise scan analytics. GetAt.Me starts Free forever with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundles hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, and 30-day analytics on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Flowcode",
    competitorCategory: "Dynamic QR Code & Flowpage Landing Builder",
    shortSummary:
      "Compare Flowcode's dynamic QR codes, Flowpages & scan analytics against GetAt.Me Pro's native bookings, reviews, live chat & concierge DNS.",
    verdictHeadline: "Choose GetAt.Me for bookings, reviews, live chat & concierge DNS on Pro",
    verdictBody: `Flowcode (flowcode.com) and Flowpage (flow.page) excel when marketing teams need multi-code dynamic QR campaigns, custom-designed QR artwork, bulk QR generation, vCard downloads, contact-collection forms, CRM integrations, and scan-level attribution across print, TV, or out-of-home collateral (check flowcode.com for current plan terms & pricing). Independent service pros, local trades, consultants, and creators who want one fast mobile hub with built-in downloadable profile QR code sharing Free forever plus client-conversion tools choose GetAt.Me: start Free forever with ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then scale into Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free starter tier with limited dynamic Flowcodes, Flowpages, and scan-analytics caps (check flowcode.com for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered self-serve, team, and enterprise plans scaling code/page counts, scan analytics, CRM integrations & white-labeled domains (check flowcode.com for current plan terms & pricing)",
    competitorCustomDomain:
      "Custom redirect & Flowpage subdomains via self-managed CNAME records on eligible paid tiers (check flowcode.com for current plan terms & pricing)",
    competitorBooking:
      "Offers Flowpage contact-collection forms and outbound or embedded third-party calendars rather than a built-in native booking form with owner .ics export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free starter tier with capped Flowcode QR counts, Flowpages, and scan-analytics allowances (check flowcode.com for current plan terms & pricing)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered individual, team, and enterprise subscriptions expanding dynamic QR pools, scan-data ceilings, collaboration seats, and CRM/API workflows (check flowcode.com for current plan terms & pricing)",
      },
      {
        feature: "QR workflow & page layouts",
        getAtMe: `Built-in downloadable profile QR code for trucks, yard signs, and counters paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Multi-code dynamic QR campaigns, custom-branded QR artwork, bulk QR management, and Flowpage blocks with social icons, embedded media, vCard downloads & lead forms",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never debug registrar records alone",
        competitor:
          "Custom redirect & Flowpage subdomains via self-managed CNAME records on eligible paid and enterprise tiers (check flowcode.com for current plan terms & pricing)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Relies on contact-collection lead forms and outbound or embedded third-party scheduling widgets rather than a native booking form with owner .ics export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Focuses on scan-to-link routing, contact capture, and direct SMS/phone/email action buttons rather than native client ratings, referral networks, or live chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Dynamic QR scan-time, device, and geo/campaign attribution with CRM data sync and higher scan limits on paid and enterprise plans",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, invoicing, or external booking links across every tier",
        competitor:
          "Outbound Flowpage links and embedded tools route to your external apps without bundled native booking management (check flowcode.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You run multi-code print, packaging, TV, or out-of-home campaigns that require bulk dynamic QR generation, custom QR artwork, and per-code destination swapping.",
      "You need campaign-level QR scan attribution, downloadable vCard contact cards, contact-collection forms, and CRM data sync across a multi-seat marketing team.",
      "You already rely on external scheduling software and want Flowcode's enterprise QR governance rather than native bookings, client ratings, and live chat on one bio hub.",
    ],
    chooseGetAtMePoints: [
      `You want a fast solo or local-business hub starting Free forever with built-in downloadable profile QR code sharing, all ${THEME_COUNT} dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You turn yard-sign, truck-decal, and social visits into booked clients using native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day trends, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, choose from ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Rebuild your Flowpage links with ${LINK_TEMPLATE_COUNT} templates & sections`,
        description: `Organize your Flowpage social links, service menus, external quote forms, and tap-to-call buttons into collapsible sections with scheduled link windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Point bio links & print QR collateral to GetAt.Me and enable Pro",
        description: `Update your social bio URLs and new print cards from flow.page to GetAt.Me — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Flowcode and Flowpage?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Flowcode offers a capped free starter tier and tiered individual, team, and enterprise subscriptions for higher dynamic QR/Flowpage limits and scan analytics (check flowcode.com for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Flowcode's multi-code dynamic QR campaigns, vCards, or CRM sync?",
        answer:
          "No. Flowcode (flowcode.com) specializes in managing many dynamic QR codes with custom artwork, bulk print/OOH/TV scan attribution, vCard downloads, contact-collection forms, and CRM integrations. GetAt.Me gives every user one built-in downloadable profile QR code Free forever — focused on converting social and print scans into booked calls via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Flowcode and GetAt.Me Pro?",
        answer: `Flowcode supports custom redirect and Flowpage subdomains via self-managed registrar CNAME records on eligible paid tiers and relies on contact forms or embedded external schedulers for appointments (check flowcode.com for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can local trades and service pros switching from Flowpage keep external estimating and payment links free of fees?",
        answer:
          "Yes. Outbound links to external job-intake portals, photo-estimate forms, field-service schedulers, invoicing tools, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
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
      "bio-site",
      "taplink",
      "carrd",
      "liinks",
      "linktree",
      "beacons",
    ],
    relatedUseCaseSlugs: [
      "local-businesses",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "auto-and-mobile-pros",
      "creators",
    ],
    relatedTemplateSlugs: [
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "bitly",
    path: "/compare/bitly",
    source: "compare_bitly",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Bitly (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Bitly & Bitly Pages on link shortening, dynamic QR codes, custom domains, native 30-min bookings, reviews & Pro pricing.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Bitly: Client Booking Hub vs URL Shortener & Bitly Pages",
    lead: `Bitly (bitly.com) pairs URL shortening and branded short links with dynamic QR codes and Bitly Pages link-in-bio landing pages across marketing campaigns. GetAt.Me is an all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Bitly",
    competitorCategory: "URL Shortener, QR Codes & Bitly Pages",
    shortSummary:
      "Compare Bitly's URL shortener, dynamic QR codes & Bitly Pages against GetAt.Me Pro's native bookings, reviews, live chat & concierge DNS.",
    verdictHeadline: "Choose GetAt.Me for a client booking & review hub instead of link shortening",
    verdictBody: `Bitly (bitly.com) shines when marketing teams need high-volume URL shortening, branded short redirect domains, custom-styled dynamic QR codes, Bitly Pages link-in-bio cards with embedded media blocks, and centralized link/scan analytics across campaigns (check bitly.com for current plan terms & pricing). Solo pros, local service businesses, consultants, and creators who want one fast mobile hub that actually books clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free tier with monthly caps on short links, QR codes, and Bitly Pages (check bitly.com for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered individual, growth, and enterprise subscriptions expanding link/QR allowances, branded domains, redirects, and analytics history (check bitly.com for current plan terms & pricing)",
    competitorCustomDomain:
      "Branded short domains and custom Bitly Pages domains via self-managed DNS records on eligible paid tiers (check bitly.com for current plan terms & pricing)",
    competitorBooking:
      "Links out to external scheduling tools rather than bundling a native booking form with owner .ics calendar export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free starter tier with monthly limits on short links, QR codes, and Bitly Pages plus Bitly branding (check bitly.com for current plan terms & pricing)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered paid plans scaling monthly short-link and QR creation allowances, custom domains, redirect editing, and team seats (check bitly.com for current plan terms & pricing)",
      },
      {
        feature: "Link management & page focus",
        getAtMe: `Built-in downloadable profile QR code for yard signs, trucks, and counters paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Dedicated URL shortener, bulk link campaigns, custom-styled dynamic QR codes, and Bitly Pages with social icons, link scheduling & embedded media blocks",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Custom branded short domains and Bitly Pages domains via self-managed DNS setup on eligible paid plans (check bitly.com for current plan terms & pricing)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Routes visitors to external scheduling links rather than providing a built-in native booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on shortened redirects, QR scans, and outbound Bitly Pages buttons rather than native client ratings, referral networks, or live chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Click and QR scan reporting by date, geography, device, and referrer across shortened links and Bitly Pages (depth varies by paid tier)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, estimating, or external booking links across every tier",
        competitor:
          "Outbound short links and Bitly Pages buttons route to external tools without bundled native booking or review workflows (check bitly.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You need a dedicated URL shortener for high-volume SMS, email, print, or social campaigns with custom back-halves and bulk link redirects.",
      "You manage multiple custom-styled dynamic QR codes across packaging or ads and want centralized click/scan geography and referrer analytics.",
      "You already run separate booking, review, and chat apps and primarily want Bitly's link-shortening infrastructure paired with Bitly Pages.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, local service business, or creator who wants an all-in-one personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert yard-sign, truck-decal, door-hanger, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Move your Bitly Pages links into ${LINK_TEMPLATE_COUNT} templates & sections`,
        description: `Group your social profiles, service menus, external quote forms, and tap-to-call buttons into collapsible sections with scheduled publish/unpublish windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap bio links & printed QR cards and activate Pro conversion tools",
        description: `Point your social bios and new print collateral to GetAt.Me — and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Bitly and Bitly Pages?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Bitly offers a monthly-capped free tier and tiered paid subscriptions scaling link/QR allowances, custom domains, and analytics history (check bitly.com for current plan terms & pricing).`,
      },
      {
        question: "Does GetAt.Me replace Bitly's URL shortener or multi-code dynamic QR campaigns?",
        answer:
          "No. Bitly (bitly.com) is purpose-built for shortening many campaign URLs, customizing branded redirect slugs, and managing multiple styled dynamic QR codes with geo/referrer scan analytics. GetAt.Me gives every user one personal hub URL and built-in downloadable profile QR code Free forever — purpose-built for solo pros and local service businesses to convert visitors via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Bitly and GetAt.Me Pro?",
        answer: `Bitly supports branded short domains and custom Bitly Pages domains via self-managed DNS records on eligible paid tiers and sends visitors to external booking links (check bitly.com for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) adds custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can local service businesses moving from Bitly Pages keep external quote and payment links fee-free?",
        answer:
          "Yes. Outbound links to external quote-intake portals, lawn or field-service schedulers, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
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
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "local-businesses",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "trades-and-home-service-pros",
      "creators",
    ],
    relatedTemplateSlugs: [
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "uniqode",
    path: "/compare/uniqode",
    source: "compare_uniqode",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Uniqode (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Uniqode (formerly Beaconstac) on dynamic QR codes, digital business cards, Linkpages, custom domains, bookings & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Uniqode: Client Booking Hub vs QR, Digital Cards & Linkpage",
    lead: `Uniqode (uniqode.com, formerly Beaconstac) pairs dynamic QR codes with digital business cards and Linkpages for enterprise teams, Apple/Google Wallet sharing, two-way lead capture, and CRM sync. GetAt.Me is an all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Uniqode",
    competitorCategory: "Dynamic QR, Digital Business Cards & Linkpage",
    shortSummary:
      "Compare Uniqode's dynamic QR codes, digital cards & Linkpages against GetAt.Me Pro's native bookings, reviews, chat & concierge DNS.",
    verdictHeadline:
      "Choose GetAt.Me for an all-in-one booking & review hub instead of enterprise QR tools",
    verdictBody: `Uniqode (uniqode.com, formerly Beaconstac) excels when sales and marketing organizations need multi-code dynamic QR campaigns, bulk QR generation, Apple/Google Wallet digital business cards with two-way contact sharing, Linkpage campaign cards, CRM integrations, and centralized team governance (check uniqode.com for current plan terms & pricing). Solo pros, residential service businesses, consultants, and creators who want one personal mobile hub built to convert visitors into clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free trial and limited free individual/basic digital business card options; dynamic QR campaigns, Linkpages, and team tools require paid plans (check uniqode.com for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered individual, team, and enterprise subscriptions scaling dynamic QR codes, Linkpages, digital business card seats, scan analytics & CRM integrations (check uniqode.com for current plan terms & pricing)",
    competitorCustomDomain:
      "Custom redirect domains and white-labeled QR/Linkpage domains via self-managed DNS on eligible paid tiers (check uniqode.com for current plan terms & pricing)",
    competitorBooking:
      "Relies on outbound scheduling links or lead-capture contact forms rather than bundling a native booking form with owner .ics calendar export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free trial and limited free individual/basic digital card options; dynamic QR campaigns, Linkpages & tracking require paid subscriptions (check uniqode.com)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered paid individual, team, and enterprise subscriptions expanding dynamic QR allocations, digital card seats, Linkpages, scan analytics & CRM sync (check uniqode.com)",
      },
      {
        feature: "QR workflow, digital cards & Linkpage",
        getAtMe: `Built-in downloadable profile QR code for fridge magnets, door hangers, yard signs, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Multi-code dynamic QR campaigns, bulk QR generation, Apple/Google Wallet digital business cards with two-way contact sharing, and no-code Linkpages",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Custom redirect and Linkpage domains via self-managed DNS setup on eligible paid and enterprise tiers (check uniqode.com for current plan terms & pricing)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Routes visitors to external scheduling links or lead-capture contact forms rather than providing a built-in native booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Built around QR campaigns, digital business card contact exchange, lead forms, and CRM sync rather than native client ratings, referral networks, or live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Campaign-level QR scan analytics (timestamps, device, and location tracking) and team card lead reporting across paid and enterprise subscriptions",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, quote-intake, invoicing, or external booking links across every tier",
        competitor:
          "Outbound Linkpage buttons and digital card links route to external apps without bundled native booking or client-review workflows (check uniqode.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You manage bulk dynamic QR code campaigns across print packaging, events, or physical locations and need editable per-code destinations with GPS/device scan analytics.",
      "You roll out branded Apple Wallet and Google Wallet digital business cards across a sales team with two-way contact exchange, lead forms, and CRM synchronization.",
      "You require multi-seat enterprise compliance and team template governance while already running separate tools for client scheduling, testimonials, and live chat.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, local service business, or consultant who wants an all-in-one personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You turn door-hanger, fridge-magnet, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, pick from ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Rebuild your Linkpage links with ${LINK_TEMPLATE_COUNT} templates & sections`,
        description: `Organize your social links, service checklists, external quote forms, and tap-to-call buttons into collapsible sections with scheduled publish/unpublish windows (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap bio links & printed QR collateral and activate Pro",
        description: `Update your social bio links and new printed cards, magnets, or door hangers to GetAt.Me — and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Uniqode (formerly Beaconstac)?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Uniqode offers a free trial and limited individual/basic digital card options alongside tiered individual, team, and enterprise subscriptions for dynamic QR codes, Linkpages, and team governance (check uniqode.com for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Uniqode's bulk dynamic QR campaigns, Wallet digital cards, or CRM sync?",
        answer:
          "No. Uniqode (uniqode.com, formerly Beaconstac) is purpose-built for managing bulk dynamic QR code campaigns, Apple/Google Wallet digital business cards with two-way contact exchange, lead-capture forms, and enterprise CRM sync. GetAt.Me gives every solo pro and local service business one personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into clients via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Uniqode and GetAt.Me Pro?",
        answer: `Uniqode supports custom redirect and Linkpage domains via self-managed DNS on eligible paid tiers and sends visitors to external scheduling links or lead forms (check uniqode.com for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can local service pros switching from Uniqode Linkpages keep external quote and invoicing links fee-free?",
        answer:
          "Yes. Outbound links to external walkthrough or quote-intake portals, cleaning or field-service schedulers, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "bitly",
      "flowcode",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "local-businesses",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "lawn-care-and-landscaping-pros",
      "trades-and-home-service-pros",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "lawn-care-landscaping-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "hihello",
    path: "/compare/hihello",
    source: "compare_hihello",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs HiHello (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs HiHello on digital business cards, QR sharing, card scanning, custom domains, native 30-min bookings, reviews & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs HiHello: Client Booking Hub vs Digital Business Cards",
    lead: `HiHello (hihello.com) centers on digital business cards, QR/Wallet/NFC contact sharing, email signatures, virtual backgrounds, and AI-assisted paper business card scanning for networking and sales teams. GetAt.Me is an all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "HiHello",
    competitorCategory: "Digital Business Cards & Card Scanner",
    shortSummary:
      "Compare HiHello's digital business cards, QR sharing & card scanner against GetAt.Me Pro's native bookings, reviews, live chat & concierge DNS.",
    verdictHeadline:
      "Choose GetAt.Me for an all-in-one booking & review hub instead of digital cards",
    verdictBody: `HiHello (hihello.com) excels when individuals and sales teams need shareable digital business cards, Apple/Google Wallet and NFC contact sharing, branded email signatures, video-call virtual backgrounds, an AI-assisted paper business card scanner, a smart address book, and CRM integrations (check hihello.com for current plan terms & pricing). Solo pros, local service businesses, consultants, and licensed trades who want one personal mobile hub that converts scans and bio clicks into booked clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free personal tier with basic digital business cards, QR/Wallet contact sharing, email signatures, virtual backgrounds, and limited paper card scans (check hihello.com for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered Professional, Business, and Enterprise subscriptions expanding card design controls, monthly card scans, team branding, shared analytics & CRM sync (check hihello.com for current plan terms & pricing)",
    competitorCustomDomain:
      "Hosted card links (hihello.me / hihello.com) with personalized URL options on eligible paid/business plans rather than self-managed custom DNS domains on standard tiers (check hihello.com for current plan terms & pricing)",
    competitorBooking:
      "Attaches outbound third-party scheduling links rather than bundling a native booking form with owner .ics calendar export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free personal tier with basic digital business cards, QR/Wallet contact sharing, email signatures, and limited paper card scans (check hihello.com for current plan terms & pricing)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered Professional, Business, and Enterprise subscriptions expanding card design options, paper card scans, team directories, and CRM sync (check hihello.com for current plan terms & pricing)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for service vans, fridge magnets, yard signs, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Digital business cards with Apple/Google Wallet, NFC & QR contact exchange, branded email signatures, virtual video backgrounds, smart address book & AI paper card scanner",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Hosted card URLs (hihello.me / hihello.com) with personalized URL slug options on eligible paid/business plans rather than standard custom DNS domain hosting (check hihello.com for current plan terms & pricing)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Attaches outbound third-party scheduling links rather than providing a built-in native booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on two-way contact exchange, lead capture into a smart address book, and CRM sync rather than native client star ratings, referral networks, or live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Card view/share reporting and team networking insights scaling across paid Professional, Business, and Enterprise plans (check hihello.com for current plan terms & pricing)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, dispatch, quote-intake, invoicing, or external booking links across every tier",
        competitor:
          "Outbound card links route visitors to external sites and payment apps without bundled native booking or client-review workflows (check hihello.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You attend frequent trade shows or networking events and rely on an AI paper business card scanner, smart address book, and instant Wallet or NFC contact-file exchange.",
      "You want matching company email signatures, Zoom/Teams virtual backgrounds, and centralized corporate card templates synced with Salesforce or HubSpot.",
      "You already run separate tools for bookings, client reviews, and live visitor chat and only need a digital contact card.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, consultant, or local service business wanting one personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert service-van decal, fridge-magnet, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Move your card links into ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Organize your tap-to-call phone, email, Google Maps service area, social profiles, license/insurance pages, and outbound service or quote forms into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap bio links & printed QR collateral and activate Pro",
        description: `Replace your hihello.me bio URL and update new business cards, van decals, magnets, or invoices to GetAt.Me — and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to HiHello?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. HiHello offers a free personal tier alongside tiered Professional, Business, and Enterprise subscriptions for expanded card designs, paper card scans, and team CRM tools (check hihello.com for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace HiHello's paper business card scanner, Wallet cards, or email signatures?",
        answer:
          "No. HiHello (hihello.com) is purpose-built for digital business card exchange via Apple/Google Wallet and NFC, AI paper business card scanning, a smart address book, matching email signatures, video virtual backgrounds, and team CRM sync. GetAt.Me gives every solo pro and local service business one personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into booked clients via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between HiHello and GetAt.Me Pro?",
        answer: `HiHello serves digital business cards on hosted hihello.me / hihello.com links with personalized URL options on eligible paid plans and relies on outbound third-party scheduling links for appointments (check hihello.com for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can solo pros and local service businesses switching from HiHello keep external dispatch and invoicing links fee-free?",
        answer:
          "Yes. Outbound links to external field-service dispatch portals, quote-intake forms, license verification pages, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "handyman-pressure-washing-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "popl",
    path: "/compare/popl",
    source: "compare_popl",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Popl (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Popl on NFC digital cards, QR sharing, badge scanning, custom domains, native 30-min bookings, reviews & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Popl: Client Booking Hub vs NFC Digital Business Cards",
    lead: `Popl (popl.co) centers on NFC digital business cards and physical accessories, QR code contact sharing, universal conference badge and paper card scanning, and event lead capture for individuals and sales teams. GetAt.Me is an all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Popl",
    competitorCategory: "NFC Digital Cards & Event Lead Capture",
    shortSummary:
      "Compare Popl's NFC digital cards, QR sharing & badge scanner against GetAt.Me Pro's native bookings, reviews, live chat & concierge DNS.",
    verdictHeadline:
      "Choose GetAt.Me for an all-in-one booking & review hub instead of NFC event cards",
    verdictBody: `Popl (popl.co) excels when field sales reps and event teams need tap-to-share NFC hardware, dynamic QR contact exchange, an AI-powered universal conference badge and paper business card scanner, offline event lead capture with contact enrichment, branded email signatures, and CRM sync (check popl.co for current plan terms & pricing). Solo pros, mobile and local service businesses, consultants, and creators who want one personal booking hub that turns scans and bio visits into booked clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free personal tier with a digital business card, QR and link sharing, and basic networking tools; NFC accessories, higher badge-scan allowances, and team lead-capture workflows require paid purchases or plans (check popl.co for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered individual Pro/Pro+ subscriptions and team/event plans scaling badge/card scanning, AI lead enrichment, branding controls & CRM sync alongside optional NFC hardware (check popl.co for current plan terms & pricing)",
    competitorCustomDomain:
      "Hosted card links (popl.co/p/ and poplme.co) with branded subdomains on Popl's domain on eligible higher/team tiers rather than full external custom DNS hosting on standard plans (check popl.co for current plan terms & pricing)",
    competitorBooking:
      "Connects external third-party scheduling links (such as Calendly, HubSpot, or Microsoft Bookings) rather than bundling a native booking form with owner .ics export",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free individual digital business card with QR/link sharing; NFC hardware, expanded badge/card scans, and event-team features require paid purchases or subscriptions (check popl.co)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered individual Pro/Pro+ and team/event subscriptions scaling badge scanning, AI enrichment, branding, and CRM sync plus optional NFC cards/tags (check popl.co for current plan terms & pricing)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for service trucks, gate hangers, yard signs, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "NFC tap-to-share accessories and digital cards, QR code contact exchange, universal conference badge & paper card scanner, offline lead capture, email signatures & virtual backgrounds",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Hosted card URLs (popl.co/p/ and poplme.co) with branded Popl subdomains on eligible higher/team tiers rather than full external custom DNS hosting on standard plans (check popl.co)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Links out to external scheduling apps (such as Calendly, HubSpot, or Microsoft Bookings) rather than bundling a native booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Built around in-person contact capture, lead qualifiers, AI enrichment, and CRM sync rather than native client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Profile views, link clicks, lead-capture metrics, and team event ROI reporting scaling across paid individual and team plans (check popl.co for current plan terms & pricing)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, field-service, quote-intake, invoicing, or external booking links across every tier",
        competitor:
          "Outbound card buttons route visitors to external URLs and payment apps without bundled native booking or client-review workflows (check popl.co for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You attend trade shows or expos and want tap-to-share NFC cards/tags paired with an AI universal conference badge and paper business card scanner that works offline.",
      "You manage an outbound sales team that needs instant lead qualifiers, automated contact enrichment, and direct Salesforce or HubSpot CRM synchronization.",
      "You already run separate tools for scheduling, client testimonials, and live visitor chat and primarily want an event lead-capture card.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, mobile/field-service operator, or local service business wanting one personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert service-truck decal, gate-hanger, yard-sign, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Organize your links with ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Group your tap-to-call phone, email, Google Maps service coverage, social links, state license/insurance pages, and outbound quote or field-service forms into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap bio links & printed QR collateral and activate Pro",
        description: `Replace your popl.co/p/ bio link and update new cards, truck decals, gate hangers, or invoices to GetAt.Me — and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Popl?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Popl offers a free personal card tier alongside tiered individual and team/event subscriptions plus optional NFC hardware purchases (check popl.co for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Popl's NFC hardware, conference badge scanner, or CRM lead enrichment?",
        answer:
          "No. Popl (popl.co) is purpose-built for NFC tap-to-share business cards and accessories, universal AI conference badge and paper card scanning, offline event lead capture with enrichment, and sales-team CRM sync. GetAt.Me gives every solo pro and local service business one personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into booked clients via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Popl and GetAt.Me Pro?",
        answer: `Popl serves profiles on hosted popl.co/p/ and poplme.co URLs (with branded Popl subdomains on eligible higher/team tiers) and connects external scheduling links such as Calendly, HubSpot, or Microsoft Bookings (check popl.co for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export), while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can mobile and local service pros moving from Popl keep external field-service and invoicing links fee-free?",
        answer:
          "Yes. Outbound links to external field-service management portals, route schedulers, quote-intake forms, license verification pages, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "blinq",
    path: "/compare/blinq",
    source: "compare_blinq",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Blinq (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Blinq on digital business cards, QR/NFC/Wallet sharing, email signatures, custom domains, 30-min bookings & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Blinq: Client Booking Hub vs Digital Business Cards",
    lead: `Blinq (blinq.me) focuses on digital business cards, QR code, NFC, and Apple/Google Wallet contact sharing, dynamic email signatures, and contact capture for individuals and teams. GetAt.Me is an all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Blinq",
    competitorCategory: "Digital Business Cards & Contact Capture",
    shortSummary:
      "Compare Blinq's digital business cards, Wallet/NFC sharing & email signatures against GetAt.Me Pro's native bookings, reviews & DNS.",
    verdictHeadline: "Choose GetAt.Me for a client booking & review hub instead of contact cards",
    verdictBody: `Blinq (blinq.me) shines when individuals and corporate teams need shareable digital business cards, optional NFC hardware, Apple and Google Wallet passes, smartphone widgets, dynamic or centrally deployed email signatures, virtual video backgrounds, universal paper-card and event-badge scanning, notes/tags, AI contact enrichment, and team CRM sync under Blinq Business (check blinq.me for current plan terms & pricing). Solo pros, local service businesses, consultants, and movers or field operators who want one personal hub built to turn bio clicks and QR scans into booked clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Free personal tier with a digital business card, QR and Apple/Google Wallet sharing, basic email signatures, and two-way contact exchange; NFC accessories, expanded card designs, and team CRM tools require paid purchases or plans (check blinq.me for current plan terms & pricing)",
    competitorPaidSummary:
      "Tiered individual Blinq Premium and Blinq Pro subscriptions plus Blinq Business and Enterprise team plans scaling branding controls, contact capture, email signature management & CRM sync alongside optional NFC hardware (check blinq.me for current plan terms & pricing)",
    competitorCustomDomain:
      "Hosted digital card URLs on blinq.me (higher individual and team plans let you customize branding and manage company templates rather than providing turnkey external custom DNS hosting on standard cards; check blinq.me for current plan terms & pricing)",
    competitorBooking:
      "Supports outbound third-party scheduling links (such as Calendly, Chili Piper, HubSpot, or Microsoft Bookings) and contact-centric meeting workflows on higher tiers rather than bundling a public bio-page booking hub with owner .ics export, client reviews & live chat",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free personal digital business card with QR/Wallet sharing, basic email signatures & contact exchange; NFC hardware and expanded branding/team tools require paid plans (check blinq.me)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Tiered individual (Blinq Premium / Blinq Pro) and team (Blinq Business / Enterprise) subscriptions scaling card customization, contact capture, signatures, and CRM sync plus optional NFC hardware (check blinq.me for current plan terms & pricing)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for box trucks, yard signs, door hangers, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Digital business cards with QR, NFC & Apple/Google Wallet sharing, smartphone widgets, dynamic/company email signatures, virtual backgrounds, paper-card/badge scanner & contact tagging",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Hosted blinq.me card links with branding-removal and centralized template controls on higher paid tiers rather than turnkey external custom DNS hosting on standard cards (check blinq.me)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Connects outbound scheduling links (such as Calendly, Chili Piper, HubSpot, or Microsoft Bookings) and contact-centric meeting flows on higher tiers rather than a public bio-page booking hub with owner .ics export (check blinq.me)",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Built around two-way contact exchange, paper-card/badge capture, notes/tags, AI contact enrichment, and CRM sync rather than native client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Card sharing, contact-capture, and corporate team activity reporting scaling across paid individual and Blinq Business plans (check blinq.me for current plan terms & pricing)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, moving/dispatch, quote-intake, invoicing, or external booking links across every tier",
        competitor:
          "Outbound card links route visitors to external tools and payment apps without bundled public bio-page client reviews or open live visitor chat (check blinq.me for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You want instant Apple Wallet, Google Wallet, smartphone-widget, or physical NFC card contact transfers plus universal paper business card and event badge scanning.",
      "You manage a sales or corporate team under Blinq Business that needs centrally controlled company email signatures, virtual video backgrounds, and direct HubSpot or Salesforce CRM sync.",
      "You already run separate tools for public client testimonials, referral networks, and live visitor chat and primarily want a contact-exchange card.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, consultant, or local service business wanting an all-in-one personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert box-truck decal, yard-sign, door-hanger, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Organize your links with ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Group your tap-to-call phone, email, Google Maps service area, social links, DOT/license or COI verification pages, and outbound quote or dispatch portals into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap blinq.me bio links & printed QR collateral and activate Pro",
        description: `Replace your blinq.me bio link and update new business cards, box-truck decals, yard signs, door hangers, or invoices to GetAt.Me — and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Blinq?",
        answer: `GetAt.Me starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates) and transparently prices ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Blinq offers a free personal tier alongside tiered individual (Blinq Premium / Blinq Pro) and team (Blinq Business / Enterprise) subscriptions plus optional NFC hardware (check blinq.me for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Blinq's NFC cards, Apple/Google Wallet passes, or company email signatures?",
        answer:
          "No. Blinq (blinq.me) is purpose-built for digital business card contact transfers via QR, physical NFC accessories, Apple and Google Wallet passes, smartphone widgets, centrally managed company email signatures, virtual backgrounds, paper-card/badge scanning, and team CRM sync. GetAt.Me gives every solo pro and local service business one personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into booked clients via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Blinq and GetAt.Me Pro?",
        answer: `Blinq hosts digital cards on blinq.me URLs (with branding controls on paid tiers) and supports outbound scheduling links or contact-centric meeting flows on higher tiers (check blinq.me for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export) paired with client star ratings, partner referrals, and live visitor chat, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can solo pros, movers, and local service businesses switching from Blinq keep external quote and invoicing links fee-free?",
        answer:
          "Yes. Outbound links to external dispatch and routing portals, volume-estimate forms, USDOT or state license verification pages, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "dot-card",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "mobile-and-field-service-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "consultants",
    ],
    relatedTemplateSlugs: [
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "pool-pest-exterior-service-bio",
      "handyman-pressure-washing-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "dot-card",
    path: "/compare/dot-card",
    source: "compare_dot_card",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Dot Card (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Dot Card on NFC physical cards, dot.Profile sharing, QR codes, custom domains, 30-min bookings, reviews & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Dot Card: Client Booking Hub vs NFC Business Cards",
    lead: `Dot Card (dotcards.net) pairs one-time physical NFC business cards and smart accessories with a browser-opened dot.Profile, QR code fallback, contact exchange, and optional dot.Profile+ or dot.Teams upgrades. GetAt.Me is a hardware-free all-in-one personal hub built for solo pros and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Dot Card",
    competitorCategory: "NFC Physical Cards & Digital Profiles",
    shortSummary:
      "Compare Dot Card's NFC business cards, dot.Profile & QR sharing against GetAt.Me Pro's native bookings, reviews, live chat & DNS.",
    verdictHeadline: "Choose GetAt.Me for a client booking & review hub instead of NFC tap cards",
    verdictBody: `Dot Card (dotcards.net) shines when professionals and teams want a one-time physical NFC business card, band, tag, or phone sticker paired with free lifetime access to a basic browser-opened dot.Profile on dot.cards (no app required for recipients, QR code fallback for non-NFC phones, optional dot.Direct single-link redirect, and no mandatory monthly subscription just to share core contact info), with optional paid software upgrades under dot.Profile+ for individuals and dot.Teams for organizations (check dotcards.net for current plan terms & pricing). Solo pros, mobile notaries, consultants, and local service businesses who want one hardware-free booking hub that turns bio clicks and printed QR scans into booked clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "A one-time physical NFC card or device purchase includes free lifetime access to a basic dot.Profile on dot.cards with tap-to-share NFC, QR code fallback, and contact sharing (no mandatory monthly fee for core contact sharing); expanded analytics, customization, and team tools require paid upgrades (check dotcards.net for current plan terms & pricing)",
    competitorPaidSummary:
      "One-time NFC card and accessory hardware purchases paired with optional paid dot.Profile+ individual subscriptions and dot.Teams organization plans scaling lead capture, customization & analytics (check dotcards.net for current plan terms & pricing)",
    competitorCustomDomain:
      "Hosted digital profile links on dot.cards (with dot.Direct single-link forwarding and branding controls on higher software tiers rather than turnkey external custom DNS hosting on standard profiles; check dotcards.net for current plan terms & pricing)",
    competitorBooking:
      "Routes visitors to outbound third-party scheduling URLs (such as Calendly or external booking apps) rather than bundling a native bio-page booking form with owner .ics export, client reviews & live chat",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Hardware-free and Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "One-time physical NFC hardware purchase includes free lifetime access to a basic dot.Profile with NFC tap and QR fallback; expanded software tools require paid upgrades (check dotcards.net)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "One-time NFC card/device purchases plus optional paid dot.Profile+ individual and dot.Teams organization subscriptions scaling analytics, customization & contact management (check dotcards.net for current plan terms & pricing)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for business cards, closing folders, yard signs, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Physical NFC tap-to-share cards, tags, bands & stickers paired with browser-opened dot.Profile contact cards, QR fallback, optional dot.Direct redirect & contact-exchange lead capture",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you never troubleshoot registrar records alone",
        competitor:
          "Hosted dot.cards profile URLs with customization and branding options on paid tiers rather than turnkey external custom DNS hosting on standard profiles (check dotcards.net)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Links out to external third-party scheduling tools (such as Calendly or external booking portals) rather than bundling a native booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Focused on in-person NFC/QR contact exchange, lead capture, and profile sharing rather than native client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Profile view and contact-exchange insights expanding across dot.Profile+ and dot.Teams tiers (check dotcards.net for current plan terms & pricing)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, title/RON/escrow, commission-lookup, invoicing, or external booking links across every tier",
        competitor:
          "Outbound profile buttons route visitors to external links and payment apps without bundled native booking, public client star ratings, or open live visitor chat (check dotcards.net for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You want a physical tap-to-share NFC card, band, or phone sticker with a one-time hardware purchase and free lifetime access to a basic browser-opened dot.Profile (no mandatory monthly fee just to share core contact details).",
      "You network heavily in person and like dot.Direct single-link forwarding, contact exchange, or managing physical NFC cards across a company with dot.Teams.",
      "You already run separate tools for scheduling, client testimonials, partner referrals, and live visitor chat and primarily want an NFC contact card.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, mobile notary, consultant, or local service business wanting a hardware-free personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert business-card, closing-folder, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no hardware purchase or credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Organize your links with ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Group your tap-to-call phone, email, Google Maps service area, LinkedIn, commission or license verification pages, and outbound booking or invoicing portals into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap dot.cards links & printed QR collateral and activate Pro",
        description: `Replace your dot.cards social bio link (or point any NFC tap destination to your GetAt.Me URL), update new business cards, closing folders, or invoices with your GetAt.Me QR code, and enable GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Dot Card?",
        answer: `GetAt.Me requires no physical hardware purchase and starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates), transparently pricing ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Dot Card pairs one-time physical NFC card or accessory purchases with free lifetime access to a basic dot.Profile plus optional paid dot.Profile+ and dot.Teams software upgrades (check dotcards.net for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Dot Card's physical NFC cards, bands, or dot.Teams device fleet?",
        answer:
          "No. Dot Card (dotcards.net) is purpose-built for physical tap-to-share NFC business cards, bands, tags, and stickers paired with a browser-opened dot.Profile, QR fallback, optional dot.Direct redirect, and dot.Teams management. GetAt.Me gives every solo pro and local service business a hardware-free personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into booked clients via native 30-minute bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Dot Card and GetAt.Me Pro?",
        answer: `Dot Card hosts profiles on dot.cards URLs (with dot.Direct forwarding and customization controls on paid tiers) and routes visitors to external third-party scheduling links (check dotcards.net for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export) paired with client star ratings, partner referrals, and live visitor chat, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can solo pros, mobile notaries, and local service businesses switching from Dot Card keep external links fee-free?",
        answer:
          "Yes. Outbound links to external title/escrow or RON portals, state commission or license verification pages, quote-intake forms, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "linq",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
      "home-and-design-pros",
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
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "linq",
    path: "/compare/linq",
    source: "compare_linq",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Linq (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Linq (linqapp.com) after Linq retired digital business cards: Free QR sharing, 30-min bookings, reviews & Pro DNS.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Linq: Client Booking Hub vs Retired NFC Business Cards",
    lead: `Linq (linqapp.com) became widely known for NFC smart business cards, mini cards, badges, digital profile pages, contact exchange, and lead-capture sharing (including Linq One team plans and Linq Blue sales tools), before retiring sales of its digital business card and sales-enablement product lines to pivot toward AI agent messaging and voice infrastructure. GetAt.Me is a durable, hardware-free all-in-one personal hub built for solo pros, bookkeepers, and local service businesses — starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Linq",
    competitorCategory: "NFC Smart Cards & Retired Digital Profiles",
    shortSummary:
      "Compare Linq's retired NFC smart cards & digital profiles against GetAt.Me Free QR sharing & Pro bookings, reviews, chat & DNS.",
    verdictHeadline:
      "Choose GetAt.Me for a durable client booking & review hub instead of retired Linq cards",
    verdictBody: `Linq (linqapp.com) previously paired physical NFC smart business cards, mini cards, and badges with browser-opened digital profile pages, QR code sharing, contact exchange, and lead-capture team plans (Linq One and Linq Blue) — but Linq has retired sales of its digital business card hardware and sales-enablement plans while pivoting linqapp.com into communications infrastructure for AI agents (check linqapp.com for current product and legacy card status). Solo pros, independent bookkeepers, tax pros, consultants, and local service businesses searching for a Linq digital business card alternative or replacing legacy Linq profile links choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Digital business card sales retired — Linq previously offered a basic digital profile tied to NFC cards/QR contact exchange, and now operates as AI agent messaging infrastructure (check linqapp.com for current product & legacy card status)",
    competitorPaidSummary:
      "Legacy Linq NFC cards, mini cards, badges, Linq One team plans & Linq Blue sales tools are retired from new sale as linqapp.com pivoted to AI agent communications APIs (check linqapp.com for current terms)",
    competitorCustomDomain:
      "Historically hosted digital profile links on Linq-managed URLs with branding controls on legacy tiers rather than turnkey concierge custom domain DNS hosting (check linqapp.com for legacy status)",
    competitorBooking:
      "Legacy Linq profiles routed visitors to outbound third-party scheduling links or contact-exchange lead forms rather than bundling a native bio-page booking form with owner .ics export, client reviews & live chat",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Product status & permanent free plan",
        getAtMe: `Active, hardware-free, and Free forever with ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing, collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Linq retired sales of its NFC digital business cards, mini cards, badges, Linq One team plans & Linq Blue tools while pivoting linqapp.com to AI agent communications infrastructure (check linqapp.com for legacy card status)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "Legacy NFC hardware & Linq One / Linq Blue digital card plans are no longer sold to new buyers; linqapp.com now focuses on AI agent messaging and voice APIs (check linqapp.com for current terms)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for business cards, client folders, email signatures, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Historically centered on physical NFC tap cards, QR contact exchange, digital profile links & sales lead capture (now retired from new sale as Linq focuses on AI agent infrastructure)",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so you own your bio URL long-term",
        competitor:
          "Legacy profiles relied on Linq-hosted profile URLs rather than turnkey concierge external DNS hosting; new digital business card plans are retired (check linqapp.com)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Historically linked out to external third-party scheduling URLs or lead-capture forms rather than bundling a native bio-page booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Legacy Linq cards focused on in-person NFC contact exchange and sales CRM lead capture rather than public client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Legacy profile tap/view and lead-capture reporting sat inside retired Linq One / Linq Blue sales-enablement plans (check linqapp.com for legacy account status)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, encrypted client portals, credential verification pages, invoicing, or external booking links across every tier",
        competitor:
          "Legacy digital profile buttons routed visitors to outbound URLs without bundled native booking, public client star ratings, or open live visitor chat (check linqapp.com for legacy terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You are evaluating Linq (linqapp.com) for its current business — messaging and voice infrastructure APIs for AI agents across channels like iMessage, RCS, WhatsApp, SMS, and voice — rather than a personal link-in-bio or digital business card.",
      "You already hold a legacy Linq NFC card or profile and want to verify current legacy hosting or account status directly on linqapp.com before migrating your printed collateral and social links.",
      "You specifically require new physical tap-to-share NFC hardware cards today — since Linq retired digital business card sales, compare active NFC card providers like Dot Card, Blinq, Popl, or HiHello alongside GetAt.Me's booking hub.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, bookkeeper, tax preparer, consultant, or local service business wanting a durable, hardware-free personal hub starting Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) so you own your branded URL — alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert business-card, email-signature, client-folder, invoice, and social visits into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no NFC hardware purchase or credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Rebuild your links with ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Organize your tap-to-call phone, email, Google Maps service area, LinkedIn, credential verification pages, and outbound encrypted client portals or invoicing links into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Replace legacy Linq links & printed QR collateral and activate Pro",
        description: `Swap legacy Linq URLs across your social bios, email signatures, business cards, and client folders with your GetAt.Me URL and QR code — and activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "Does Linq still sell NFC digital business cards, and how does GetAt.Me compare?",
        answer: `Linq (linqapp.com) officially retired sales of its NFC digital business cards, mini cards, badges, Linq One team plans, and Linq Blue sales-enablement tools while pivoting to AI agent messaging and voice infrastructure (check linqapp.com for current product and legacy card status). GetAt.Me is an active, hardware-free personal conversion hub starting Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates), transparently pricing ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL}, and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}.`,
      },
      {
        question:
          "Can former Linq digital business card users move to GetAt.Me without buying NFC hardware?",
        answer:
          "Yes. GetAt.Me requires zero physical NFC hardware purchase and includes a built-in downloadable profile QR code Free forever for business cards, email signatures, client folders, yard signs, and invoices — while focusing on converting visits into booked clients via native 30-minute weekday bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question:
          "How do custom domains and bookings compare between legacy Linq profiles and GetAt.Me Pro?",
        answer: `Legacy Linq profiles ran on Linq-hosted profile URLs and linked out to external scheduling tools or contact-exchange forms, and new Linq digital business card plans are retired (check linqapp.com for legacy account status). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup so you own your branded URL AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export) paired with client star ratings, partner referrals, and live visitor chat, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can solo pros, bookkeepers, and local service businesses switching from Linq keep external portal and invoicing links fee-free?",
        answer:
          "Yes. Outbound links to external encrypted client portals, IRS PTIN or state board credential lookups, quote-intake forms, accounting or invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "mobilo",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ],
    relatedTemplateSlugs: [
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
  {
    slug: "mobilo",
    path: "/compare/mobilo",
    source: "compare_mobilo",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
    title: "GetAt.Me vs Mobilo (2026): Honest Comparison",
    description:
      "Compare GetAt.Me vs Mobilo (mobilocard.com) on NFC smart cards, lead-gen mode, CRM sync, QR sharing, custom domains, bookings & Pro.",
    eyebrow: "Head-to-Head Comparison",
    h1: "GetAt.Me vs Mobilo: Client Booking Hub vs NFC Smart Business Cards",
    lead: `Mobilo (mobilocard.com) pairs physical NFC smart business cards (classic, custom-printed, wood, and metal) and smart accessories with tap-to-share digital business card profiles, QR fallback, four switchable card modes (including Lead Generation Mode), and CRM contact sync. GetAt.Me is a hardware-free all-in-one personal booking and conversion hub built for solo pros, regulated advisors, and local service businesses — starting Free forever with built-in downloadable profile QR code sharing (no per-card hardware orders or reorders needed), ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} templates, then bundling native 30-minute weekday bookings with owner .ics export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and hands-on concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}).`,
    competitorName: "Mobilo",
    competitorCategory: "NFC Smart Cards & Lead Capture",
    shortSummary:
      "Compare Mobilo's NFC smart cards, lead-generation mode & CRM sync against GetAt.Me Free QR sharing & Pro bookings, reviews, chat & DNS.",
    verdictHeadline:
      "Choose GetAt.Me for a hardware-free booking & review hub instead of NFC smart cards",
    verdictBody: `Mobilo (mobilocard.com) is built for sales teams, event networkers, and organizations that want physical tap-to-share NFC smart business cards (classic, custom-printed, eco wood, or metal) with QR code fallback and four real-time card modes — Business Card Mode, Landing Page Mode, Lead Generation Mode (with customizable app-free intake fields and Share First, Ask First, or Consent mutual exchange controls), and Direct Link Mode — paired with direct CRM contact sync (Salesforce, HubSpot, Microsoft Dynamics, and Zapier) and corporate team controls across individual and Teams/Enterprise plans (check mobilocard.com for current plan terms & pricing). Solo pros, independent insurance brokers, financial advisors, bookkeepers, consultants, and local service businesses who want one hardware-free personal hub that turns social clicks and printed QR scans into booked clients choose GetAt.Me: start Free forever with built-in downloadable profile QR code sharing, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled link windows, and ${LINK_TEMPLATE_COUNT} one-click templates, then upgrade to Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute weekday bookings with owner .ics calendar export, native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.`,
    competitorFreeTier:
      "Offers a free digital business card profile setup alongside physical NFC smart card purchases (which typically include a promotional Pro feature trial period); expanded lead-generation, team, and CRM capabilities require paid software subscriptions (check mobilocard.com for current plan terms & pricing)",
    competitorPaidSummary:
      "One-time physical NFC card hardware orders (classic, custom, wood, or metal) paired with tiered individual Pro and per-seat Teams or Enterprise subscriptions scaling lead capture, analytics, admin controls & CRM sync (check mobilocard.com for current plan terms & pricing)",
    competitorCustomDomain:
      "Hosted Mobilo digital card and landing page links on standard tiers, with bespoke branding and custom domain options positioned for corporate Teams/Enterprise deployments rather than turnkey concierge DNS setup for solo pros (check mobilocard.com for current plan terms & pricing)",
    competitorBooking:
      "Routes recipients to outbound third-party calendar scheduling URLs (via Landing Page or Direct Link mode) or captures lead-form contact data for CRM follow-up rather than bundling a native bio-page booking form with owner .ics export, client reviews & live chat",
    pricingDisclaimer: COMPARISON_DISCLAIMER,
    rows: [
      {
        feature: "Permanent free plan & QR sharing",
        getAtMe: `Hardware-free and Free forever, ${FREE_LINKS_LABEL}, built-in downloadable profile QR code sharing (no per-card hardware orders or reorders), collapsible sections, ${THEME_COUNT} dark themes & scheduled links`,
        competitor:
          "Free digital profile setup paired with one-time physical NFC smart card purchases (plus promotional Pro trial windows) and QR code fallback; ongoing Pro/Teams features require paid subscriptions (check mobilocard.com)",
      },
      {
        feature: "Pricing & upgrade model",
        getAtMe: `${PLAN_CATALOG.premium.name} ${PREMIUM_PRICE_LABEL} (unlimited links) · ${PLAN_CATALOG.pro.name} ${PRO_PRICE_LABEL} · ${PLAN_CATALOG.promax.name} ${PROMAX_PRICE_LABEL}`,
        competitor:
          "One-time physical NFC card/accessory orders (classic, custom, wood, or metal) plus tiered individual Pro and Teams/Enterprise subscriptions scaling CRM sync, team management & analytics (check mobilocard.com for current plan terms & pricing)",
      },
      {
        feature: "Core workflow & link organization",
        getAtMe: `Built-in downloadable profile QR code for business cards, email signatures, client folders, yard signs, and invoices paired with ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        competitor:
          "Physical NFC tap-to-share smart cards toggling across four real-time modes: Business Card, Landing Page, Lead Generation (Share First / Ask First / Consent capture forms), and Direct Link redirect",
      },
      {
        feature: "Custom domain setup",
        getAtMe:
          "Custom domain included on GetAt.Me Pro & ProMax with hands-on concierge DNS setup so solo pros never troubleshoot registrar records alone",
        competitor:
          "Mobilo-hosted digital card and landing page URLs on standard plans, with custom domain configurations and white-glove onboarding geared toward enterprise team rollouts (check mobilocard.com)",
      },
      {
        feature: "Native booking form",
        getAtMe:
          "Built-in 30-minute weekday booking form on GetAt.Me Pro (default Mon–Fri 9–5 + owner .ics export); custom weekly hours & appointment payment settings on ProMax",
        competitor:
          "Links out to external calendar booking tools (via Landing Page or Direct Link mode) or captures lead details for follow-up rather than bundling a native bio-page booking form with owner .ics calendar export",
      },
      {
        feature: "Reviews, referrals & live chat",
        getAtMe:
          "Native client-submitted star ratings & written testimonials, client/partner referral network & open live visitor chat on GetAt.Me Pro",
        competitor:
          "Built around in-person NFC/QR contact exchange, customizable Lead Generation capture forms, and CRM sync (Salesforce, HubSpot, Microsoft Dynamics, Zapier) rather than native client star ratings, partner referral networks, or open live visitor chat",
      },
      {
        feature: "Analytics & attribution",
        getAtMe:
          "Basic view & click totals on Free; 30-day trends & 14-day daily views, clicks & bookings on Pro; Verified & Vetted badge applications on ProMax",
        competitor:
          "Tap, scan, and lead-engagement reporting plus centralized team lead tracking expanding across paid Pro, Teams, and Enterprise tiers (check mobilocard.com for current plan terms & pricing)",
      },
      {
        feature: "Outbound links & selling fees",
        getAtMe:
          "Zero GetAt.Me commission on outbound PayPal, Venmo, Cash App, Buy Me a Coffee, carrier or compliance-archived firm portals, credential verification pages, invoicing, or external booking links across every tier",
        competitor:
          "Outbound buttons and Direct Link mode route visitors to external pages or CRMs without bundled native booking, public client star ratings, or open live visitor chat (check mobilocard.com for current terms)",
      },
    ],
    chooseCompetitorPoints: [
      "You want physical tap-to-share NFC smart cards (classic, custom-printed, wood, or metal) that switch on the fly between Business Card, Landing Page, Lead Generation, and Direct Link modes at trade shows and conferences.",
      "Your sales organization needs Lead Generation Mode forms (with Share First / Ask First / Consent controls) syncing directly into Salesforce, HubSpot, Microsoft Dynamics, or Zapier alongside centralized admin controls, HR directory sync, or SSO.",
      "You already run separate tools for scheduling, public client testimonials, partner referrals, and live visitor chat and primarily need NFC hardware plus CRM lead capture.",
    ],
    chooseGetAtMePoints: [
      `You are a solo pro, independent advisor, insurance broker, consultant, or local service business wanting a hardware-free personal hub starting Free forever with built-in downloadable profile QR code sharing (no per-card hardware orders or reorders needed), ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), all ${THEME_COUNT} built-in dark themes, collapsible sections, and ${LINK_TEMPLATE_COUNT} templates.`,
      `You want hands-on concierge custom domain DNS setup bundled into flat Pro pricing (${PRO_PRICE_LABEL}) alongside a built-in native 30-minute weekday booking form with owner .ics calendar export.`,
      "You convert social clicks and business-card, email-signature, client-folder, or invoice QR scans into booked clients with native client-submitted star ratings & written testimonials, partner referrals, open live visitor chat, 30-day analytics, and zero GetAt.Me commission on outbound links.",
    ],
    migrationSteps: [
      {
        title: "Claim your free getat.me handle and download your profile QR",
        description: `Create a permanent Free GetAt.Me account in under 2 minutes with no physical NFC card order or credit card required, pick one of ${THEME_COUNT} built-in dark themes, and download your ready-to-print profile QR code.`,
      },
      {
        title: `Organize your links with ${LINK_TEMPLATE_COUNT} templates & collapsible sections`,
        description: `Group your website, email, tap-to-call phone, LinkedIn, Google Maps office pin, official credential lookup pages, and outbound client or quote portals into collapsible sections (${FREE_LINK_LIMIT} base links Free, up to ${FREE_MAX_LINKS} via friend invites, or unlimited on ${PLAN_CATALOG.premium.name}+).`,
      },
      {
        title: "Swap Mobilo links or point Direct Link mode to GetAt.Me & activate Pro",
        description: `Replace Mobilo profile links across your social bios, email signatures, and printed collateral with your GetAt.Me URL and QR code (or aim an existing NFC card's Direct Link mode at your GetAt.Me hub), then activate GetAt.Me Pro (${PRO_PRICE_LABEL}) for hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics.`,
      },
    ],
    faqs: [
      {
        question: "How does GetAt.Me pricing compare to Mobilo?",
        answer: `GetAt.Me requires zero physical NFC card orders or reorders and starts Free forever (${FREE_LINK_LIMIT} base links, expandable to ${FREE_MAX_LINKS} via friend invites, with built-in downloadable profile QR code sharing, all ${THEME_COUNT} built-in dark themes, collapsible sections, scheduled links, and ${LINK_TEMPLATE_COUNT} one-click templates), transparently pricing ${PLAN_CATALOG.premium.name} at ${PREMIUM_PRICE_LABEL}, ${PLAN_CATALOG.pro.name} at ${PRO_PRICE_LABEL} (including hands-on concierge custom domain DNS setup, native 30-minute bookings, client star ratings, partner referrals, open live visitor chat, and 30-day analytics), and ${PLAN_CATALOG.promax.name} at ${PROMAX_PRICE_LABEL}. Mobilo combines one-time physical NFC card hardware orders (classic, custom, wood, or metal) with optional individual Pro and Teams/Enterprise subscriptions (check mobilocard.com for current plan terms & pricing).`,
      },
      {
        question:
          "Does GetAt.Me replace Mobilo's physical NFC cards, Lead Generation Mode, or direct CRM sync?",
        answer:
          "No. Mobilo (mobilocard.com) is purpose-built for physical tap-to-share NFC smart business cards, four real-time card modes including customizable Lead Generation capture forms, direct Salesforce/HubSpot/Microsoft Dynamics/Zapier CRM sync, and corporate HR directory/SSO controls. GetAt.Me gives every solo pro and local service business a hardware-free personal hub URL and built-in downloadable profile QR code Free forever — focused on converting visits into booked clients via native 30-minute weekday bookings (with owner .ics export), native client star ratings & written testimonials, partner referrals, and open live visitor chat on Pro.",
      },
      {
        question: "How do custom domains and bookings compare between Mobilo and GetAt.Me Pro?",
        answer: `Mobilo serves digital cards and landing pages on hosted links on standard tiers (positioning custom domain setups for corporate enterprise rollouts) and routes visitors to external calendar booking links or lead-capture forms (check mobilocard.com for current plan terms & pricing). GetAt.Me Pro (${PRO_PRICE_LABEL}) includes hands-on concierge custom domain DNS setup for solo pros AND a built-in native 30-minute weekday booking form (default Mon–Fri 9–5 + owner .ics export) paired with client star ratings, partner referrals, and live visitor chat, while ProMax (${PROMAX_PRICE_LABEL}) unlocks custom weekly hours, appointment payment settings, rich posts, and Verified & Vetted badge applications.`,
      },
      {
        question:
          "Can solo pros, insurance brokers, and financial advisors switching from Mobilo keep external portals fee-free?",
        answer:
          "Yes. Outbound links to official NIPR, state DOI, FINRA BrokerCheck, or SEC IAPD verification pages, carrier quote portals, compliance-archived firm client portals, encrypted document vaults, invoicing software, PayPal, Venmo, Cash App, or Buy Me a Coffee carry zero GetAt.Me commission across Free, Premium, Pro, and ProMax.",
      },
    ],
    relatedComparisonSlugs: [
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ],
    relatedUseCaseSlugs: [
      "insurance-and-financial-pros",
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ],
    relatedTemplateSlugs: [
      "insurance-broker-financial-advisor-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
    ],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026", "linktree-vs-getat-me"],
  },
] as const;

const COMPARISON_BY_SLUG: ReadonlyMap<string, CompetitorComparison> = new Map(
  COMPARISON_PAGES.map((page) => [page.slug, page]),
);

export function getComparisonBySlug(slug: string): CompetitorComparison | null {
  return COMPARISON_BY_SLUG.get(slug) ?? null;
}

export function getComparisonSummaries(slugs: readonly ComparisonSlug[]): CompetitorComparison[] {
  const results: CompetitorComparison[] = [];
  for (const slug of slugs) {
    const match = COMPARISON_BY_SLUG.get(slug);
    if (match) results.push(match);
  }
  return results;
}
