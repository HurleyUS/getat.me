# PostHog Conversion Funnel Dashboard (SEO + Free-to-Pro Limit Upsells)

This document and its companion machine-readable definition ([seo-conversion-funnel.dashboard.json](./seo-conversion-funnel.dashboard.json)) define the PostHog dashboard for measuring conversion across:
- All 94 static GetAt.Me SEO pages (`compare_*`, `use_case_*` / `use_cases_hub`, and `template_*` / `templates_hub`)
- Interactive pre-signup conversion tools (`#stack-savings-calculator`, `#use-case-pro-preview`, `#features-pro-preview`, `#compare-hub-handle-preview`, `#use-cases-hub-pro-preview`, `#advertising-pro-preview`, `#privacy-pro-preview`, `#blog-pro-preview`, `#faq-pro-matrix`, `#blog-index-pro-matrix`, `#templates-hub-pro-matrix`, `#contact-pro-matrix`, `#terms-pro-matrix`, `#compare-detail-pro-matrix`, `#template-detail-pro-matrix`, and `#use-case-detail-pro-matrix`)
- All 9 in-app Free-to-Pro limit upsells across links, analytics, custom domain, and booking

For the upstream signed-in Free user activation funnel (`onboarding_completed -> first_link_added -> three_links_added`, time-to-limit, and bridge into these 9 limit upsells), see [free-activation-funnel.md](./free-activation-funnel.md) and [free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json).

## 1. Tracked Funnel Events

All four funnel events are emitted via `lib/analytics.ts` to PostHog (`NEXT_PUBLIC_POSTHOG_API_HOST`, default `https://us.i.posthog.com`):

| Step | Event | Emitted By | Attribution Properties |
| --- | --- | --- | --- |
| 1 | `upsell_viewed` | `SeoConversionCta` (`variant="full"`), `LimitBanner`, `FeatureGate`, `CustomDomainCard`, `app/[handle]/page.tsx` (`profile_links_approaching`), `app/[handle]/dashboard/page.tsx` (via `useUpsellImpression`, suppressed for legacy Stripe payers) | `source` **and** `surface` (same sanitized slug), `required_plan`, `current_plan`, `is_signed_in` |
| 2 | `pricing_viewed` | `PricingViewTracker` on `/pricing` | `source` (from `?source=`), `current_plan`, `is_signed_in` |
| 3 | `checkout_started` | `PricingTableSection`, `PricingBottomCta`, `SeoConversionCta`, `UpgradeActionGroup` (`TrackedCheckoutButton`) | `source`, `plan`, `plan_id`, `plan_period`, `price`, `currency`, `current_plan`, `attempt_id` |
| 4 | `subscribed` | `TrackedCheckoutButton` & `/upgraded` (deduplicated per user/attempt/item) | `source`, `plan`, `plan_id`, `plan_period`, `price`, `currency`, `previous_plan`, `attempt_id` |

### Why Step 1 uses `coalesce(nullIf(properties.source, ''), properties.surface, '')`

Prior to this follow-up, `trackUpsellViewed` emitted only `surface` (not `source`). `trackUpsellViewed` now emits **both** `surface` and `source` with the identical sanitized slug. Using HogQL `coalesce(nullIf(properties.source, ''), properties.surface, '')` in Step 1 and the breakdown ensures historical events before this deploy and all new events aggregate cleanly with zero `(none)` Step-1 drop-offs.

### Why the dashboard includes companion 3-step funnels

1. **Direct-to-Checkout (`upsell_viewed -> checkout_started -> subscribed`)**: Signed-in Free/Premium visitors on SEO pages can click **Upgrade to Pro** directly inside `SeoConversionCta`, opening Clerk Checkout without visiting `/pricing`. In the strict 4-step funnel those conversions do not hit `pricing_viewed`; the 3-step direct funnel captures them.
2. **Pricing-Entry (`pricing_viewed -> checkout_started -> subscribed`)**: `shouldTrackSeoUpsellImpression` fires `upsell_viewed` only on the lower full-card CTA (`variant="full"`), not the above-the-fold hero CTA (`variant="hero"`). High-intent visitors who click the hero **Compare Plans & Pricing** button immediately go to `/pricing?source=...` without emitting `upsell_viewed`; the pricing-entry funnel captures them.

