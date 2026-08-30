import React, { useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { ConfidenceLevel } from '../types';

interface ConfidenceBadgeProps {
  confidence?: ConfidenceLevel;
  missingFields?: string[];
  size?: 'sm' | 'md';
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  confidence = 'high',
  missingFields = [],
  size = 'sm',
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const isHigh = confidence === 'high';

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={`inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider transition-all cursor-help select-none ${
          isHigh
            ? 'bg-slate-100 text-slate-600 border border-slate-200/80 hover:bg-slate-200/60'
            : 'bg-amber-50 text-amber-700 border border-amber-300/80 hover:bg-amber-100'
        } ${size === 'sm' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'}`}
      >
        {isHigh ? (
          <ShieldCheck className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle className="w-2.5 h-2.5 text-amber-600 shrink-0" />
        )}
        <span>{isHigh ? 'High Confidence' : 'Partial Data'}</span>
      </div>

      {/* Interactive Tooltip Popover */}
      {showTooltip && (
        <div className="absolute right-0 bottom-full mb-1.5 z-50 w-56 p-2.5 bg-slate-900 text-white rounded-lg shadow-xl text-xs border border-slate-800 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center gap-1.5 font-bold pb-1 border-b border-slate-800 text-[11px]">
            {isHigh ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Complete Telemetry Stream</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-400">Partial Telemetry Signals</span>
              </>
            )}
          </div>

          <div className="pt-1.5 text-[11px] text-slate-300 leading-snug space-y-1">
            {isHigh ? (
              <p>
                All 6 core telemetry vectors (login activity, ticket severity, seat consumption, usage trajectory, renewal timeline, and survey sentiment) are fully synced.
              </p>
            ) : (
              <>
                <p className="text-amber-200 font-medium">
                  Missing key data signals:
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-slate-300 text-[10px]">
                  {missingFields.length > 0 ? (
                    missingFields.map((field, idx) => <li key={idx}>{field}</li>)
                  ) : (
                    <li>NPS Sentiment Survey</li>
                  )}
                </ul>
                <p className="text-[10px] text-slate-400 pt-0.5 italic">
                  AI analysis highlights uncertainty factors rather than guessing.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
