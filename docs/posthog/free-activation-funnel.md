# PostHog Free User Activation Funnel Dashboard (Time-to-Limit)

This document and its companion machine-readable definition ([free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json)) define the PostHog dashboard for measuring signed-in Free user activation from onboarding completion through 3 links added (time-to-limit) and downstream conversion into the Free-to-Pro limit upsells documented in [seo-conversion-funnel.md](./seo-conversion-funnel.md).

## 1. Tracked Activation Events

All three events are emitted via `lib/analytics.ts` to PostHog (`NEXT_PUBLIC_POSTHOG_API_HOST`, default `https://us.posthog.com`), strictly gated by `isFreeActivationEligible` in `lib/activation.ts` (signed-in, plan loaded, legacy Stripe check complete, `effectivePlan === "free"`, `!hasUnlimitedLinks`, and no active legacy Stripe subscription), and deduplicated per Clerk `userId` via a 3-tier storage cascade (`localStorage` -> `sessionStorage` -> in-memory `Set`).

| Step | Event | Emitted By | Deduplication & Ordering Guarantees |
| --- | --- | --- | --- |
| 1 | `onboarding_completed` | `app/onboarding/page.tsx` after handle claim (`claimHandleWithReferral` or deploy-skew `setHandle` fallback) and post-claim legacy-plan verification | Deduplicated per `userId`; records `userId`-scoped activation context (`onboardingCompletedAtMs`, `wasReferred`) for same-browser `seconds_since_onboarding` |
| 2 | `first_link_added` | `components/forms/user/add-link.tsx` & `app/[handle]/page.tsx` when `previousLinkCount === 0 && nextLinkCount >= 1` | Deduplicated per `userId` (delete + re-add never double-counts) |
| 3 | `three_links_added` | `components/forms/user/add-link.tsx` & `app/[handle]/page.tsx` when `previousLinkCount < 3 && nextLinkCount >= 3` | Deduplicated per `userId`; synchronized ahead of `LimitBanner` mount so `three_links_added` precedes `upsell_viewed` (`limit_banner_links`) in ordered funnels |

### Consistent Property Contract (Zero PII)

Activation events omit `source` (using `surface` only) so they never collide with SEO or limit-upsell `source` attribution breakdowns, and omit handles, URLs, emails, and user-entered link titles.

**Shared properties present on all 3 events:**

| Property | Type | Values / Semantics |
| --- | --- | --- |
| `current_plan` | `string` | `"free"` (gated to confirmed non-legacy Free accounts) |
| `is_signed_in` | `boolean` | `true` |
| `surface` | `string` | Sanitized slug (`"onboarding"` or `"profile_add_link"`) |
| `link_count` | `number` | Non-negative integer link count at milestone (`0`, `1`, or actual `nextLinkCount` on `three_links_added`) |
| `free_link_limit` | `number` | Effective Free link cap (`3` organic, `4..6` with referral bonus slots) |
| `bonus_links_earned` | `number` | Clamped integer `0..3` |
| `has_bonus_slots` | `boolean` | `bonus_links_earned > 0` |
| `at_free_limit` | `boolean` | `link_count >= free_link_limit` (`true` at 3/3 for organic Free users; `false` at 3/4..6 for referred Free users) |

**Step-specific enrichment properties:**

| Event(s) | Property | Type | Semantics |
| --- | --- | --- | --- |
| `onboarding_completed` | `was_referred` | `boolean` | Always present (authoritative from `claimHandleWithReferral`, `false` on `setHandle` fallback) |
| `first_link_added`, `three_links_added` | `entry_method` | `string` | Closed enum: `"manual"`, `"template_modal"`, or `"starter_nudge"` |
| `first_link_added`, `three_links_added` | `template_id` | `string` (optional) | Included only when `entry_method !== "manual"` and matched against `LINK_TEMPLATE_BY_ID` |
| `first_link_added`, `three_links_added` | `seconds_since_onboarding` | `number` (optional) | Non-negative integer seconds (`0..31_536_000`) when same-browser `userId`-verified onboarding context exists; omitted on cross-device sessions or clock skew (`>60s` future skew clears corrupted entry) |
| `first_link_added`, `three_links_added` | `was_referred` | `boolean` (optional) | Carried forward when same-browser `userId`-verified onboarding context exists; always attribute cohort funnels to Step 0 (`onboarding_completed`) so cross-device sessions never land in `(none)` |

## 2. Dashboard Insights & How to Read Them

