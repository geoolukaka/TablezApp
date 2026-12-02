import React, { useState } from 'react';
import { Profile, UserRole } from '../core/types';

interface OnboardingScreenProps {
  initialProfile?: Profile | null;
  onSave: (profile: Profile) => void;
  onCancel?: () => void;
}

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] = [
  {
    value: 'agent',
    label: 'Agent',
    description: 'Track undervalued clients and prospects across smaller leagues.',
  },
  {
    value: 'academy',
    label: 'Academy',
    description: 'Compare youth and emerging talent on one fair scale.',
  },
  {
    value: 'club',
    label: 'Club',
    description: 'Build shortlists and spot players ready for a step up.',
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialProfile,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [role, setRole] = useState<UserRole>(initialProfile?.role ?? 'agent');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name or organization to continue.');
      return;
    }
    onSave({
      name: trimmed,
      role,
      created_at: initialProfile?.created_at ?? new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#0F1B2D] text-[#F2F5F9] flex flex-col justify-center px-4 py-8">
      <div className="w-full max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-[10px] bg-[#17263D] border border-[#26364F] flex items-center justify-center font-bold text-xl text-[#3DDBA0]"
              aria-hidden="true"
            >
              T
            </div>
            <span className="text-xl font-bold tracking-tight text-[#F2F5F9]">Tablez</span>
          </div>
          <span className="text-xs font-medium text-[#A9B6C8]">Sample data</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#F2F5F9] mb-2">
          {initialProfile ? 'Update local profile' : 'Set up your Tablez profile'}
        </h1>
        <p className="text-sm text-[#A9B6C8] leading-relaxed mb-6">
          Offline scouting analytics for leagues that big data providers miss. Set up your local
          profile on this device.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-5"
        >
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-[#F2F5F9] mb-2"
            >
              Your name or organization
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Alex Mensah"
              aria-label="Your name or organization"
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-[#F2F5F9] placeholder-[#A9B6C8]/60 text-sm focus:outline-none focus:border-[#3DDBA0] focus-visible:ring-2 focus-visible:ring-[#3DDBA0]/40"
            />
            {error && (
              <p role="alert" className="mt-2 text-xs text-rose-400">
                {error}
              </p>
            )}
          </div>

          <fieldset>
            <legend className="block text-sm font-medium text-[#F2F5F9] mb-2.5">
              Your role
            </legend>
            <div className="space-y-2.5">
              {ROLE_OPTIONS.map((option) => {
                const selected = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    aria-pressed={selected}
                    aria-label={`Select role ${option.label}`}
                    className={`w-full min-h-[48px] text-left p-3.5 rounded-[12px] border transition-colors flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-[#3DDBA0]/10 border-[#3DDBA0] text-[#F2F5F9]'
                        : 'bg-[#0F1B2D]/60 border-[#26364F] text-[#F2F5F9] hover:border-[#3DDBA0]/50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{option.label}</div>
                      <div className="text-xs text-[#A9B6C8] mt-0.5 leading-relaxed">
                        {option.description}
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                        selected ? 'border-[#3DDBA0]' : 'border-[#A9B6C8]/50'
                      }`}
                      aria-hidden="true"
                    >
                      {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#3DDBA0]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="pt-1 flex flex-col gap-2.5">
            <button
              type="submit"
              aria-label="Start scouting"
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-[#3DDBA0] text-[#0F1B2D] font-semibold text-sm hover:bg-[#3DDBA0]/90 active:scale-[0.99] transition-all cursor-pointer"
            >
              {initialProfile ? 'Save profile' : 'Start scouting'}
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel profile update"
                className="w-full min-h-[48px] px-4 py-2.5 rounded-[12px] bg-transparent border border-[#26364F] text-[#A9B6C8] font-medium text-sm hover:text-[#F2F5F9] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <p className="text-center text-xs text-[#A9B6C8] mt-4">
          Stored locally on your device only. No server account or internet needed in this pilot.
        </p>
      </div>
    </div>
  );
};
