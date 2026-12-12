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
    relatedComparisonSlugs: ["beacons", "stan-store", "bio-link"],
    relatedUseCaseSlugs: ["consultants", "creators"],
    relatedTemplateSlugs: ["consultant-booking-page", "creator-media-kit-bio"],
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
    relatedComparisonSlugs: ["linktree", "stan-store", "carrd"],
    relatedUseCaseSlugs: ["creators", "coaches"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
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
    relatedComparisonSlugs: ["linktree", "beacons", "carrd"],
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
    relatedComparisonSlugs: ["linktree", "bio-link", "stan-store"],
    relatedUseCaseSlugs: ["freelancers", "local-businesses"],
    relatedTemplateSlugs: ["freelancer-portfolio-hub", "consultant-booking-page"],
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
    relatedComparisonSlugs: ["linktree", "carrd", "beacons"],
    relatedUseCaseSlugs: ["creators", "freelancers"],
    relatedTemplateSlugs: ["creator-media-kit-bio", "musician-artist-epk"],
    relatedBlogSlugs: ["best-link-in-bio-alternatives-2026"],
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
