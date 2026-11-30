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

## Conversation history implementation

- [x] Add separate `nova_conversations` and `nova_messages` tables with per-user RLS.
- [x] Migrate existing history into a `Previous NOVA Chat` conversation for each existing user; retain the legacy table unchanged.
- [x] Add server-side caps: 20 conversations per user, 100 messages per conversation, and 12,000 characters per message.
- [x] Add the conversation list, new-chat flow, open/delete actions and per-message persistence in the testing frontend.
- [x] Reset in-memory conversation state on account switch.
- [x] Verify existing migration produced 2 conversations and 30 messages, with no sequence-order mismatches.
- [x] Public testing site smoke check: page loads, NOVA entry point is visible, and no visible runtime/console errors were reported.

## Still requires live verification

- [ ] Open the testing deployment and confirm the conversation list renders for both existing accounts.
- [ ] Send a new prompt, refresh, reopen the chat and verify both messages persist.
- [ ] Create a second topic, switch between conversations, and delete a test conversation.
- [x] Verify database-side 20-conversation and 100-message limits with temporary test data; rejected over-limit inserts and confirmed all temporary test rows were removed.
- [ ] Verify the same limits through authenticated user sessions.
- [ ] Verify account switching cannot expose the previous account's chat list or messages.
- [ ] Test Hindi (Devanagari), Hinglish and English responses.
- [ ] Test a multi-step SSC CHSL question, a calculation, a follow-up and a timetable with internally consistent durations.
- [ ] Verify regular-user 20/day quota and configured owner unlimited quota through real authenticated sessions.
- [ ] Test provider timeout, rate-limit and invalid-session error handling.
- [x] Public testing deployment smoke check passed on browser: dashboard and NOVA entry point visible.
- [ ] Verify the testing deployment on an actual mobile browser.

## Deployment boundary

- [x] Owner approved updating the shared Supabase backend.
- [x] Edge Function `nexora-ai` is active at version 12 with JWT verification enabled; admin bypass and regular-user quota checks are present in the deployed source.
- [x] The additive conversation-history migration is applied to the shared Supabase project.
- [ ] The `testing` frontend is still awaiting authenticated end-to-end checks; do not treat the AI as fully frozen until these pass.

The testing and production frontends share this Supabase project, so the Edge Function and database schema changes apply to both. No frontend deployment to production was performed.

## Freeze rule

After the live checks pass, freeze NOVA for three months. Only security issues, data-loss risks, crashes or critical regressions should reopen it during the freeze.
