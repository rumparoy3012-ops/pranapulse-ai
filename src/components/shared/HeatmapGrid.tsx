import React from 'react';

interface HeatmapGridProps {
  values: number[]; // 24 values for 24 hours
  maxThreshold?: number;
  label: string;
}

export const HeatmapGrid: React.FC<HeatmapGridProps> = ({
  values,
  label,
}) => {
  const cellWidth = 14;
  const cellHeight = 24;
  const gap = 2;
  const totalWidth = 24 * (cellWidth + gap);
  const totalHeight = cellHeight + 16;

  const getColor = (val: number): string => {
    if (val <= 50) return '#16a34a'; // Safe green
    if (val <= 100) return '#eab308'; // Moderate yellow
    if (val <= 150) return '#f97316'; // Warning orange
    if (val <= 200) return '#dc2626'; // Red
    if (val <= 300) return '#7e22ce'; // Purple
    return '#881337'; // Hazardous maroon
  };

  const titleId = `heatmap-title-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const descId = `heatmap-desc-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <svg
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      width="100%"
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      style={{ display: 'block', maxWidth: '100%' }}
    >
      <title id={titleId}>{`${label} 24-Hour Heatmap`}</title>
      <desc id={descId}>{`Hourly air quality variation across 24 hours for ${label}`}</desc>
      {values.slice(0, 24).map((val, hour) => {
        const x = hour * (cellWidth + gap);
        const color = getColor(val);
        const isSolarWindow = hour >= 13 && hour <= 16;

        return (
          <g key={hour}>
            <rect
              x={x}
              y={0}
              width={cellWidth}
              height={cellHeight}
              rx={2}
              fill={color}
              stroke={isSolarWindow ? '#0f766e' : 'none'}
              strokeWidth={isSolarWindow ? 1.5 : 0}
            />
            {hour % 4 === 0 && (
              <text
                x={x + cellWidth / 2}
                y={cellHeight + 12}
                textAnchor="middle"
                fontSize="9"
                fill="var(--color-text-muted)"
              >
                {`${hour}h`}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