Tiles 1–6 in [free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json) filter every activation `EventsNode` with canonical PostHog `EventPropertyFilter` exact array-strings (`current_plan = ["free"]`, `is_signed_in = ["true"]`), while Tile 7 tracks interactive Example Pro preview conversions across all confirmed self-serve non-Pro owners (Free and Clerk Premium, excluding active legacy Stripe accounts):

1. **`free-activation-funnel-3-step`** (`FunnelsQuery`, `funnelVizType: "steps"`): Primary 3-step ordered funnel (`onboarding_completed -> first_link_added -> three_links_added`, 14-day conversion window, last 30 days).
2. **`free-activation-time-to-limit`** (`FunnelsQuery`, `funnelVizType: "time_to_convert"`, `funnelFromStep: 0`, `funnelToStep: 2`): Native PostHog cross-device time-to-convert distribution and median duration from onboarding completion to the **3-link base Free threshold** (enabling apples-to-apples comparisons across referral cohorts, while `at_free_limit` distinguishes standard 3/3 users from referred 4–6-slot users).
3. **`free-activation-funnel-by-referral-cohort`** (`FunnelsQuery`, breakdown `was_referred`, `breakdownAttributionType: "step"`, `breakdownAttributionValue: 0`): Compares organic vs referred Free users across all 3 activation steps without cross-device `(none)` loss. Do not break down Steps 1–2 directly by `was_referred`.
4. **`free-activation-funnel-by-first-link-entry-method`** (`FunnelsQuery`, 2-step `first_link_added -> three_links_added`, breakdown `entry_method`, `breakdownAttributionType: "step"`, `breakdownAttributionValue: 0`): Evaluates whether starter-nudge chips and template-modal selections convert users from Link #1 to Link #3 at a higher rate than manual entry, with zero `(none)` bucket.
5. **`free-activation-to-limit-upsell-conversion`** (`FunnelsQuery`, 5-step ordered bridge): Connects `onboarding_completed -> first_link_added -> three_links_added -> upsell_viewed` (matching all 9 canonical `aa86d0f` limit upsell sources via `limitUpsellSourcePattern`) `-> subscribed`. Only `upsell_viewed` impressions occurring *after* `three_links_added` count toward Step 4.
6. **`free-activation-weekly-milestones-trend`** (`TrendsQuery`, weekly `dau`): Tracks weekly unique Free users reaching each milestone so cross-device link delete/re-add never inflates totals.
7. **`pro-preview-to-subscribed-conversion`** (`FunnelsQuery`, `funnelVizType: "steps"`, 3-step ordered funnel `pro_preview_interacted -> checkout_started -> subscribed`, breakdown `preview`, `breakdownAttributionType: "step"`, `breakdownAttributionValue: 0`): Measures conversion from interactive `"Example Pro preview"` engagement (`bookings`, `analytics`, `custom_domain`, `messaging`, `social_proof`) through Clerk Billing checkout to confirmed subscription without `(none)` breakdown loss (since `checkout_started` and `subscribed` do not carry `preview`).

## 3. Creating the Dashboard in PostHog

Only `NEXT_PUBLIC_POSTHOG_API_KEY` is stored in Vercel / `.env*`; no `POSTHOG_PERSONAL_API_KEY` is committed to this repository.

### Option A — PostHog UI (2 minutes)

1. Open **Dashboards -> New dashboard** in PostHog (`https://us.posthog.com`) and name it **GetAt.Me Free User Activation Funnel**.
2. Click **Add insight -> Funnel**:
   - Steps (ordered, 14-day conversion window, last 30 days):
     1. `onboarding_completed` (`current_plan = free`, `is_signed_in = true`)
     2. `first_link_added` (`current_plan = free`, `is_signed_in = true`)
     3. `three_links_added` (`current_plan = free`, `is_signed_in = true`)
3. Duplicate the funnel and switch **Graph type** to **Time to convert** (from Step 1 `onboarding_completed` to Step 3 `three_links_added`).
4. Add the companion tiles from [free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json) (Referral Cohort, First-Link Entry Method 2-step, 5-step Limit Upsell Bridge, Weekly Unique Milestones Trend, and the 3-step Pro Preview to Subscribed Conversion funnel).

### Option B — PostHog REST API or Terraform IaC

Generate a scoped Personal API Key at `https://us.posthog.com/settings/user-api-keys` (scopes: `dashboard:write`, `insight:write`), export `POSTHOG_PERSONAL_API_KEY` and `POSTHOG_PROJECT_ID` in your local shell (never commit them), and apply [free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json):

