import { STAT_PER90_LABELS } from './ratingEngine';
import { Alert, AlertRule, EnrichedPlayer } from './types';

/**
 * Evaluates active alert rules against the current player dataset.
 * In the pilot, this runs locally when the app opens and whenever rules change.
 */
export function evaluateAlerts(
  rules: AlertRule[],
  players: EnrichedPlayer[],
  existingAlerts: Alert[] = []
): Alert[] {
  const existingReadMap = new Map(existingAlerts.map((a) => [a.id, a]));
  const triggered: Alert[] = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;

    for (const p of players) {
      if (rule.league_id && p.league.id !== rule.league_id) continue;

      const actualValue = p.per90[rule.stat];
      const matches =
        rule.operator === 'above'
          ? actualValue > rule.threshold
          : actualValue < rule.threshold;

      if (matches) {
        const alertId = `${rule.id}__${p.player.id}`;
        const prev = existingReadMap.get(alertId);

        triggered.push({
          id: alertId,
          rule_id: rule.id,
          player_id: p.player.id,
          player_name: p.player.name,
          league_name: p.league.name,
          stat: rule.stat,
          operator: rule.operator,
          threshold: rule.threshold,
          actual_value: Number(actualValue.toFixed(2)),
          triggered_at: prev?.triggered_at ?? rule.created_at,
          read: prev?.read ?? false,
        });
      }
    }
  }

  // Newest / unread alerts first, then highest actual value
  return triggered.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    const timeDiff = new Date(b.triggered_at).getTime() - new Date(a.triggered_at).getTime();
    if (timeDiff !== 0) return timeDiff;
    return b.actual_value - a.actual_value;
  });
}

export function formatAlertMessage(alert: Alert): string {
  const statText = STAT_PER90_LABELS[alert.stat].toLowerCase();
  const dirText = alert.operator === 'above' ? 'above' : 'below';
  return `${alert.player_name}: ${statText} is now ${dirText} your ${alert.threshold.toFixed(2)} threshold.`;
}
