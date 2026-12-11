"use client";

import { Bangers } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties, type RefObject } from "react";

import { BRILLO_MOVIL, BRILLO_PC, LUCES_MOVIL, LUCES_PC, type Brillo, type Luz } from "./luces";
import { TextoBurbuja, TextoPapelito } from "./textos";
import { useEscena, type ConfigEscena } from "./use-escena";

import "./mapache-404.css";

// Letra de caricatura para los textos de la escena (papelito y burbuja).
const bangers = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-bangers" });

const ALT ="Un mapache agotado, con la cabeza apoyada en una pata, frente a su portátil.";

// La escena de PC conserva las coordenadas de la ilustración original (1672 × 941),
// que ocupa la franja central de la panorámica (1915 × 821).
const CONFIG_PC: ConfigEscena = {
  ojos: { x: 663, y: 305, w: 392, h: 100 },
  pupilas: [
    { x: 791, y: 343 },
    { x: 944, y: 340 },
  ],
  origen: { x: 264, y: 0, escala: 821 / 941 },
  miradaInicial: { dx: -23, dy: 9 },
  siguePuntero: true,
};

const CONFIG_MOVIL: ConfigEscena = {
  ojos: { x: 241, y: 728, w: 380, h: 93 },
  pupilas: [
    { x: 355, y: 774 },
    { x: 499, y: 773 },
  ],
  origen: { x: 0, y: 0, escala: 1 },
  miradaInicial: { dx: 1, dy: 10 },
  siguePuntero: false,
};

/**
 * Página 404: el mapache programador. Hay una escena horizontal para pantallas apaisadas
 * y otra vertical para celulares; el CSS muestra solo la que corresponde.
 */
export function Mapache404() {
  return (
    <main className={`mapache404 ${bangers.variable}`}>
      <EscenaPC />
      <EscenaMovil />
      <p className="sr-only">No encontramos la página que buscas.</p>
    </main>
  );
}

function useRefsEscena() {
  return {
    figura: useRef<HTMLElement>(null),
    escena: useRef<HTMLDivElement>(null),
    arte: useRef<HTMLImageElement>(null),
    canvas: useRef<HTMLCanvasElement>(null),
    burbuja: useRef<HTMLElement>(null),
    pantalla: useRef<SVGImageElement>(null),
  };
}

function EscenaPC() {
  const refs = useRefsEscena();
  useEscena(refs, CONFIG_PC);

  return (
    <figure ref={refs.figura} className="pc">
      <Image ref={refs.arte} className="panorama-art" src="/404/mapache-pc.webp" width={1915} height={821} unoptimized alt={ALT} />
      <div className="anchors">
        <div ref={refs.escena} className="scene">
          <canvas ref={refs.canvas} width={1672} height={941} aria-hidden="true" />
          <svg viewBox="0 0 1672 941" aria-hidden="true">
            <defs>
              <clipPath id="mapache404-pc-display">
                <path d="M72 322 L326 375 L413 647 L183 679Z" />
              </clipPath>
              <linearGradient id="mapache404-pc-glass" x1="0" y1="0" x2=".8" y2="1">
                <stop stopColor="#162d25" />
                <stop offset="1" stopColor="#091915" />
              </linearGradient>
              <filter id="mapache404-pc-warm-screen" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values=".13 .70 .15 0 0  .16 .56 .12 0 0  .11 .18 .15 0 0  0 0 0 1 0" />
              </filter>
            </defs>
            <g clipPath="url(#mapache404-pc-display)">
              {/* El href lo pone useEscena al cargar la ilustración, para no descargarla en celular. */}
              <image ref={refs.pantalla} x="-302.5871" width="2194.9026" height="941" filter="url(#mapache404-pc-warm-screen)" />
              <path d="M72 322 L326 375 L413 647 L183 679Z" fill="#1a452c" opacity=".12" />
            </g>
            <g className="console" clipPath="url(#mapache404-pc-display)">
              <path d="M68 314 L330 371 L421 649 L179 685Z" fill="url(#mapache404-pc-glass)" />
              <g transform="translate(104 369) matrix(.9 .18 .32 1 0 0)">
                <text x="0" y="0">{"> npm run dev"}</text>
                <text x="0" y="42" className="line2">{"> GET /pagina"}</text>
                <text x="0" y="84" className="line3">Buscando...</text>
                <rect className="cursor first-caret" x="208" y="-19" width="11" height="22" rx="2" />
                <rect className="cursor second-caret" x="206" y="22" width="11" height="22" rx="2" />
              </g>
            </g>
          </svg>
          <Luces id="mapache404-pc" viewBox="0 0 1672 941" luces={LUCES_PC} brillo={BRILLO_PC} />
          <Guirnalda />
          <Papelito />
        </div>
        <Burbuja refBurbuja={refs.burbuja} />
      </div>
    </figure>
  );
}

