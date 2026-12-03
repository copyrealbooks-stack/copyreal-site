# COPY REAL — DIGITAL DIRECT STORE LAUNCH CONTROL

Updated: 3 December 2026
Website: https://copyreal.com/store/

## Published components
- /store/ — direct digital pricing catalogue
- /assets/direct-storefront.js — pricing panels on book and audiobook details and site navigation
- /api/direct-store — authoritative USD prices; readiness and gated Stripe Checkout
- /api/direct-download — verifies a paid Stripe Checkout Session before retrieving from a PRIVATE Cloudflare R2 bucket
- /store/thanks/ — shows download links only for verified paid sessions
- /functions/_shared/direct-catalogue.js — approved price tiers, SKU and edition metadata

## Pricing policy
- Public-domain EPUB: US$0.99, except substantial illustrated editions US$1.99.
- Original EPUB: US$0.99 / $1.99 / $2.99, based on category, release age and length.
- Educational/practical nonfiction, acting handbooks, monologue collections: US$0.99.
- Audiobook: digital voice $3.99; Pure Narration $4.99; Cinematic $6.99; premium long edition $8.99.
- Bundles MUST cost less than the individual components combined. What Is Happening Now: EPUB 0.99, digital audio 3.99, both 3.99.
- The free 2026 Schools Edition of What Is Happening Now remains a public, free download and must NEVER be turned into a paid SKU.
- No blanket claims about retailer percentage savings without dated, title-and-format-specific comparisons.

## Verified data / source inventory
The site contains catalogue entries for 41 EPUBs and 13 audiobook categories. This is a pricing catalogue, not evidence that every digital master is approved for sale.

Existing local EPUB examples checked on the Copy Real computer:
- B:\Books\Completed Books\What IS Happening Now\EPUB\What Is Happening Now_2026_KINDLE.epub (368075 bytes)
- B:\Books\Completed Books\42\EPUB\42.epub (347679 bytes)
- B:\Books\Completed Books\Hooked\EPUB\Hooked Sri Das.epub (1693375 bytes)
- B:\Books\Completed Books\TTM\EPUB\The Time Machine Compendium.epub (19973107 bytes)
- B:\Books\Classics\Futility\EPUB\Futility - Illustrated Edition - Titled.epub (26114866 bytes)

These are SOURCE FILES ONLY. Their current edition/rights/QA status has to be confirmed, and they have NOT been uploaded to protected fulfilment storage by this change. Never serve commercial masters from the publicly accessible GitHub repository or a public Google Drive link.

## Required before enabling payment

1. Create an R2 bucket with NO public access for paid editions.
2. Configure a Cloudflare Pages R2 binding named STORE_FILES on the production project.
3. Upload only *approved* final EPUB/ZIP editions using the key mapping from functions/_shared/direct-catalogue.js:
   - epub/<book-slug>.epub
   - audio/<audio-slug>-digital.zip
   - audio/<audio-slug>-pn.zip
   - audio/<audio-slug>-cfx.zip
   All file names and audiobook metadata must be checked, and ZIP contents must be playable.
4. Configure STRIPE_SECRET_KEY as a Cloudflare Pages SECRET, never as code, GitHub Actions output, or a public environment variable.
5. Resolve the tax collection treatment for the connected Copy Real Stripe account. On 3 Dec the Stripe Tax Settings read returned: "Stripe Tax isn't yet supported for your country." It is not safe to assume no sales tax/VAT/GST obligations. Do not enable STORE_TAX_CONFIRMED until tax position and inclusive/exclusive pricing are agreed.
6. Verify territory-by-territory legal clearance for public-domain/third-party-rights editions. Their rights flag is "review" and Checkout is blocked by default. For any approved restricted SKU, enter its allowed countries in STORE_RIGHTS_BY_SKU_JSON keyed by exact SKU; then set STORE_RIGHTS_APPROVED=yes. A single global worldwide public-domain permission is prohibited.
7. Confirm the retailer listing and author/narrator metadata against the master production register. At least the site catalogue descriptions of "The Boy They Wouldn't Name" and "Darkness & Dawn" need editorial metadata review before direct sale.
8. Validate the audiobook classification: What Is Happening Now retained through INaudio was DIGITAL VOICE narration (metadata "Digital Voice Chas Burns E"). Do not advertise that specific rendition as a human performance.
9. Verify Stripe payment receipts, website contact address and customer service process for expired download links; provide a clear digital-goods refund/returns policy.
10. Carry out end-to-end tests: correct territory -> checkout -> actual settled payment -> success page -> EPUB opens in reader -> audiobook ZIP extracts and plays -> expired/unpaid/tampered session cannot access files -> refund/access handling.
11. ONLY then set production Cloudflare Pages environment variables:
    - STORE_TAX_CONFIRMED=yes
    - STORE_SALES_ENABLED=yes
    - STORE_STRIPE_AUTOMATIC_TAX=yes only if correctly registered/configured, otherwise leave unset pending the adopted manual tax strategy.
    *STRIPE_SECRET_KEY is always secret.*

## Live verification at publication
- GET https://copyreal.com/store/ => HTTP 200.
- GET https://copyreal.com/api/direct-store?catalogue=all => HTTP 200, 41 EPUB catalogue entries, 13 audiobook entries.
- What Is Happening Now offers: 99 / 399 / 399 cents, all correctly unavailable pending fulfilment activation.
- POST Checkout request for that EPUB returned HTTP 409, correctly preventing payment when direct delivery is not enabled.

## Operational cautions
- Direct-download pricing is not proof of active retailer availability, and should not be described as a verified fraction of any specific marketplace price until sampled.
- Payment verification uses Stripe's server API and a session identifier as the download bearer. Do not send session IDs in analytics logs.
- Download links expire after 30 days; customer support must be able to reissue access.
- Source manuscripts, audio projects, KDP masters and approved publicity must not be modified to fulfil this store build.

## 3 December follow-up — staging and verification

- Local staging directory on authorised Copy Real computer: `B:\\Books\\Copy Real Digital Store\\R2_STAGING`.
- Prepared EPUB staging copies: `epub/42.epub`, `epub/hooked.epub`, `epub/what-is-happening-now.epub` (original manuscripts and KDP EPUBs untouched).
- The What Is Happening Now direct-sale EPUB copy was metadata-corrected to identify the full title, without altering its contents or the original KDP source.
- Prepared Frankenstein download ZIPs: `audio/frankenstein-cfx.zip` (31 numbered MP3 tracks) and `audio/frankenstein-pn.zip` (31 numbered MP3 tracks). The original PN ZIP contained an extra unnumbered preface and marketing sample; both were removed ONLY from the staging copy.
- `/api/direct-store?slug=frankenstein&kind=audio` returns 1.99 EPUB / 4.99 PN / 6.99 CFX, as planned; all buttons correctly remain disabled pending activation.
- `/api/direct-download` returns HTTP 403 for an invalid paid-session ID.
- Cloudflare dashboard currently requires user sign-in. No Cloudflare R2 bucket/binding or environment secret was set in this session. The checkout remains non-chargeable.
- Connected Stripe account is registered in Thailand (TH), with payment charges enabled; Stripe Tax setup request returns unsupported country. VAT/GST strategy must be settled before enabling sales.
- Spotify Frankenstein page updated with the two verified direct show links. This storefront work does not modify the Spotify or Authors Republic distribution settings.
