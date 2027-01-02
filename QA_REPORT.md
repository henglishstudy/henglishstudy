# P5 Reading integration – engineering verification

Source: V4.7 P4 project and original GAS backend; authoritative RC P5.1 workbook (9 sheets, 100 questions, 49 groups, 27 passage records).

## Passed
- All 100 workbook answer keys independently match the user-supplied key (101–200).
- Chromium on the production Vite build, with a mock classroom API and fixture data: TOEIC → Reading catalog, Actual Test start, answer and flag, cloud save, close/resume with unchanged deadline, P6/P7 navigation, two submission confirmations, raw score before review, saved question/filter, practice P6 selection, remembered session token unchanged. No uncaught page errors.
- Read-only fixture validation: 9 exact headers, 100 sequential questions 101–200, 30/16/54 by part, linked groups, directions and images.
- Mock Apps Script/Sheets: correct key gives 100/100; independent practice Part 6 gives 16/16; 100 finalized responses, duplicate submit has same receipt and does not duplicate responses; no submission edits.
- Answer-key release blocked before submission; another pupil cannot access an attempt. DRAFT unavailable to pupils, PRIVATE requires class or specific assignment entitlement.
- Save/reopen retains answers, flags and original deadline. Stale revision is not silently overwritten. Time expired scores last accepted answer snapshot (1/100 in test), ignores late answers.
- Teacher assignment pins mode/parts and version, grants only selected pupil; non-roster pupil denied; assigned pupil cannot start another attempt after submission. Report reads Reading scores. Bookmarks and analytics persist.
- Existing GAS source is byte-equivalent except one new dispatcher line and appended Reading module. Existing source/media/api/server files unchanged except the main registry integration and verification script (106 unchanged files).
- Production Vite build and npm test passed, including legacy LC template/media/CSS hashes, compatibility storage keys, bridge secret isolation/allowlist/redirect handling, lazy RC template, no test question strings/answer key, no RC workbook, GAS or maps in dist.

## Deployment limitations
Google Sheets, production Apps Script, Vercel and real student accounts were not accessed or modified. Mock verification is not a production load test. The P5 workbook holds questions/answers/images; explanation, paraphrase, evidence, and vocabulary cells remain empty until the teacher inputs them. A currently timed-out attempt is finalized on a relevant API request, not via a separate background trigger. Existing tokens remain under the existing expiry and revocation rules; browser storage is origin-specific.
