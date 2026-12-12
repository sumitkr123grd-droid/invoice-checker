# The Invoice That Almost Got Paid: Sumit

## The problem, in my words
A city council's accounts team retypes hundreds of supplier invoices a week into the payment system. Typos slip through, and last month one invoice was paid twice. They need a tool that reads an invoice into structured data a clerk can trust, and that clearly shows what is safe to approve and what needs a human look.

## Questions I asked (and the answers), and questions I'd still ask
Sent to SmartDocs through the challenge page:

1. What formats do invoices arrive in (digital PDFs, scans, phone photos)? Any non-English or handwritten ones?
2. What does the payment system need as input? Is there a fixed schema or required fields?
3. What does "safe to approve" mean to the clerks: a confidence threshold, arithmetic checks (line items, tax, total), or both?
4. Should the tool catch duplicates like last month's double payment? Against what history?
5. Can invoice data be sent to a third-party AI API, or must it stay in-house?
6. How many invoices does a clerk review per day, and would they rather see everything or only flagged ones?

Answers: <paste SmartDocs' reply here, or write: "No reply before I had to build, so I used the assumptions below.">

Questions I'd still ask: how supplier bank details are verified, whether purchase orders exist to match against, and who is allowed to override a flagged invoice.

## Assumptions I made
- Mostly digital PDFs plus some scans/photos, English, single currency per invoice.
- A third-party AI API is acceptable for a prototype; real use needs a data-handling review.
- "Safe to approve" = all required fields present, arithmetic checks pass, no duplicate, no low-confidence fields.
- Duplicate = same normalized vendor + invoice number among invoices approved in this browser.
- The tool never auto-approves; a clerk always clicks. Overriding a failed check needs confirmation and is logged.

## What I built and how to run it
Live app: https://invoice-checker-tau.vercel.app

A static page (`index.html`) plus one serverless function (`api/extract.js`) that sends the uploaded file to Google Gemini with a strict JSON schema. All trust decisions are made in plain code in the browser, not by the model.

How to run it:
1. Import the repo into Vercel (free Hobby plan).
2. Set environment variable `GEMINI_API_KEY` (free key from Google AI Studio).
3. Optional: set `MODEL`. I use `gemini-3.5-flash-lite`, because `gemini-2.5-flash` was no longer available to new users.
4. Deploy. Locally: `vercel dev`.

Design choices: the model is told to copy values exactly, never compute or guess, and to report confidence. The code then checks line qty × unit price = amount, line items = subtotal, subtotal + tax = total, dates, required fields, confidence below 80%, and duplicates. The banner shows "Safe to approve", "Check before approving" or "Needs a human look", and each problem field is tagged.

Known limits: duplicate history lives in localStorage (per browser, not shared between clerks); extracted fields cannot be edited; 3 MB file limit; multi-page PDFs not tested beyond a few pages; no login; confidence numbers are self-reported by the model; discounts are not modelled in the schema (see test 1).

## How I checked it works
| # | Invoice | Why it is tricky | What the tool got wrong / flagged | How I verified |
|---|---------|------------------|-----------------------------------|----------------|
| 1 | Burger King restaurant bill (PDF) | <confirm from the PDF: looks like an offer/discount line> | Line amount 135.45 did not match qty 1 × unit 209, nor subtotal 129.00. Tool flagged 2 problems and showed "Needs a human look". Total 135.45 matched 129.00 + 6.46 tax within rounding. | Compared every field with the PDF by eye; <write what the PDF shows> |
| 2 | <phone photo, skewed> | | | |
| 3 | <invoice with no tax shown> | | | |
| 4 | <invoice with a total I edited on purpose> | | | |
| 5 | <same invoice uploaded twice and approved> | | | |

## How I used AI tools
- Claude (Anthropic) helped me plan the approach and wrote the first version of the code (page, validation checks, serverless function) and the first draft of this README. It also guided me through the GitHub and Vercel setup.
- Google Gemini is the model inside the app that reads the invoices. I switched to it from Claude because it has a free tier.
- How I checked the output: I ran real invoices through the live app and compared each field with the original by eye. Problems I hit: the default model name was no longer available (fixed with the `MODEL` variable); <add others, e.g. the discount line misread in test 1>.
- An API key was accidentally visible in a photo, so I deleted it and created a new one.

## What I'd do next with more time
Editable fields, a discount/adjustment field in the schema, server-side history in a database, matching vendors against a supplier list and purchase orders, bank-detail change alerts, batch upload, and a labelled test set to measure accuracy.

## Demo: https://drive.google.com/file/d/1fZeTIixfs8uFjk2tTGc1glo3Ov7v5dQC/view?usp=drivesdk
