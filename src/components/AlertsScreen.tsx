import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { formatAlertMessage } from '../core/alertsEngine';
import { STAT_PER90_LABELS } from '../core/ratingEngine';
import { Alert, AlertOperator, AlertRule, League, StatKey } from '../core/types';

interface AlertsScreenProps {
  alerts: Alert[];
  rules: AlertRule[];
  leagues: League[];
  onToggleRule: (ruleId: string) => void;
  onCreateRule: (rule: Omit<AlertRule, 'id' | 'created_at' | 'enabled'>) => void;
  onDeleteRule: (ruleId: string) => void;
  onMarkAllRead: () => void;
  onSelectPlayer: (playerId: string) => void;
}

const STAT_OPTIONS: StatKey[] = ['goals', 'shots', 'touches_in_box', 'key_passes'];

export const AlertsScreen: React.FC<AlertsScreenProps> = ({
  alerts,
  rules,
  leagues,
  onToggleRule,
  onCreateRule,
  onDeleteRule,
  onMarkAllRead,
  onSelectPlayer,
}) => {
  const [newRuleOpen, setNewRuleOpen] = useState(false);
  const [stat, setStat] = useState<StatKey>('goals');
  const [operator, setOperator] = useState<AlertOperator>('above');
  const [threshold, setThreshold] = useState('0.50');
  const [leagueId, setLeagueId] = useState<string>('all');
  const [formError, setFormError] = useState('');

  const leagueMap = new Map(leagues.map((l) => [l.id, l.name]));
  const unreadCount = alerts.filter((a) => !a.read).length;

  const handleSubmitRule = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(threshold);
    if (!Number.isFinite(num) || num < 0) {
      setFormError('Enter a valid threshold number (0 or higher).');
      return;
    }
    onCreateRule({
      stat,
      operator,
      threshold: num,
      league_id: leagueId === 'all' ? null : leagueId,
    });
    setFormError('');
    setNewRuleOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Sub-header */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#A9B6C8]">Checked when the app opens</span>
        <button
          type="button"
          onClick={() => setNewRuleOpen(true)}
          aria-label="Create new alert rule"
          className="min-h-[44px] px-3.5 rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#3DDBA0]/90 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New rule</span>
        </button>
      </div>

      {/* Triggered Alerts Section */}
      <section aria-label="Triggered alerts" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F2F5F9] tabular-nums">
            Triggered alerts ({alerts.length})
          </h2>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              aria-label="Mark all alerts as read"
              className="min-h-[40px] px-2 text-xs font-medium text-[#7AA7FF] hover:underline cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>

        {alerts.length === 0 ? (
          <div className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-6 text-center">
            <p className="text-sm font-medium text-[#F2F5F9]">No active alerts triggered.</p>
            <p className="text-xs text-[#A9B6C8] mt-1">
              Turn on a rule below or add a new threshold to track player output.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {alerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => onSelectPlayer(alert.player_id)}
                aria-label={`${formatAlertMessage(alert)} Actual ${alert.actual_value.toFixed(2)} per 90. Open player profile.`}
                className={`w-full p-4 rounded-[12px] bg-[#17263D] border text-left transition-colors cursor-pointer ${
                  alert.read
                    ? 'border-[#26364F] opacity-85 hover:border-[#3DDBA0]/50'
                    : 'border-[#3DDBA0]/60 hover:border-[#3DDBA0]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-[#3DDBA0] tabular-nums">
                    Actual: {alert.actual_value.toFixed(2)} per 90
                  </span>
                  <span className="text-[#A9B6C8]">
                    {alert.read ? 'Read' : 'New'} · {alert.league_name}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#F2F5F9] leading-snug">
                  {formatAlertMessage(alert)}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Alert Rules Section */}
      <section aria-label="Your alert rules" className="space-y-3">
        <h2 className="text-sm font-semibold text-[#F2F5F9] tabular-nums">
          Your alert rules ({rules.length})
        </h2>

        <div className="space-y-2.5">
          {rules.map((rule) => {
            const leagueLabel = rule.league_id ? leagueMap.get(rule.league_id) ?? 'Selected league' : 'All leagues';
            return (
              <div
                key={rule.id}
                className="bg-[#17263D] border border-[#26364F] rounded-[12px] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F2F5F9] tabular-nums">
                    {STAT_PER90_LABELS[rule.stat]} {rule.operator} {rule.threshold.toFixed(2)}
                  </div>
                  <div className="text-xs text-[#A9B6C8] mt-0.5">{leagueLabel}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.enabled}
                    aria-label={`Toggle rule ${STAT_PER90_LABELS[rule.stat]} ${rule.operator} ${rule.threshold}`}
                    onClick={() => onToggleRule(rule.id)}
                    className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer flex items-center ${
                      rule.enabled ? 'bg-[#3DDBA0] justify-end' : 'bg-[#0F1B2D] border border-[#26364F] justify-start'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full transition-transform ${
                        rule.enabled ? 'bg-[#0F1B2D]' : 'bg-[#A9B6C8]'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    aria-label={`Delete rule ${STAT_PER90_LABELS[rule.stat]} ${rule.operator} ${rule.threshold}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[10px] text-[#A9B6C8] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* New Alert Rule Modal */}
      {newRuleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new stat alert rule"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitRule}
            className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#F2F5F9]">New alert rule</h3>
              <button
                type="button"
                onClick={() => setNewRuleOpen(false)}
                aria-label="Close new rule modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#A9B6C8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="rule-stat" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                Statistic (per 90 minutes)
              </label>
              <select
                id="rule-stat"
                value={stat}
                onChange={(e) => setStat(e.target.value as StatKey)}
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              >
                {STAT_OPTIONS.map((key) => (
                  <option key={key} value={key}>
                    {STAT_PER90_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rule-op" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                  Condition
                </label>
                <select
                  id="rule-op"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as AlertOperator)}
                  className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
                >
                  <option value="above">Above</option>
                  <option value="below">Below</option>
                </select>
              </div>

              <div>
                <label htmlFor="rule-threshold" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                  Threshold
                </label>
                <input
                  id="rule-threshold"
                  type="number"
                  step="0.05"
                  min="0"
                  value={threshold}
                  onChange={(e) => {
                    setThreshold(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] tabular-nums focus:outline-none focus:border-[#3DDBA0]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rule-league" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                League (optional)
              </label>
              <select
                id="rule-league"
                value={leagueId}
                onChange={(e) => setLeagueId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              >
                <option value="all">All leagues</option>
                {leagues.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            {formError && (
              <p role="alert" className="text-xs text-rose-400">
                {formError}
              </p>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setNewRuleOpen(false)}
                className="flex-1 min-h-[48px] rounded-[10px] border border-[#26364F] text-sm font-medium text-[#A9B6C8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-sm font-semibold cursor-pointer"
              >
                Save rule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
