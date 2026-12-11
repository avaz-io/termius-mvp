// Go-now alert options. Price logic: 5,000 UZS ≈ 7 minutes of average pay.
export const ALERT_THRESHOLDS = [10, 15, 20, 30] as const;
export const DEFAULT_ALERT_THRESHOLD = 15;

/** Go-now alert price per visit (see CLAUDE.md). Nothing is charged in the pilot. */
export const ALERT_PRICE_UZS = 5000;
