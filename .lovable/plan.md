
# TPRM MVP — Close the gaps

The app today is fully mock: no backend, no real auth, no real AI, and no way for a TPRM team to invite a vendor and persist their submission. This plan turns it into a working MVP.

## 1. Enable Lovable Cloud + auth

- Enable Lovable Cloud (database, auth, edge functions, storage).
- Email/password sign up + sign in for everyone (TPRM team and vendors use the same login screen).
- Auth pages: `/auth` (sign in / sign up), session listener in a top-level `AuthProvider`, protected routes wrapping the existing `AppLayout`.
- Roles stored in a dedicated `user_roles` table with an `app_role` enum (`admin`, `tprm_analyst`, `vendor`) and a `has_role()` security-definer function (no roles on profiles).
- First user to sign up is auto-promoted to `admin` (via DB trigger). All later signups default to `vendor`.
- New `Team` settings section (admin-only) to list users and change their role.
- Minimal `profiles` table (id, full_name, company) auto-created on signup via trigger.

## 2. Database schema

Tables (all with RLS):
- `profiles` — user profile, owner-readable, admin-readable.
- `user_roles` — `(user_id, role)`; only admins can insert/update/delete; everyone authenticated can read their own.
- `vendors` — vendor records (name, category, industry, contact_email, status, current_risk_score, current_risk_level, owner_id). TPRM (admin/analyst) full access; vendor users read only their own (linked via `contact_email = auth email` or via invitation row).
- `assessment_invitations` — `(id, vendor_id, email, token, status, expires_at, created_by)`. Used to onboard a vendor: TPRM creates a row; vendor uses the token link to sign up / sign in and gets bound to that vendor.
- `assessments` — `(id, vendor_id, status, overall_score, risk_score, risk_level, ai_summary, submitted_at, reviewed_at)`. TPRM full access; vendor reads/writes their own draft + submitted.
- `assessment_responses` — `(assessment_id, question_id, answer_jsonb, score)`.
- `questions` — seeded from the existing `mockQuestions` so the questionnaire is data-driven.

RLS uses `has_role(auth.uid(), 'admin' | 'tprm_analyst')` for TPRM team access and ownership checks for vendor access.

## 3. Vendor onboarding + questionnaire invitation flow

TPRM-side (in `VendorsPage`):
- "Add Vendor" dialog: name, category, industry, contact email → inserts into `vendors`.
- Per-vendor "Send Questionnaire" action: creates an `assessment_invitations` row + a draft `assessments` row, then shows a copyable invitation link (`/invite/:token`). Email delivery is out of scope for this iteration; the link is shown in-app.

Vendor-side:
- `/invite/:token` — public landing. Validates token via an edge function, prompts the vendor to sign in or sign up. On auth success, the edge function binds their `auth.uid()` to the vendor row and marks the invitation `accepted`.
- After acceptance, vendor is redirected to `/questionnaire/:assessmentId`, which is the existing `QuestionnairePage` refactored to:
  - Load questions and any existing draft responses from the DB.
  - Autosave answers per question.
  - On submit: call `submit-assessment` edge function (see §4), then show the existing `RiskScoreResults` view using the persisted score.

TPRM-side review:
- `AssessmentsPage` reads from `assessments` joined with `vendors`, replacing mock data. Each card links to a read-only review view.

## 4. AI auto-summary per submitted assessment (Lovable AI)

- Edge function `submit-assessment`:
  1. Authenticates the caller, verifies they own the assessment.
  2. Loads the assessment's responses + questions.
  3. Runs the existing `riskScoring.ts` logic server-side (port the pure functions into the edge function) to compute `overall_score`, `risk_score`, `risk_level`, strengths/weaknesses/recommendations.
  4. Calls Lovable AI Gateway (`google/gemini-3-flash-preview`) with the score breakdown + strengths/weaknesses to produce a 3–5 sentence executive summary.
  5. Updates `assessments` with score fields, `ai_summary`, `submitted_at`, status `submitted`. Updates the parent `vendors.current_risk_*` fields.
  6. Returns the full result to the client.
- Handles 429 / 402 from the AI gateway and surfaces a toast in the UI.
- The existing AI Assistant chat page is left as-is for this iteration (chat is out of scope per the user's selection — only auto-summary was chosen).

## 5. Dashboard

- `Dashboard` reads live counts from the DB (total vendors, pending assessments, high-risk vendors, completed this month, average risk score, distribution by risk level) instead of `mockDashboardStats`.
- Recent vendors and pending assessments lists also come from the DB.

## 6. Out of scope (explicit)

- Real AI chat assistant on `/ai-assistant` — keeps current simulated responses.
- Email delivery of invitations — link is shown/copied in-app for now.
- PDF export of report.
- Magic-link auth for vendors — single email/password flow for everyone, as chosen.

## Technical details

- New routes: `/auth`, `/invite/:token`, `/questionnaire/:assessmentId` (the menu "Questionnaire" entry becomes a TPRM-only "My Drafts" or is hidden for non-vendors).
- Sidebar navigation filtered by role (vendors see only their assessment + profile; TPRM sees Dashboard, Vendors, Assessments, AI Assistant, Settings).
- New files (high level):
  - `src/contexts/AuthContext.tsx`, `src/hooks/useUserRole.ts`
  - `src/pages/AuthPage.tsx`, `src/pages/InviteAcceptPage.tsx`
  - `src/components/RequireAuth.tsx`, `src/components/RequireRole.tsx`
  - `src/components/vendors/AddVendorDialog.tsx`, `src/components/vendors/SendInvitationDialog.tsx`
  - `supabase/functions/accept-invitation/index.ts`
  - `supabase/functions/submit-assessment/index.ts` (with ported scoring logic)
- Migrations: enums, tables, RLS policies, `has_role()` function, signup trigger (first user → admin, others → vendor + profile row), seed `questions` from current mock list.
- Existing `riskScoring.ts` stays for the client UI display, but the authoritative computation moves to the edge function.
