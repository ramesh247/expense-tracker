# Decision Log – 2026-06-06 Initial Build

## What Was Built

A full-stack personal expense tracker (Expense Tracker) built with Next.js 16, TypeScript, and Tailwind CSS v4. The app supports manual expense entry and AI-powered receipt scanning using the Google Gemini API. All data is stored in application memory with no database dependency.

## Technical Decisions

### In-Memory Storage with Repository Pattern

**Decision:** Use Maps on the Node.js `global` object as the data store.

**Why:** The user explicitly requested no database for this version while keeping the architecture database-ready. Attaching stores to `global` (not module scope) ensures data survives Next.js HMR hot-reloads within the same process. A flag (`global.__seedDone`) prevents re-seeding on each reload.

**How to apply:** When adding a database later, implement `IExpenseRepository` and update the single binding in `src/lib/repository.ts`.

### Repository Abstraction

**Decision:** Define `IExpenseRepository` interface before any implementation.

**Why:** Decouples service layer and API routes from the concrete storage mechanism. All business logic reads and writes through the interface only. The in-memory implementation is a detail hidden behind this contract.

### Domain Model Structure

Three primary entities with clear ownership relationships:
- `Expense` is the central entity. It optionally references one `Receipt` via `receiptId`.
- `Receipt` stores metadata and the Gemini-extracted JSON (`extractedJson`). It does not reference `Expense` — the link is one-directional.
- `ReceiptItem` bridges receipt and expense via both `receiptId` and `expenseId`.

All timestamps are ISO 8601 strings. Dates are stored as `YYYY-MM-DD` strings to avoid timezone issues. When displaying, dates are parsed with `T00:00:00` appended to force local-time interpretation.

### Gemini API Integration

**Decision:** Call Gemini server-side only, in a Next.js Route Handler.

**Why:** The API key must never reach the browser. The `GEMINI_API_KEY` env var has no `NEXT_PUBLIC_` prefix. `import "server-only"` at the top of `geminiClient.ts` causes a build-time error if accidentally imported from a client component.

**Model:** `gemini-1.5-flash` – efficient for vision tasks, supports inline base64 image data.

**Output:** `responseMimeType: "application/json"` forces structured JSON output. The prompt includes the full `ExtractedReceipt` schema so Gemini knows the expected field names.

### User Review Before Saving

**Decision:** The extract endpoint returns extracted data for review; it does NOT save an expense automatically.

**Why:** OCR is imperfect. Amounts, dates, and merchant names may be misread. Requiring explicit confirmation before saving prevents incorrect data from silently entering the expense record. This also gives users the opportunity to correct line items and select the right category.

**Implementation:** The extract endpoint creates a `Receipt` record with `extractionStatus: "completed"` and returns `{receiptId, extractedData, previewUrl}`. The expense is only created when the user clicks "Confirm & Save" in `ReceiptReviewForm`.

### Single-Page Architecture

**Decision:** All UI in one `page.tsx` with `useReducer` for modal state.

**Why:** The app is small enough that a single-page approach avoids routing complexity. The `useReducer` state machine makes the modal flow explicit and easy to reason about. No external state library is needed.

### Client-Side Filtering

**Decision:** Fetch all expenses on mount, apply filters in the browser.

**Why:** The dataset is small (dozens of records), so client-side filtering is instant with no round-trip. An in-memory receipt items map enables searching line-item names without extra API calls per expense.

### Receipt File Handling

**Decision:** Convert uploaded files to base64 and store in the `Receipt.filePath` field as a data URI. Return the data URI in the extract response for browser-side preview.

**Why:** No file system writes are needed. The data URI serves as both the in-memory store and the preview source. The `filePath` field is named to match what a future database+storage implementation would use (a real file path or object storage URL).

**Limitation:** The preview URI is only available during the current browser session. After page reload, the receipt preview is unavailable (but receipt metadata and line items persist in memory until server restart).

### Tailwind CSS v4

**Decision:** Use Tailwind v4 with CSS-based configuration (`@import "tailwindcss"`).

**Why:** The Next.js scaffold was configured with v4. No `tailwind.config.ts` content array is needed – v4 auto-scans source files. Category badge colors use a static lookup object (full class strings) to prevent JIT purging of dynamically-constructed class names.

## Sample Data

Seeded on server start via `src/data/sample-data.ts`:
- 5 expenses across Groceries, Dining, Transportation, Utilities, Shopping
- 1 receipt with `extractionStatus: "completed"` linked to Harris Teeter
- 12 receipt line items for the Harris Teeter entry (used to test receipt items UI without calling Gemini)

## Security Considerations

- `GEMINI_API_KEY` is server-only (no `NEXT_PUBLIC_` prefix, `import "server-only"` guard)
- File type validated server-side before Gemini call (allowlist: JPEG, PNG, WEBP, PDF)
- File size validated server-side (max 8MB)
- No user-supplied filenames are used in filesystem paths (no path traversal risk)
- Error responses return user-friendly messages without stack traces or API internals
- `.env` is in `.gitignore`

## Assumptions

1. Single-user, no authentication required
2. USD currency assumed as default display format
3. Receipt files are temporary – no need to retrieve them after the current session
4. The Gemini API key provided in `.env` is valid; graceful error handling is shown if not
5. The `node:crypto` `randomUUID()` is available (Node.js 20+, confirmed by scaffold)
6. PDF receipts are supported by Gemini inline data API but preview is not shown in browser (image-only preview)

## Next Steps

1. **Database:** Implement `PrismaExpenseRepository` and update `src/lib/repository.ts`
2. **File Storage:** Store uploaded receipts to disk or S3; update `Receipt.filePath` and `storedFileName`
3. **Authentication:** Add NextAuth or Clerk for multi-user support
4. **CSV Export:** Add a server-side export endpoint using the repository interface
5. **Recurring Expenses:** Add `isRecurring` and `recurrenceRule` fields to the `Expense` model
6. **Budget Alerts:** Add per-category budget limits and alert when approaching the limit
