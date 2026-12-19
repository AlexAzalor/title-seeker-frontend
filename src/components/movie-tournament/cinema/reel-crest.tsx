export function ReelCrest() {
  return (
    <svg viewBox="-160 -52 320 80" fill="none" stroke="currentColor">
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M0 -50 5 -49 3 -25H0 M7 -25 12 -44 20 -41 13 -22 M17 -19 26 -34 33 -29 21 -14 M23 -10 38 -22 44 -14 25 -5" />
          <path
            d="M26 0H158L26 3M26 6H125L25 9M23 12H92L21 15"
            fill="currentColor"
            stroke="none"
          />
          <path d="M0 27H15L30 18H66" />
        </g>
      ))}
      <circle r="22" strokeWidth="2" />
      <circle r="3" fill="currentColor" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle
          key={i}
          transform={`rotate(${i * 72})`}
          cy="-13"
          r="5.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
