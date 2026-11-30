# NOVA AI — verification and freeze checklist

Branch: `testing`  
AI Edge Function: `nexora-ai`  
Model: `openai/gpt-oss-20b`

## Implemented in the testing branch

- [x] Version the current Edge Function source in `supabase/functions/nexora-ai/index.ts`.
- [x] Resolve administrator access from the server-controlled `nexora_admins` table; admin requests bypass the daily quota.
- [x] Keep the atomic 20-requests-per-India-day quota for regular users.
- [x] Keep the Edge Function JWT verification setting enabled in the currently deployed function configuration.
- [x] Add a prompt rule to keep study schedule time slots, activity durations, breaks and total time consistent.
- [x] Scope NOVA chat-history reads to the authenticated user ID.
- [x] Clear in-memory NOVA messages when the authenticated account changes.
- [x] Require chat history to load before sending a new message or saving the conversation.

## Still requires live verification

- [ ] Deploy the staged Edge Function and test an ordinary account's quota behavior.
- [ ] Verify the configured owner account receives unlimited quota.
- [ ] Test Hindi (Devanagari), Hinglish and English responses.
- [ ] Test a multi-step SSC CHSL question, a calculation, a follow-up and a timetable with internally consistent durations.
- [ ] Verify chat history survives refresh and remains isolated when switching accounts.
- [ ] Test provider timeout, rate-limit and invalid-session error handling.
- [ ] Verify the testing deployment on an actual mobile browser.

## Deployment boundary

The current NEXORA testing and production frontends use the same Supabase project. Deploying `nexora-ai` to that project replaces the live Edge Function for both frontends. Do not deploy the staged function until the owner explicitly approves that shared-backend change or a separate safe testing backend is available.

## Freeze rule

After the live checks pass, freeze NOVA for three months. Only security issues, data-loss risks, crashes or critical regressions should reopen it during the freeze.
