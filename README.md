# The Invoice That Almost Got Paid: Sumit

## The problem, in my words
<2-3 sentences: clerks retype invoices, errors slip through, one was paid twice. They need extracted data they can trust, and a clear signal for what is safe to approve.>

## Questions I asked (and the answers), and questions I'd still ask
<Paste the message you sent to SmartDocs, plus any reply.>

## Assumptions I made
- Mostly digital PDFs plus some scans/photos, English, single currency per invoice.
- Third-party AI API is acceptable for a prototype; real use needs a data-handling review.
- "Safe to approve" = all required fields present, arithmetic checks pass, no duplicate, no low-confidence fields.
- Duplicate = same normalized vendor + invoice number among invoices approved in this browser.
- The tool never auto-approves; a clerk always clicks. Overriding a failed check needs confirmation and is logged.

## What I built and how to run it
Static page (`index.html`) + one serverless function (`api/extract.js`) that sends the file to Claude with a strict JSON schema. All trust decisions are made in plain code in the browser, not by the model.
1. `npm i -g vercel`, then `vercel` in this folder.
2. Set `ANTHROPIC_API_KEY` (Project Settings > Environment Variables). Optional: `MODEL`.
3. `vercel --prod`. Local: `vercel dev`.

Design choices: the model is told to copy values, never compute or guess, and to report confidence. Code then checks line qty × unit = amount, items = subtotal, subtotal + tax = total, dates, required fields, confidence < 80%, and duplicates.

Known limits: duplicate history lives in localStorage (per browser); no editing of extracted fields; 3 MB file limit (Vercel body cap); multi-page PDFs are read but not tested beyond a few pages; no auth; confidence numbers are self-reported by the model.

## How I checked it works
<Paste verification log table: invoice | messy because | tool got wrong | how I checked>
| # | Invoice | Why it is tricky | Result | How I verified |
|---|---------|------------------|--------|----------------|
| 1 | | clean digital PDF | | compared every field by eye |
| 2 | | phone photo, skewed | | |
| 3 | | tax missing / inclusive | | |
| 4 | | totals don't add up (edited on purpose) | | |
| 5 | | same invoice uploaded twice | | |

## How I used AI tools
Claude generated the first version of the code; I read all of it, ran it against the test invoices above, and fixed <what you changed>. The extraction model itself is Claude; its output is never trusted without the code checks.

## What I'd do next with more time
Editable fields, server-side history/database, matching vendors against a supplier list and POs, bank-detail change alerts, batch upload, a labelled test set to measure accuracy.

## Demo: <link to a 3-5 minute video>
