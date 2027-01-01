import React from 'react';
import { formatCleanDecimal } from '../utils/conversion';

interface MeasuringCupSvgProps {
  cups: number;
  tintHex: string;
  state: 'dry' | 'liquid' | 'solid' | 'viscous';
  standardShortLabel: string;
  volumeMl: number;
}

export const MeasuringCupSvg: React.FC<MeasuringCupSvgProps> = ({
  cups,
  tintHex,
  state,
  standardShortLabel,
  volumeMl,
}) => {
  const safeCups = Number.isFinite(cups) && cups > 0 ? cups : 0;
  const fullCups = Math.floor(safeCups);
  const remainder = safeCups === 0 ? 0 : safeCups > fullCups ? safeCups - fullCups : 1;
  const clampedFill = safeCups === 0 ? 0 : Math.min(1, Math.max(0.03, remainder));

  // SVG coordinate system for the calibrated measuring beaker
  const cupLeft = 46;
  const cupRight = 154;
  const cupTop = 26;
  const cupBottom = 178;
  const cupHeight = cupBottom - cupTop; // 152px represents 1 full cup
  const fillHeight = clampedFill * cupHeight;
  const fillY = cupBottom - fillHeight;

  const tickMarks = [
    { value: 1, label: '1', major: true },
    { value: 0.75, label: '¾', major: true },
    { value: 2 / 3, label: '⅔', major: false },
    { value: 0.5, label: '½', major: true },
    { value: 1 / 3, label: '⅓', major: false },
    { value: 0.25, label: '¼', major: true },
  ];

  // Subtle curved meniscus for liquids/viscous ingredients, gentle dome for dry ingredients
  const surfacePath =
    state === 'liquid'
      ? `M ${cupLeft + 2} ${fillY} Q ${(cupLeft + cupRight) / 2} ${fillY + 3.5} ${cupRight - 2} ${fillY}`
      : state === 'dry'
      ? `M ${cupLeft + 2} ${fillY + 1} Q ${(cupLeft + cupRight) / 2} ${Math.max(cupTop, fillY - 5)} ${cupRight - 2} ${fillY + 1}`
      : `M ${cupLeft + 2} ${fillY} L ${cupRight - 2} ${fillY}`;

  const fillAreaPath =
    state === 'liquid'
      ? `M ${cupLeft + 2} ${fillY} Q ${(cupLeft + cupRight) / 2} ${fillY + 3.5} ${cupRight - 2} ${fillY} L ${cupRight - 2} ${cupBottom - 2} L ${cupLeft + 2} ${cupBottom - 2} Z`
      : state === 'dry'
      ? `M ${cupLeft + 2} ${fillY + 1} Q ${(cupLeft + cupRight) / 2} ${Math.max(cupTop, fillY - 5)} ${cupRight - 2} ${fillY + 1} L ${cupRight - 2} ${cupBottom - 2} L ${cupLeft + 2} ${cupBottom - 2} Z`
      : `M ${cupLeft + 2} ${fillY} L ${cupRight - 2} ${fillY} L ${cupRight - 2} ${cupBottom - 2} L ${cupLeft + 2} ${cupBottom - 2} Z`;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 216 198"
        className="w-full max-w-[216px] h-auto select-none"
        role="img"
        aria-label={`Visual measuring cup showing ${formatCleanDecimal(safeCups, 2)} ${standardShortLabel}s`}
      >
        {/* Subtle handle */}
        <path
          d="M 154 46 C 186 46 192 66 192 100 C 192 134 182 146 154 146"
          fill="none"
          stroke="#CBD2CB"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 154 46 C 186 46 192 66 192 100 C 192 134 182 146 154 146"
          fill="none"
          stroke="#F7F8F7"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Glass interior background */}
        <rect
          x={cupLeft}
          y={cupTop}
          width={cupRight - cupLeft}
          height={cupHeight}
          rx="4"
          fill="#FAFBF9"
        />

        {/* Fill area with smooth transition */}
        {safeCups > 0 && (
          <g className="transition-all duration-300 ease-out">
            <path d={fillAreaPath} fill={tintHex} opacity="0.9" />
            <path d={surfacePath} fill="none" stroke="rgba(17,22,18,0.22)" strokeWidth="1.25" />
          </g>
        )}

        {/* Pour spout on top-left */}
        <path
          d={`M ${cupLeft} ${cupTop + 14} L ${cupLeft - 10} ${cupTop + 2} L ${cupLeft + 4} ${cupTop + 2}`}
          fill="#FAFBF9"
          stroke="#3E4740"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Main glass beaker outline */}
        <path
          d={`M ${cupLeft} ${cupTop + 14} L ${cupLeft} ${cupBottom - 6} Q ${cupLeft} ${cupBottom} ${cupLeft + 6} ${cupBottom} L ${cupRight - 6} ${cupBottom} Q ${cupRight} ${cupBottom} ${cupRight} ${cupBottom - 6} L ${cupRight} ${cupTop + 2}`}
          fill="none"
          stroke="#3E4740"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1={cupLeft + 4}
          y1={cupTop + 2}
          x2={cupRight}
          y2={cupTop + 2}
          stroke="#3E4740"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Graduated fractional tick marks (left side) */}
        {tickMarks.map((tick) => {
          const y = cupBottom - tick.value * cupHeight;
          const xStart = cupLeft + 4;
          const xEnd = tick.major ? cupLeft + 26 : cupLeft + 18;
          return (
            <g key={tick.label}>
              <line
                x1={xStart}
                y1={y}
                x2={xEnd}
                y2={y}
                stroke={tick.major ? '#111612' : '#667067'}
                strokeWidth={tick.major ? '1.35' : '1'}
              />
              <text
                x={cupLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="font-mono text-[11px]"
                fill={tick.major ? '#111612' : '#667067'}
                fontWeight={tick.major ? '600' : '400'}
              >
                {tick.label}
              </text>
            </g>
          );
        })}

        {/* Metric mL tick marks (right interior) */}
        {[0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = cupBottom - fraction * cupHeight;
          const mlValue = Math.round(volumeMl * fraction);
          return (
            <g key={fraction}>
              <line
                x1={cupRight - 14}
                y1={y}
                x2={cupRight - 4}
                y2={y}
                stroke="#434D45"
                strokeWidth="1"
                opacity="0.7"
              />
              <text
                x={cupRight - 18}
                y={y + 3.5}
                textAnchor="end"
                className="font-mono text-[9.5px]"
                fill="#434D45"
                opacity="0.85"
              >
                {mlValue}
              </text>
            </g>
          );
        })}

        {/* Right side mL legend */}
        <text
          x={cupRight - 18}
          y={cupTop + 13}
          textAnchor="end"
          className="font-mono text-[8.5px]"
          fill="#667067"
        >
          mL
        </text>

        {/* Bottom glass base reflection */}
        <line
          x1={cupLeft + 10}
          y1={cupBottom - 5}
          x2={cupRight - 10}
          y2={cupBottom - 5}
          stroke="rgba(17,22,18,0.12)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Overflow caption when quantity exceeds 1 cup */}
      <div className="mt-2 text-center text-xs text-ink-secondary tabular-nums">
        {safeCups === 0 ? (
          <span>Enter a value to fill measuring cup</span>
        ) : fullCups >= 1 && remainder > 0.01 ? (
          <span>
            <strong className="font-semibold text-ink">
              {fullCups} full {fullCups === 1 ? 'cup' : 'cups'}
            </strong>{' '}
            + shown partial cup ({formatCleanDecimal(remainder, 2)})
          </span>
        ) : (
          <span>
            Showing <strong className="font-semibold text-ink">{formatCleanDecimal(safeCups, 2)}</strong> of 1{' '}
            {standardShortLabel.toLowerCase()} ({Math.round(volumeMl)} mL)
          </span>
        )}
      </div>
    </div>
  );
};
