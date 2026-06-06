# Expense Tracker

AI-powered expense tracker that supports manual entry and automatic receipt scanning via Google Gemini.

## Setup

```bash
npm install
cp .env.example .env
# Add your Gemini API key to .env
npm run dev
# Open http://localhost:3000
```

## Configuration

Add your Gemini API key to `.env`:
```
GEMINI_API_KEY=your_api_key_here
```

Get a key at https://aistudio.google.com/app/apikey

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI | Google Gemini 1.5 Flash |
| Storage | In-memory (no database) |

## Folder Structure

```
src/
  app/
    api/expenses/          # GET all, POST create
    api/expenses/[id]/     # GET, PUT, DELETE
    api/expenses/[id]/receipt-items/  # GET line items
    api/receipts/extract/  # POST - Gemini OCR
    api/receipts/[id]/     # GET receipt metadata
    api/receipt-items/     # GET all items (for client search)
    page.tsx               # Single-page app
    layout.tsx
  components/
    ui/                    # Button, Modal, Input, Select, Textarea, Badge, Spinner, ConfirmDialog
    dashboard/             # DashboardSummary, SummaryCard, CategoryBreakdown
    filters/               # FilterBar
    expenses/              # ExpenseTable, ExpenseForm, AddExpenseModal, EditExpenseModal
    receipts/              # UploadReceiptModal, ReceiptReviewForm, ReceiptItemsDrawer
  domain/
    models/                # Expense, Receipt, ReceiptItem, ExtractedReceipt types
    repositories/          # IExpenseRepository interface
    services/              # ExpenseService, ReceiptService
  infrastructure/
    repositories/          # InMemoryExpenseRepository (HMR-safe singleton)
    gemini/                # geminiClient.ts (server-only)
  lib/
    repository.ts          # Singleton binding
    constants/categories.ts
    utils/formatters.ts
    validation/schemas.ts
  data/
    sample-data.ts         # Seed data loaded on server start
```

## In-Memory Storage

**Data resets every time the dev server restarts.** This is by design for this version.

The repository uses Node.js `global` variables to survive Next.js HMR hot-reloads within the same process:

```typescript
// global stores survive module re-evaluation during HMR
global.__expenseStore = global.__expenseStore ?? new Map();
```

On first start, `sample-data.ts` seeds 5 sample expenses and receipt items for the Harris Teeter entry.

## Database-Ready Architecture

The app is structured to swap in a database with minimal changes:

1. `IExpenseRepository` interface defines all storage operations
2. `InMemoryExpenseRepository` implements this interface using Maps
3. All services and API routes depend on the **interface**, not the implementation
4. `src/lib/repository.ts` is the single binding point

To add a database later:
```typescript
// 1. Create: src/infrastructure/repositories/PrismaExpenseRepository.ts
// 2. Change ONE line in src/lib/repository.ts:
export const repository = new PrismaExpenseRepository();
```

## Receipt Upload & Gemini Workflow

1. User uploads image (JPG/PNG/WEBP/PDF, max 8MB)
2. `POST /api/receipts/extract` validates the file
3. File sent to Gemini 1.5 Flash as base64 inline data
4. Gemini returns structured JSON matching `ExtractedReceipt`
5. User **reviews and edits** the extracted data in `ReceiptReviewForm`
6. On confirm: `POST /api/expenses` creates Expense + ReceiptItems
7. Receipt files are **not stored permanently** – preview available only during the browser session

## Features

- Dashboard with totals, transaction count, highest expense, and spending by category
- Manual expense entry with validation
- Receipt scanning with Gemini AI + user review before saving
- Edit and delete expenses with confirmation
- Search across merchant, description, notes, and receipt line items
- Filter by category, date range, and quick filters (Today / This Week / This Month)
- Responsive design (mobile and desktop)
- 5 seeded sample expenses on startup

## Future Improvements

- Add a database (PostgreSQL + Prisma or SQLite)
- Persist uploaded receipt images to disk or object storage
- Add user authentication
- Export expenses to CSV
- Recurring expense templates
- Budget tracking and alerts