function EscenaMovil() {
  const refs = useRefsEscena();
  useEscena(refs, CONFIG_MOVIL);

  return (
    <figure ref={refs.figura} className="movil">
      <div ref={refs.escena} className="scene">
        <Image ref={refs.arte} src="/404/mapache-movil.webp" width={841} height={1870} unoptimized alt={ALT} />
        <canvas ref={refs.canvas} width={841} height={1870} aria-hidden="true" />
        <svg viewBox="0 0 841 1870" aria-hidden="true">
          <defs>
            <clipPath id="mapache404-movil-display">
              <path d="M63 1064 L406 1078 L438 1245 L95 1270 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#mapache404-movil-display)">
            <path d="M63 1064 L406 1078 L438 1245 L95 1270 Z" fill="#12281e" opacity=".42" />
            <g className="console">
              <g transform="translate(102 1125)">
                <text x="0" y="0">{"> npm run dev"}</text>
                <text x="0" y="43" className="line2">{"> GET /pagina"}</text>
                <text x="0" y="86" className="line3">Buscando...</text>
                <rect className="cursor first-caret" x="245" y="-22" width="12" height="25" />
              </g>
            </g>
            <text className="monitor-error" x="251" y="1207" textAnchor="middle">
              404
            </text>
          </g>
        </svg>
        <Luces id="mapache404-movil" viewBox="0 0 841 1870" luces={LUCES_MOVIL} brillo={BRILLO_MOVIL} />
        <Guirnalda />
        <Papelito />
      </div>
      <Burbuja refBurbuja={refs.burbuja} />
    </figure>
  );
}

function Luces({ id, viewBox, luces, brillo }: { id: string; viewBox: string; luces: Luz[]; brillo: Record<Luz[0], Brillo> }) {
  return (
    <svg className="holiday-lights" viewBox={viewBox} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-window-glow`}>
          <stop stopColor="#ffe1a5" stopOpacity=".82" />
          <stop offset=".46" stopColor="#f9bc6b" stopOpacity=".4" />
          <stop offset="1" stopColor="#ef8c31" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-tree-glow`}>
          <stop stopColor="#fff2c8" stopOpacity=".85" />
          <stop offset=".30" stopColor="#ffca72" stopOpacity=".59" />
          <stop offset=".64" stopColor="#fb9a35" stopOpacity=".24" />
          <stop offset="1" stopColor="#f88e2e" stopOpacity="0" />
        </radialGradient>
      </defs>
      {luces.map(([tipo, cx, cy, rx, ry, giro, periodo, desfase], i) => (
        <ellipse
          key={i}
          className="pulse"
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          transform={`rotate(${giro} ${cx} ${cy})`}
          fill={`url(#${id}-${tipo}-glow)`}
          style={
            {
              "--low": brillo[tipo].low,
              "--high": brillo[tipo].high,
              "--mid": brillo[tipo].mid,
              "--period": `${periodo}s`,
              "--offset": `${desfase}s`,
            } as CSSProperties
          }
        />
      ))}
    </svg>
  );
}

function Guirnalda() {
  return (
    <h1 className="error-garland">
      <span className="sr-only">Error 404</span>
      <Image src="/404/guirnalda-404.webp" width={650} height={433} unoptimized alt="" />
    </h1>
  );
}

function Papelito() {
  return (
    <Link href="/" className="paper-link">
      <Image className="note-asset" src="/404/papelito.webp" width={900} height={300} unoptimized alt="" />
      <TextoPapelito />
      <span className="sr-only">Volver al inicio</span>
    </Link>
  );
}

function Burbuja({ refBurbuja }: { refBurbuja: RefObject<HTMLElement | null> }) {
  return (
    <figcaption ref={refBurbuja}>
      <Image className="bubble-asset" src="/404/burbuja.webp" width={1050} height={420} unoptimized alt="" />
      <span className="sr-only">En mi computador sí funcionaba…</span>
      <TextoBurbuja />
    </figcaption>
  );
}
