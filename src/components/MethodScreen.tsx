import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { League } from '../core/types';

interface MethodScreenProps {
  leagues: League[];
  onBack: () => void;
}

export const MethodScreen: React.FC<MethodScreenProps> = ({ leagues, onBack }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="min-h-[48px] px-3 -ml-2 rounded-[10px] flex items-center gap-2 text-sm font-medium text-[#A9B6C8] hover:text-[#F2F5F9] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <section className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-3">
        <h1 className="text-xl font-bold text-[#F2F5F9]">How league adjustment works</h1>
        <p className="text-sm text-[#A9B6C8] leading-relaxed">
          Raw goal or pass totals can mislead when comparing players in different countries. Scoring
          0.70 goals per 90 in a lower-strength league is different from scoring 0.70 goals per 90
          in a stronger division. Tablez puts players from every league onto one 0 to 10 scale in
          three plain steps.
        </p>
      </section>

      <section className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-4">
        <h2 className="text-base font-semibold text-[#F2F5F9]">Three calculation steps</h2>

        <div className="space-y-3 text-sm">
          <div className="p-3.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F]">
            <div className="font-semibold text-[#3DDBA0]">1. Convert stats to per-90</div>
            <p className="text-xs text-[#A9B6C8] mt-1 leading-relaxed">
              Every raw stat is divided by (minutes played / 90). This keeps players with 1,350
              minutes on the same footing as players with 2,100 minutes.
            </p>
          </div>

          <div className="p-3.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F]">
            <div className="font-semibold text-[#3DDBA0]">2. Rank within position and league</div>
            <p className="text-xs text-[#A9B6C8] mt-1 leading-relaxed">
              Each player is compared only against other players in the same position and same
              league using position-specific weights across goals, shots, touches in box, and key
              passes.
            </p>
          </div>

          <div className="p-3.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F]">
            <div className="font-semibold text-[#3DDBA0]">3. Scale by league strength factor</div>
            <p className="text-xs text-[#A9B6C8] mt-1 leading-relaxed">
              The within-league rank is multiplied by the league&apos;s strength factor (0.10 to
              1.00) and mapped to a 0.0 to 10.0 score. Per-90 comparison bars also multiply raw
              per-90 output by the league strength factor.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-3">
        <h2 className="text-base font-semibold text-[#F2F5F9]">Data used in this pilot</h2>
        <p className="text-xs text-[#A9B6C8] leading-relaxed">
          Season minutes played, goals, shots, touches in the box, and key passes for 60 fictional
          players across 3 fictional leagues (including one women&apos;s league).
        </p>

        <div className="divide-y divide-[#26364F] border border-[#26364F] rounded-[10px] bg-[#0F1B2D]">
          {leagues.map((league) => (
            <div
              key={league.id}
              className="px-3.5 py-3 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-semibold text-[#F2F5F9]">{league.name}</div>
                <div className="text-[#A9B6C8] mt-0.5">
                  {league.country} · {league.gender === 'women' ? "Women's league" : "Men's league"}
                </div>
              </div>
              <div className="font-bold text-[#7AA7FF] tabular-nums shrink-0">
                Factor {league.strength_factor.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-2">
        <h2 className="text-base font-semibold text-[#F2F5F9]">Limits of this pilot</h2>
        <ul className="text-xs text-[#A9B6C8] space-y-2 list-disc pl-4 leading-relaxed">
          <li>
            This pilot uses a placeholder formula stored in one isolated module so a full statistical
            model can replace it later.
          </li>
          <li>
            Defensive actions (tackles, interceptions, goalkeeper saves) and team possession style
            are not yet weighted in version 0.1.
          </li>
          <li>
            All players, clubs, and numbers currently shown are fictional sample data stored offline
            on your device.
          </li>
        </ul>
      </section>
    </div>
  );
};
