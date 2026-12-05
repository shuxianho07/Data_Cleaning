// Daily market data uses the calendar date written in the source, not the
// browser's time zone. Validate dates explicitly rather than using Date.parse.
const isoDay = (year, month, day) => {
  if (year < 1000 || year > 9999) return null;
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() + 1 !== month || utc.getUTCDate() !== day) return null;
  return utc.toISOString().slice(0, 10);
};

export const normalizeTradingDate = (value) => {
  if (typeof value !== 'string') return null;
  const text = value.trim().replace(/^"(.*)"$/, '$1');
  // Date-only or ISO-style timestamp, preserving the written trading date.
  let match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/i.exec(text);
  if (match) return isoDay(+match[1], +match[2], +match[3]);
  match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text);
  if (match) return isoDay(+match[1], +match[2], +match[3]);
  // US-formatted text dates commonly exported from North American spreadsheets.
  match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (match) return isoDay(+match[3], +match[1], +match[2]);
  return null;
};

export const spreadsheetTradingDate = (value, parseSerial, date1904) => {
  if (typeof value !== 'number') return value;
  if (!Number.isFinite(value)) return null;
  const parts = parseSerial(value, { date1904 });
  return parts ? isoDay(parts.y, parts.m, parts.d) : null;
};

export const orderTradingRows = (rows) => {
  const seen = new Set();
  const dated = rows.map((row, index) => {
    const date = normalizeTradingDate(row.date);
    if (!date) throw new Error(`Missing or invalid date at data row ${index + 1}. Use YYYY-MM-DD (recommended), an ISO timestamp, or a recognized Excel date.`);
    if (seen.has(date)) throw new Error(`Duplicate trading date ${date}. Upload one row per trading date.`);
    seen.add(date);
    return { ...row, date };
  });
  return dated.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
};
