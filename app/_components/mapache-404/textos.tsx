// Textos del papelito y de la burbuja, en Bangers. Son iguales en las dos escenas.
// Van en SVG para que escalen con la ilustración; el texto para lectores de pantalla
// está aparte, en un span .sr-only.

export function TextoPapelito() {
  return (
    <svg className="note-label" viewBox="0 0 300 100" aria-hidden="true">
      <text x="150" y="51" textAnchor="middle" dominantBaseline="central" fontSize="34" fill="#372419">
        VOLVER AL INICIO
      </text>
    </svg>
  );
}

export function TextoBurbuja() {
  return (
    <svg className="bubble-lettering" viewBox="0 0 100 39.99" aria-hidden="true">
      <g textAnchor="middle" dominantBaseline="central" fontSize="7.6" fill="#412b23">
        <text x="59.6" y="12.9">
          EN MI COMPUTADOR
        </text>
        <text x="59.6" y="21.1">
          SÍ FUNCIONABA…
        </text>
      </g>
    </svg>
  );
}
