import React from 'react';

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  strokeColor?: string;
  label: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  width = 160,
  height = 42,
  strokeColor = '#0f766e',
  label,
}) => {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 4;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  const points = data
    .map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * usableWidth;
      const y = height - padding - ((val - min) / range) * usableHeight;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const titleId = `spark-title-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const descId = `spark-desc-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <svg
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', verticalAlign: 'middle' }}
    >
      <title id={titleId}>{`${label} Sparkline`}</title>
      <desc id={descId}>{`Historical trend for ${label}: min ${min}, max ${max}, current ${data[data.length - 1]}`}</desc>
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.length > 0 && (
        <circle
          cx={width - padding}
          cy={height - padding - ((data[data.length - 1] - min) / range) * usableHeight}
          r="3"
          fill={strokeColor}
        />
      )}
    </svg>
  );
};