```bash
# 1. Create the dashboard and capture its numeric ID
DASHBOARD_ID=$(curl -sS -X POST "https://us.posthog.com/api/projects/${POSTHOG_PROJECT_ID}/dashboards/" \
  -H "Authorization: Bearer ${POSTHOG_PERSONAL_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "$(jq '.dashboard' docs/posthog/free-activation-funnel.dashboard.json)" \
  | jq -r '.id')

# 2. Create each insight attached to the dashboard
jq -c '.insights[]' docs/posthog/free-activation-funnel.dashboard.json | while read -r insight; do
  curl -sS -X POST "https://us.posthog.com/api/projects/${POSTHOG_PROJECT_ID}/insights/" \
    -H "Authorization: Bearer ${POSTHOG_PERSONAL_API_KEY}" \
    -H "Content-Type: application/json" \
    -d "$(printf '%s\n' "$insight" | jq --argjson dashId "$DASHBOARD_ID" '{name, description, dashboards: [$dashId], query}')" \
    | jq -r '.short_id'
done
```

Each tile's `query` object also maps 1:1 to `posthog_insight.query_json` in the official `posthog/posthog` Terraform provider.

## 4. Post-Activation Share Nudge & `profile_shared` Event

After a Free user crosses 3 links on `/[handle]` (or visits `/[handle]/dashboard` with 3+ links and `0` live profile views), GetAt.Me surfaces one dismissible post-activation share prompt (`PostActivationShareNudge`) showing their canonical live URL (`https://getat.me/<handle>`), Copy Page Link + mobile Web Share Sheet actions (strictly user-initiated — zero automated posting or sending), live 30-day Page Views and Link Clicks, and contextual jump links to the existing `aa86d0f` Pro Analytics (`#analytics` / `#dashboard-analytics-upsell`) and Bookings (`#bookings` / `#dashboard-booking-upsell`) upsells guarded by `activeLegacyPlan`.

`trackProfileShared` in `lib/analytics.ts` emits `profile_shared` across both the post-activation share nudge and `ShareProfile` modals with zero PII (no handle, URL, email, or `user_id` property) and omits `source` so it never collides with SEO or limit-upsell `source` attribution:

| Property | Type | Values / Semantics |
| --- | --- | --- |
| `channel` | `string` | Closed enum: `"copy_link"`, `"native_share"`, `"qr_download"`, `"x"`, `"facebook"`, `"linkedin"`, `"whatsapp"`, `"telegram"` (invalid values sanitize to `"copy_link"`) |
| `surface` | `string` | Sanitized slug (`"profile_share_nudge"`, `"dashboard_share_nudge"`, `"profile_share_modal"`, `"dashboard_share_modal"`) |
| `is_signed_in` | `boolean` | Whether the sharing actor is authenticated |
| `is_owner` | `boolean` | `true` only when the signed-in actor owns the shared profile |
| `current_plan` | `string` (optional) | Present for signed-in users once plan & legacy checks resolve (`"free"`, `"premium"`, `"pro"`, `"promax"`, or `"legacy"` for active unmapped legacy Stripe accounts) |
| `link_count` | `number` (optional) | Non-negative integer link count when known |
| `page_views` | `number` (optional) | Owner-only live 30-day page views when loaded |
| `link_clicks` | `number` (optional) | Owner-only live 30-day link clicks when loaded |
| `has_views` | `boolean` (optional) | Owner-only boolean (`page_views > 0`) emitted alongside `page_views` |
| `seconds_since_onboarding` | `number` (optional) | Owner-only non-negative integer carried from same-browser activation context when available |
| `was_referred` | `boolean` (optional) | Owner-only boolean carried from same-browser activation context when available |

## 5. Dashboard First-View Milestone (`first_view_milestone_viewed` & `first_view_milestone_clicked`)

When a signed-in Free owner's 30-day `pageViews` crosses `>= 1` on `/[handle]/dashboard` (strictly excluding Pro, ProMax, Premium, `unlimited_links`, active legacy Stripe accounts, `bypassGates`, and dismissed users, and mutually exclusive with an active `PostActivationShareNudge`), GetAt.Me displays a compact, dismissible `FirstViewMilestoneCallout` directly below Performance Overview and above the Pro Bookings (`#dashboard-booking-upsell`) and 30-Day Analytics (`#dashboard-analytics-upsell`) upsells.

Both events are emitted via `lib/analytics.ts` (`trackFirstViewMilestoneViewed` / `trackFirstViewMilestoneClicked`) with zero PII (no handle, URL, email, name, or `user_id` property) and omit `source` so they never collide with SEO or limit-upsell `source` attribution:

