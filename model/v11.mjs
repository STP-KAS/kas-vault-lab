// Whitepaper v1.1 equation (2), read 9 Dec 2026.
// One price. Proven time is the new selected-parent gap, and it is at most one window.
// q moves toward the median and stays inside q*(1-L)^dt and q*(1+L)^dt.
// L is 0.25 per hour. This file does not replace the 9 Nov two-price rule in issues.mjs.

export const L_PER_HOUR = 0.25;
export const WINDOW_SECONDS = 600;

// Hours of new proven time. previousEnd and nextEnd are selected-parent times in seconds.
export function provenHours(previousEnd, nextEnd, windowSeconds = WINDOW_SECONDS) {
  if (!Number.isFinite(previousEnd) || !Number.isFinite(nextEnd) || nextEnd < previousEnd) {
    throw new Error("bad span");
  }
  if (!Number.isFinite(windowSeconds) || windowSeconds < 0) throw new Error("bad window");
  return Math.min(nextEnd - previousEnd, windowSeconds) / 3600;
}

// Equation (2). dtHours is proven time, not wall time and not a count of blocks.
export function stepQuote(q, median, dtHours, lPerHour = L_PER_HOUR) {
  if (!Number.isFinite(q) || q <= 0) throw new Error("bad quote");
  if (!Number.isFinite(median) || median <= 0) throw new Error("bad median");
  if (!Number.isFinite(dtHours) || dtHours < 0) throw new Error("bad hours");
  if (!Number.isFinite(lPerHour) || lPerHour < 0 || lPerHour >= 1) throw new Error("bad cap");
  const down = q * (1 - lPerHour) ** dtHours;
  const up = q * (1 + lPerHour) ** dtHours;
  return Math.min(Math.max(median, down), up);
}

// Hours until q*factor^h reaches target, when the median stays beyond the bound.
export function hoursUntil(q, target, up) {
  if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(target) || target <= 0) throw new Error("bad target");
  const base = up ? 1 + L_PER_HOUR : 1 - L_PER_HOUR;
  if (up && target < q) throw new Error("bad target");
  if (!up && target > q) throw new Error("bad target");
  return Math.log(target / q) / Math.log(base);
}

// One window of ω seconds, quoted as a percent move from q when the median is beyond the bound.
export function windowMovePct(windowSeconds = WINDOW_SECONDS) {
  const dt = windowSeconds / 3600;
  const up = (1 + L_PER_HOUR) ** dt - 1;
  const down = 1 - (1 - L_PER_HOUR) ** dt;
  return {
    upPct: Math.round(up * 10000) / 100,
    downPct: Math.round(down * 10000) / 100,
  };
}

// Minute updates. medianAt(minute) is the vote median during that minute.
// The returned row is the quote at the end of minute `minute`, starting from minute 1.
export function runMinutes(q0, minutes, medianAt) {
  if (!Number.isFinite(q0) || q0 <= 0) throw new Error("bad quote");
  if (!Number.isInteger(minutes) || minutes < 1) throw new Error("bad minutes");
  let q = q0;
  const rows = [];
  for (let minute = 1; minute <= minutes; minute += 1) {
    q = stepQuote(q, medianAt(minute), 1 / 60);
    rows.push(q);
  }
  return rows;
}

// The page crash: median 100 for the first hour, 40 for the next four hours, then 100.
// minute 1 is the first minute. Hour h is the quote at minute h*60.
export function crashMedian(minute) {
  // Minute 1 is the first minute after the median has fallen to 40.
  // The median stays there for four hours, then it is 100 again.
  if (minute <= 240) return 40;
  return 100;
}

export function crashAtHour(hour) {
  if (!Number.isInteger(hour) || hour < 0) throw new Error("bad hour");
  if (hour === 0) return 100;
  const rows = runMinutes(100, hour * 60, crashMedian);
  return rows[rows.length - 1];
}

// Lower median, the same index the lab already uses: floor((n-1)/2) of the sorted votes.
export function lowerMedian(votes) {
  if (!Array.isArray(votes) || votes.length === 0) throw new Error("bad votes");
  const sorted = [...votes].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

// `lowCount` votes at `lowPrice`, then `highCount` at `highPrice`.
// An even split keeps the lower price. One extra high vote flips that tie.
// Three high votes against 3000 low votes do not.
export function splitMedian(lowCount, highCount, lowPrice, highPrice) {
  if (!Number.isInteger(lowCount) || !Number.isInteger(highCount) || lowCount < 0 || highCount < 0) {
    throw new Error("bad split");
  }
  if (lowCount + highCount === 0) throw new Error("bad split");
  const votes = [];
  for (let i = 0; i < lowCount; i += 1) votes.push(lowPrice);
  for (let i = 0; i < highCount; i += 1) votes.push(highPrice);
  return lowerMedian(votes);
}
