# MarketCleaner AI

MarketCleaner is a browser-based stock-data anomaly viewer. Load CSV or Excel data, inspect flagged prices, and export your results. The built-in sample data lets you try it without an upload.

## Run locally

With Node.js 22.12+ (22.x) or 24.x and npm:

```sh
npm ci
npm run dev
```

For a production bundle, run `npm run build`. To serve that bundle locally, run `npm run preview`. Excel import uses [SheetJS 0.20.3](https://docs.sheetjs.com/docs/getting-started/installation/frameworks/) from a versioned tarball with integrity recorded in the lockfile. The browser loads its bundled parser only when opening Excel files; the running app does not need the SheetJS CDN. Dependency installation still needs access to the package sources (or an npm cache).

## Scope

Outlier flags are a review aid, not a guarantee that data is clean or a reason to automatically discard rows. This repository is the maintained codebase for the cleaner.

## Daily input dates

CSV and Excel uploads are sorted oldest to newest before charting, comparing closes, or exporting. Use one row per trading date. Prefer `YYYY-MM-DD`; ISO timestamps use the calendar date written in the file, and slash-formatted dates are read as `YYYY/M/D` or `M/D/YYYY`. Native Excel date cells are also accepted. Missing, invalid, or duplicate dates stop the import so the app cannot silently use the wrong prior close.

Run the date regression tests with `node --test`.

## Try the missing-close regression fixture

Upload [fixtures/missing-close-and-real-drop.csv](fixtures/missing-close-and-real-drop.csv) with the default 10% move threshold, then reverse the data rows (keep the header first) and verify the same exports. To check Excel import too, save the same table as an Excel workbook (.xlsx or .xls), retaining the blank Close cell, and repeat:

- November 17: `Missing close`. The row stays visible and the Close cell stays blank in the exported CSV.
- November 16 → 17 and November 17 → 18: no returns are computed. The app does not compare November 16 directly with November 18.
- November 20: `Black Swan Drop (-20.6%)`. Both endpoints are valid, so the drop remains available for review.
- **Export with Flags (All Rows)** keeps all five rows and separates validation issues from outlier flags. **Export Unflagged Rows Only** deliberately excludes both kinds of flagged rows.