| Event | Trigger & Deduplication | Properties |
| --- | --- | --- |
| `first_view_milestone_viewed` | Fired via `useViewportImpression` (threshold 0.25) and deduplicated once per `userId` (`localStorage` -> `sessionStorage` -> memory `Set`) | `current_plan` (`"free"`), `is_signed_in` (`true`), `surface` (`"dashboard_first_view_milestone"`), `page_views`, `link_clicks`, `has_link_clicks`, `link_count`, plus optional `seconds_since_onboarding` and `was_referred` |
| `first_view_milestone_clicked` | Fired on click of **Preview Bookings** or **Preview 30-Day Analytics** (validates `target` before ensuring `first_view_milestone_viewed` is recorded first for ordered funnels) | All `first_view_milestone_viewed` properties plus `target` (`"bookings"` \| `"analytics"`) and `target_upsell_source` (`"dashboard_booking"` \| `"dashboard_analytics"`) |

## 6. Owner Profile Traction Prompt (`profile_traction_prompt_viewed`, `profile_traction_prompt_clicked`, `profile_traction_prompt_dismissed`)

When a signed-in Free owner views their own `/[handle]` page with at least 1 live link (`linkCount >= 1`) and 30-day traffic meeting `pageViews >= 5` or `linkClicks >= 1` (strictly excluding visitors, non-owners, pending owner auth, Pro, ProMax, Premium, `unlimited_links`, active legacy Stripe accounts, `bypassGates`, dismissed users, and an active `PostActivationShareNudge`), GetAt.Me displays a compact, dismissible `ProfileTractionPrompt` inside `#add-link` pointing to the on-page Pro Bookings (`#bookings`, `profile_booking`) and 30-Day Analytics (`#analytics`, `profile_analytics`) gates.

All three events are emitted via `lib/analytics.ts` (`trackProfileTractionPromptViewed`, `trackProfileTractionPromptClicked`, `trackProfileTractionPromptDismissed`) with strictly zero PII (no handle, URL, email, name, or `user_id` property) and omit `source` so they never collide with SEO or limit-upsell `source` attribution:

| Event | Trigger & Deduplication | Properties |
| --- | --- | --- |
| `profile_traction_prompt_viewed` | Fired via `useViewportImpression` (threshold 0.25) and deduplicated once per `userId` (`localStorage` -> `sessionStorage` -> memory `Set`) | `current_plan` (`"free"`), `is_signed_in` (`true`), `surface` (`"profile_owner_traction_prompt"`), `trigger_reason` (`"page_views"` \| `"link_clicks"` \| `"views_and_clicks"`), `page_views`, `link_clicks`, `has_link_clicks`, `link_count`, plus optional `seconds_since_onboarding` and `was_referred` |
| `profile_traction_prompt_clicked` | Fired on click of **Preview Bookings** or **Preview 30-Day Analytics** (validates closed `target` before ensuring `profile_traction_prompt_viewed` is recorded first for ordered funnels) | All `profile_traction_prompt_viewed` properties plus `target` (`"bookings"` \| `"analytics"`) and `target_upsell_source` (`"profile_booking"` \| `"profile_analytics"`) |
| `profile_traction_prompt_dismissed` | Fired once per `userId` on dismiss (`localStorage` -> `sessionStorage` -> memory `Set`), ensuring `profile_traction_prompt_viewed` precedes dismissal | All `profile_traction_prompt_viewed` properties |

## 7. Interactive Pro Preview Engagement (`pro_preview_interacted`)

When a confirmed self-serve non-Pro owner (`shouldTrackUpsellImpression(gateState) === true` — excluding `loading`, `unlocked`, and active legacy Stripe `legacy_plan` accounts) interacts with an illustrative `"Example Pro preview"` widget on `/[handle]/dashboard` or owner-only `/[handle]` Pro gates, `trackProPreviewInteracted` in `lib/analytics.ts` emits `pro_preview_interacted` once per preview mount (`hasTrackedRef`).

The payload is strictly closed-allowlist and zero PII (2 keys max; never includes handles, domains, emails, `user_id`, `source`, or arbitrary strings):

| Property | Type | Closed Allowlist Values |
| --- | --- | --- |
| `preview` | `string` | `"bookings"`, `"analytics"`, `"custom_domain"`, `"messaging"`, `"social_proof"` |
| `surface` | `string` | `"dashboard"`, `"profile"` |

Tile 7 (`pro-preview-to-subscribed-conversion`) in [free-activation-funnel.dashboard.json](./free-activation-funnel.dashboard.json) connects `pro_preview_interacted -> checkout_started -> subscribed` across a 14-day ordered conversion window, broken down by Step 0 `preview` type so every engaged preview maps cleanly to downstream Clerk Billing upgrades.
