/**
 * Parses an LRC timestamped lyrics string into a sorted array of lyric lines.
 * Supports [mm:ss.xx], [mm:ss.xxx], [mm:ss], multiple timestamps per line,
 * and global [offset:+/-ms] tags.
 *
 * @param {string} lrcText
 * @returns {{ lines: Array<{ timeMs: number, text: string }>, offsetMs: number }}
 */
export function parseLrc(lrcText) {
  if (!lrcText || typeof lrcText !== 'string') {
    return { lines: [], offsetMs: 0 };
  }

  const rawLines = lrcText.split(/\r?\n/);
  const parsed = [];
  let offsetMs = 0;

  const timestampRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const offsetRegex = /^\[offset:([+-]?\d+)\]$/i;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const offsetMatch = trimmed.match(offsetRegex);
    if (offsetMatch) {
      offsetMs = parseInt(offsetMatch[1], 10) || 0;
      continue;
    }

    const timestamps = [];
    let match;
    timestampRegex.lastIndex = 0;

    while ((match = timestampRegex.exec(trimmed)) !== null) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const fracStr = match[3] || '0';
      // 2 digits = centiseconds (*10), 3 digits = milliseconds (*1), 1 digit = deciseconds (*100)
      const ms =
        fracStr.length === 1
          ? parseInt(fracStr, 10) * 100
          : fracStr.length === 2
          ? parseInt(fracStr, 10) * 10
          : parseInt(fracStr.slice(0, 3), 10);

      timestamps.push(minutes * 60 * 1000 + seconds * 1000 + ms);
    }

    if (timestamps.length === 0) continue;

    const text = trimmed.replace(timestampRegex, '').trim();
    for (const timeMs of timestamps) {
      parsed.push({ timeMs, text });
    }
  }

  parsed.sort((a, b) => a.timeMs - b.timeMs);

  // Apply LRC header offset if non-zero (positive offset means lyrics appear earlier)
  const lines = parsed.map((line) => ({
    timeMs: Math.max(0, line.timeMs - offsetMs),
    text: line.text || '♪',
  }));

  return { lines, offsetMs };
}

/**
 * Finds the active lyric line index for a given playback position using binary search.
 *
 * @param {Array<{ timeMs: number, text: string }>} lines
 * @param {number} currentTimeMs
 * @param {number} userOffsetMs - Positive shifts lyrics earlier (adds to currentTimeMs)
 * @returns {number} -1 if before the first line, otherwise the active index
 */
export function getActiveLineIndex(lines, currentTimeMs, userOffsetMs = 0) {
  if (!lines || lines.length === 0) return -1;

  const effectiveTime = currentTimeMs + userOffsetMs;
  if (effectiveTime < lines[0].timeMs) return -1;

  let low = 0;
  let high = lines.length - 1;
  let result = 0;

  while (low <= high) {
    const mid = (low + high) >> 1;
    if (lines[mid].timeMs <= effectiveTime) {
      result = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return result;
}

/**
 * Estimates the active word index within the currently active lyric line
 * by interpolating across the time window until the next line.
 *
 * @param {Array<{ timeMs: number, text: string }>} lines
 * @param {number} activeIndex
 * @param {number} currentTimeMs
 * @param {number} trackDurationMs
 * @param {number} userOffsetMs
 * @returns {number}
 */
export function getActiveWordIndex(
  lines,
  activeIndex,
  currentTimeMs,
  trackDurationMs = 0,
  userOffsetMs = 0
) {
  if (!lines || activeIndex < 0 || activeIndex >= lines.length) return -1;

  const line = lines[activeIndex];
  const words = line.text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return 0;

  const effectiveTime = currentTimeMs + userOffsetMs;
  const startMs = line.timeMs;
  const nextStartMs =
    activeIndex + 1 < lines.length
      ? lines[activeIndex + 1].timeMs
      : Math.max(startMs + 3200, trackDurationMs || startMs + 3200);

  // Singers typically finish a line faster than the full gap to the next line
  const rawGap = Math.max(400, nextStartMs - startMs);
  const sungSpanMs = Math.min(rawGap, Math.max(1100, words.length * 420));
  const elapsed = Math.max(0, effectiveTime - startMs);
  const progress = Math.min(0.999, elapsed / sungSpanMs);

  // Weight word durations by Unicode character length (+2 base) for natural cadence across all languages
  const weights = words.map((w) => Math.max(3, w.replace(/[^\p{L}\p{N}]/gu, '').length + 2));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const targetWeight = progress * totalWeight;

  let acc = 0;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i];
    if (targetWeight < acc) return i;
  }

  return words.length - 1;
}

/**
 * Formats milliseconds into m:ss string.
 * @param {number} ms
 * @returns {string}
 */
export function formatTime(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
