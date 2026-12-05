// Keep a missing or invalid close distinct from a genuine price.
export const normalizeClose = (raw) => {
  if (raw == null || (typeof raw === 'string' && raw.trim() === '')) {
    return { close: null, closeIssue: 'Missing close' };
  }
  const close = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
  if (!Number.isFinite(close) || close <= 0) {
    return { close: null, closeIssue: 'Invalid close (expected a positive number)' };
  }
  return { close, closeIssue: null };
};

// Parse CSV Text
export const parseCSV = (text) => {
  const lines = text.split('\n').filter(l => l.trim());
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"(.*)"$/, '$1').toLowerCase());
  const dateIndex = ['date', 'timestamp', 'time'].map(key => headers.indexOf(key)).find(index => index !== -1);
  // Respect an explicit Close column, even when that cell is blank.
  const closeIndex = headers.includes('close') ? headers.indexOf('close') : headers.indexOf('price');
  
  return lines.slice(1).map((line, index) => {
    const values = line.split(',');
    const entry = {};
    headers.forEach((h, i) => {
      const val = values[i]?.trim();
      if (h === 'date' || h === 'time' || h === 'timestamp') return;
      const num = parseFloat(val);
      entry[h] = isNaN(num) ? val : num;
    });
    // Normalization
    return {
      id: index, // unique id for React keys
      date: dateIndex === undefined ? undefined : values[dateIndex]?.trim(),
      open: entry.open || entry.price || 0,
      high: entry.high || entry.open || 0,
      low: entry.low || entry.open || 0,
      ...normalizeClose(closeIndex === -1 ? undefined : values[closeIndex]?.trim().replace(/^"(.*)"$/, '$1')),
      volume: entry.volume || 0,
      original: entry
    };
  });
};