## 2. Canonical SEO Source Values (94 Pages)

The anchored RE2 filter used across all tiles is:

```re2
^(compare_|use_cases?_|templates?_)
```

Notice the optional `s?` so both plural hub sources (`use_cases_hub`, `templates_hub`) and singular leaf sources (`use_case_*`, `template_*`) are included while unrelated sources (`direct`, `pricing_page`, `pricing_bottom_cta`, `blog_*`, `dashboard_*`, `limit_banner_*`) are excluded:

- **Compare silo (36):** `compare_hub`, `compare_linktree`, `compare_beacons`, `compare_stan_store`, `compare_carrd`, `compare_bio_link`, `compare_campsite`, `compare_taplink`, `compare_bento`, `compare_later_linkinbio`, `compare_shorby`, `compare_milkshake`, `compare_koji`, `compare_hoo_be`, `compare_lnk_bio`, `compare_tap_bio`, `compare_bio_site`, `compare_snipfeed`, `compare_pillar`, `compare_pensight`, `compare_zaap`, `compare_komi`, `compare_solo_to`, `compare_hopp`, `compare_direct_me`, `compare_allmylinks`, `compare_liinks`, `compare_flowcode`, `compare_bitly`, `compare_uniqode`, `compare_hihello`, `compare_popl`, `compare_blinq`, `compare_dot_card`, `compare_linq`, `compare_mobilo` (plus shared `#compare-detail-pro-matrix` pricing-entry source `compare_detail`, which matches `^compare_` without leaking competitor brand names into interactive matrix hrefs)
- **Use-case silo (24):** `use_cases_hub`, `use_case_consultants`, `use_case_coaches`, `use_case_freelancers`, `use_case_creators`, `use_case_local_businesses`, `use_case_musicians_and_artists`, `use_case_podcasters_and_newsletters`, `use_case_beauty_and_grooming_pros`, `use_case_event_and_wedding_pros`, `use_case_fitness_and_wellness_coaches`, `use_case_home_and_design_pros`, `use_case_educators_and_tutors`, `use_case_pet_and_animal_pros`, `use_case_auto_and_mobile_pros`, `use_case_trades_and_home_service_pros`, `use_case_lawn_care_and_landscaping_pros`, `use_case_cleaning_and_home_organization_pros`, `use_case_home_maintenance_and_recurring_service_pros`, `use_case_mobile_and_field_service_pros`, `use_case_moving_hauling_and_delivery_pros`, `use_case_notaries_and_mobile_signing_pros`, `use_case_bookkeepers_and_tax_pros`, `use_case_insurance_and_financial_pros` (plus shared `#use-case-detail-pro-matrix` pricing-entry source `use_case_detail`, which matches `^use_cases?_` without duplicating per-page source keys inside interactive matrix hrefs)
- **Template silo (34):** `templates_hub`, `template_consultant_booking`, `template_creator_media_kit`, `template_freelancer_portfolio`, `template_musician_epk`, `template_coach_discovery_call`, `template_local_service_booking`, `template_podcast_newsletter`, `template_fitness_trainer_booking`, `template_photographer_booking`, `template_real_estate_agent_bio_hub`, `template_hair_stylist_salon_booking`, `template_tattoo_artist_booking`, `template_dj_event_booking`, `template_wedding_planner_booking`, `template_esthetician_medspa_booking`, `template_nail_tech_lash_studio_booking`, `template_barber_shop_booking`, `template_massage_therapist_wellness_booking`, `template_florist_event_design_booking`, `template_interior_designer_staging_booking`, `template_personal_chef_catering_booking`, `template_tutor_music_teacher_booking`, `template_pet_groomer_trainer_booking`, `template_auto_detailer_mobile_wash_booking`, `template_handyman_pressure_washing_booking`, `template_lawn_care_landscaping_quote`, `template_house_cleaning_maid_service_quote`, `template_hvac_plumbing_electrical_service`, `template_pool_pest_exterior_service`, `template_moving_junk_removal_delivery`, `template_notary_mobile_signing_agent`, `template_bookkeeper_tax_prep_cpa`, `template_insurance_broker_financial_advisor` (plus shared `#template-detail-pro-matrix` pricing-entry source `template_detail`, which matches `^templates?_` without leaking blueprint slugs into interactive matrix hrefs)

