import React from 'react';

interface SparklineProps {
  data?: number[];
  width?: number;
  height?: number;
  riskScore: number;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data = [40, 42, 45, 50, 55, 60],
  width = 68,
  height = 24,
  riskScore,
}) => {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data, 0);
  const max = Math.max(...data, 100);
  const range = max - min || 1;

  const padding = 2;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  const points = data.map((val, idx) => {
    const x = padding + (idx / (data.length - 1)) * usableWidth;
    const y = height - padding - ((val - min) / range) * usableHeight;
    return { x, y, val };
  });

  const pathD = points.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  // Color scheme based on current risk score
  const strokeColor =
    riskScore >= 65 ? '#dc2626' : riskScore >= 35 ? '#d97706' : '#059669';
  const fillGradientId = `spark-grad-${riskScore >= 65 ? 'high' : riskScore >= 35 ? 'med' : 'low'}-${Math.round(points[0].y)}`;

  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];
  const delta = lastPoint.val - firstPoint.val;

  return (
    <div
      className="inline-flex items-center gap-1.5"
      title={`6-Week Risk History: ${data.join(' → ')} (${delta > 0 ? `+${delta}` : delta} pts)`}
    >
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Fill Area */}
        <path d={areaD} fill={`url(#${fillGradientId})`} />

        {/* Trend Line */}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Last Point Marker */}
        <circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="2.5"
          fill={strokeColor}
          stroke="#ffffff"
          strokeWidth="1"
        />
      </svg>
      <span className="text-[10px] font-mono font-bold text-slate-400">
        {delta > 0 ? `+${delta}` : delta}
      </span>
    </div>
  );
};