## 2b. Canonical Free-to-Pro Limit Upsell Sources (9 Surfaces Across 4 Limits)

The companion limit-upsell tiles in [seo-conversion-funnel.dashboard.json](./seo-conversion-funnel.dashboard.json) filter Step 1 and weekly `subscribed` trends with the anchored RE2 pattern `limitUpsellSourcePattern`:

```re2
^(limit_banner_links|profile_links_approaching|dashboard_link_limit|dashboard_analytics|profile_analytics|dashboard_custom_domain|profile_custom_domain|dashboard_booking|profile_booking)$
```

- **Links (3):** `limit_banner_links` (profile hard limit banner), `profile_links_approaching` (profile N-1 approaching limit nudge), `dashboard_link_limit` (dashboard link-limit alert and link-limit quick action)
- **Analytics (2):** `dashboard_analytics` (dashboard 30-day trends & daily activity gate), `profile_analytics` (profile Pro Features analytics gate)
- **Custom Domain (2):** `dashboard_custom_domain` (dashboard custom domain card), `profile_custom_domain` (profile sidebar custom domain card)
- **Booking (2):** `dashboard_booking` (dashboard Enable Bookings gate), `profile_booking` (profile Booking Form gate)

### Why limit-upsell funnels use `breakdownAttributionType: "all_events"`

Unlike signed-out SEO visitors (who may lose `?source=` across `/register`), signed-in owners on `/[handle]` and `/[handle]/dashboard` scroll past multiple limit cards in a single session, and every in-app limit CTA preserves the exact `source` across `upsell_viewed`, `pricing_viewed`, `checkout_started`, and `subscribed`. Using `all_events` attribution prevents top-of-page banners (`dashboard_link_limit` / `dashboard_booking`) from stealing credit for conversions initiated on lower-page cards (`dashboard_custom_domain` / `dashboard_analytics`) or unrelated CTAs (`dashboard_footer_cta`, `profile_plan_info`).

### Reading the 4-step vs 3-step limit-upsell tiles

- **`limit-upsell-funnel-by-source-4-step`** (`upsell_viewed -> pricing_viewed -> checkout_started -> subscribed`) isolates conversions where the user clicked **Compare Plans** to review `/pricing?source=...` first.
- **`limit-upsell-direct-checkout-funnel-by-source`** (`upsell_viewed -> checkout_started -> subscribed`) is the **all-path** 3-step funnel capturing both direct in-context Clerk Billing checkout (`TrackedCheckoutButton`) and via-`/pricing` conversions. Because the 4-step tile is a subset of the 3-step ordered funnel, do **not** add their totals together.
- **`limit-upsell-funnel-by-limit-type`** aggregates the 9 sources into `links`, `analytics`, `custom_domain`, and `booking` via exact HogQL tuple membership (`in (...)`).
- **`limit-upsell-subscribed-trend-by-source`** tracks weekly `subscribed` conversions across all 9 limit sources.

## 2c. Interactive Conversion Tools (Stack Savings Calculator, Use-Case Pro Preview, Handle/Pro Preview & Free-vs-Pro Matrix)

Four pure-client, strictly zero-PII interactive widgets emit closed-allowlist PostHog events via `lib/analytics.ts` and are wired into [seo-conversion-funnel.dashboard.json](./seo-conversion-funnel.dashboard.json):

| Widget | Events | Closed-Allowlist Zero-PII Properties |
| --- | --- | --- |
| `#stack-savings-calculator` (`/pricing`, `/compare`) | `stack_savings_calculator_interacted`, `stack_savings_calculator_cta_clicked` | `surface` (`pricing`, `compare_hub`), `action`, `preset`, `recommended_tier`, `billing_interval`, `comparison_outcome`, `has_ref` (zero raw dollar inputs) |
| `#use-case-pro-preview` (all 23 `/use-cases/[slug]` pages) | `use_case_pro_preview_interacted`, `use_case_pro_preview_cta_clicked` | `use_case_slug` (23 canonical slugs), `mode` (`combined`, `booking`, `reviews`), `billing_interval` (`annual`, `month`), `volume_tier` (`low`, `medium`, `high`), `action` (disjoint interaction vs CTA allowlists), `has_ref` (zero raw counts or free-form text) |
| `#features-pro-preview` (`/features`), `#compare-hub-handle-preview` (`/compare`), `#use-cases-hub-pro-preview` (`/use-cases`), `#advertising-pro-preview` (`/advertising`), `#privacy-pro-preview` (`/privacy`) & `#blog-pro-preview` (all 3 `/blog/*` posts) | `pro_conversion_preview_interacted`, `pro_conversion_preview_cta_clicked` | `surface` (`features`, `compare_hub`, `use_cases_hub`, `advertising`, `privacy`, `blog_alternatives_2026`, `blog_linktree_vs_getatme`, `blog_consultants`), `capability` (`booking`, `reviews`, `analytics`, `links_domain`), `billing_interval` (`annual`, `month`), `action` (disjoint interaction vs CTA allowlists), `has_custom_handle`, `has_ref` (never transmits typed handle strings or free-form PII) |
| `#faq-pro-matrix` (`/faq`), `#blog-index-pro-matrix` (`/blog`), `#templates-hub-pro-matrix` (`/templates`), `#contact-pro-matrix` (`/contact`), `#terms-pro-matrix` (`/terms`), `#compare-detail-pro-matrix` (all 35 `/compare/[slug]` pages), `#template-detail-pro-matrix` (all 33 `/templates/[slug]` pages) & `#use-case-detail-pro-matrix` (all 23 `/use-cases/[slug]` pages) | `free_vs_pro_matrix_interacted`, `free_vs_pro_matrix_cta_clicked` | `surface` (`faq`, `blog_index`, `templates_hub`, `contact`, `terms`, `compare_detail`, `template_detail`, `use_case_detail`), conditional closed-allowlist `comparison_slug` (35 canonical comparison slugs, emitted strictly when `surface = compare_detail` and mutually rejected on all other surfaces), conditional closed-allowlist `template_slug` (33 canonical template slugs, emitted strictly when `surface = template_detail` and mutually rejected on all other surfaces), conditional closed-allowlist `use_case_slug` (23 canonical use-case slugs, emitted strictly when `surface = use_case_detail` and mutually rejected on all other surfaces), `focus` (`all`, `free`, `pro`), `billing_interval` (`annual`, `month`), `action` (disjoint interaction vs CTA allowlists), `has_custom_handle`, `has_ref` (never transmits typed handle strings or free-form PII) |

- **`stack-savings-calculator-conversion-funnel`** (`stack_savings_calculator_interacted -> stack_savings_calculator_cta_clicked -> checkout_started -> subscribed`) uses Step-0 `surface` attribution (`breakdownAttributionType: "step"`, `breakdownAttributionValue: 0`) because downstream checkout events do not emit `surface`.
- **`stack-savings-calculator-engagement-trend`** tracks weekly unique (`dau`) calculator interactions and CTA clicks segmented by `recommended_tier`.
- **`use-case-pro-preview-conversion-funnel`** (`use_case_pro_preview_interacted -> use_case_pro_preview_cta_clicked -> checkout_started -> subscribed`) uses Step-0 `use_case_slug` attribution across all 23 use-case pages, capturing both `/register` signups and `/pricing` cross-link journeys.
- **`use-case-pro-preview-engagement-trend`** tracks weekly unique (`dau`) preview interactions and CTA clicks segmented by `mode`.
- **`pro-conversion-preview-conversion-funnel`** (`pro_conversion_preview_interacted -> pro_conversion_preview_cta_clicked -> checkout_started -> subscribed`) uses Step-0 `surface` attribution across `/features`, `/compare` (`#compare-hub-handle-preview`), `/use-cases` (`#use-cases-hub-pro-preview`), `/advertising` (`#advertising-pro-preview`), `/privacy` (`#privacy-pro-preview`), and all 3 `/blog/*` pillar posts.
- **`pro-conversion-preview-engagement-trend`** tracks weekly unique (`dau`) preview interactions and CTA clicks across `/features`, `/compare`, `/use-cases`, `/advertising`, `/privacy`, and `/blog/*` segmented by `capability`.
- **`free-vs-pro-matrix-conversion-funnel`** (`free_vs_pro_matrix_interacted -> free_vs_pro_matrix_cta_clicked -> checkout_started -> subscribed`) uses Step-0 `surface` attribution across `/faq` (`#faq-pro-matrix`), `/blog` (`#blog-index-pro-matrix`), `/templates` (`#templates-hub-pro-matrix`), `/contact` (`#contact-pro-matrix`), `/terms` (`#terms-pro-matrix`), all 35 `/compare/[slug]` pages (`#compare-detail-pro-matrix`, `surface = compare_detail`, sliceable by closed-allowlist `comparison_slug`), all 33 `/templates/[slug]` pages (`#template-detail-pro-matrix`, `surface = template_detail`, sliceable by closed-allowlist `template_slug`), and all 23 `/use-cases/[slug]` pages (`#use-case-detail-pro-matrix`, `surface = use_case_detail`, sliceable by closed-allowlist `use_case_slug`).
- **`free-vs-pro-matrix-engagement-trend`** tracks weekly unique (`dau`) matrix interactions and CTA clicks across `/faq`, `/blog`, `/templates`, `/contact`, `/terms`, `/compare/[slug]` (`#compare-detail-pro-matrix`), `/templates/[slug]` (`#template-detail-pro-matrix`), and `/use-cases/[slug]` (`#use-case-detail-pro-matrix`) segmented by `focus`.

## 3. Creating the Dashboard in PostHog

Only the public project ingestion token (`NEXT_PUBLIC_POSTHOG_API_KEY`) is configured in Vercel and `.env*`; no PostHog Personal API Key (`POSTHOG_PERSONAL_API_KEY`) is stored in this repository. To provision the dashboard in PostHog, choose either option below.

### Option A — PostHog UI (2 minutes)

1. Open **Dashboards -> New dashboard** in PostHog (`https://us.posthog.com`) and name it **GetAt.Me SEO Conversion Funnel**.
2. Click **Add insight -> Funnel**:
   - Steps (ordered, 14-day conversion window, last 30 days):
     1. `upsell_viewed` — add a HogQL filter on Step 1:
        `match(coalesce(nullIf(properties.source, ''), properties.surface, ''), '^(compare_|use_cases?_|templates?_)')`
     2. `pricing_viewed`
     3. `checkout_started`
     4. `subscribed`
   - **Breakdown**: HogQL expression `coalesce(nullIf(properties.source, ''), properties.surface, '')` (or event property `source` for events captured after this deploy).
   - **Breakdown attribution**: **Specific step -> Step 1 (`upsell_viewed`)** so users who visit `/register` before `/pricing` stay attributed to their originating SEO page.
3. Repeat for the companion tiles in [seo-conversion-funnel.dashboard.json](./seo-conversion-funnel.dashboard.json) (Direct-to-Checkout 3-step, Pricing-Entry 3-step, Silo Breakdown, and Subscribed Trend).

### Option B — PostHog REST API or Terraform IaC

Generate a scoped Personal API Key at `https://us.posthog.com/settings/user-api-keys` (scopes: `dashboard:write`, `insight:write`), export `POSTHOG_PERSONAL_API_KEY` and `POSTHOG_PROJECT_ID` in your local shell (never commit them), and apply [seo-conversion-funnel.dashboard.json](./seo-conversion-funnel.dashboard.json):

```bash
# 1. Create the dashboard and capture its numeric ID
DASHBOARD_ID=$(curl -sS -X POST "https://us.posthog.com/api/projects/${POSTHOG_PROJECT_ID}/dashboards/" \
  -H "Authorization: Bearer ${POSTHOG_PERSONAL_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "$(jq '.dashboard' docs/posthog/seo-conversion-funnel.dashboard.json)" \
  | jq -r '.id')

# 2. Create each insight attached to the dashboard
jq -c '.insights[]' docs/posthog/seo-conversion-funnel.dashboard.json | while read -r insight; do
  curl -sS -X POST "https://us.posthog.com/api/projects/${POSTHOG_PROJECT_ID}/insights/" \
    -H "Authorization: Bearer ${POSTHOG_PERSONAL_API_KEY}" \
    -H "Content-Type: application/json" \
    -d "$(printf '%s\n' "$insight" | jq --argjson dashId "$DASHBOARD_ID" '{name, description, dashboards: [$dashId], query}')" \
    | jq -r '.short_id'
done
```

Each tile's `query` object also maps 1:1 to `posthog_insight.query_json` in the official `posthog/posthog` Terraform provider.
