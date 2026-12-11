"use client";

import { useEffect, type RefObject } from "react";

export type ConfigEscena = {
  /** Recorte de la escena (en sus coordenadas) que el canvas redibuja para mover los ojos. */
  ojos: { x: number; y: number; w: number; h: number };
  /** Centro de cada ojo, en coordenadas de la escena. */
  pupilas: { x: number; y: number }[];
  /** Dónde cae la escena dentro de la ilustración: desplazamiento y escala. */
  origen: { x: number; y: number; escala: number };
  /** Hacia dónde miran los ojos mientras la consola escribe. */
  miradaInicial: { dx: number; dy: number };
  /** Si los ojos siguen al mouse cuando termina la entrada. */
  siguePuntero: boolean;
};

export type RefsEscena = {
  figura: RefObject<HTMLElement | null>;
  escena: RefObject<HTMLDivElement | null>;
  arte: RefObject<HTMLImageElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  burbuja: RefObject<HTMLElement | null>;
  /** Copia de la ilustración que tiñe la pantalla del portátil. Recibe la imagen al cargar. */
  pantalla?: RefObject<SVGImageElement | null>;
};

/**
 * Secuencia de entrada (la consola escribe, los ojos vuelven al centro y aparece la burbuja)
 * y ojos que siguen al mouse. Solo arranca cuando carga la ilustración de esta escena, así que
 * la escena oculta (PC en celular o al revés) no descarga su imagen ni hace trabajo.
 */
export function useEscena(refs: RefsEscena, config: ConfigEscena) {
  useEffect(() => {
    const figura = refs.figura.current;
    const escena = refs.escena.current;
    const arte = refs.arte.current;
    const canvas = refs.canvas.current;
    const burbuja = refs.burbuja.current;
    if (!figura || !escena || !arte || !canvas || !burbuja) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x: X, y: Y, w: W, h: H } = config.ojos;
    const { dx: inicioX, dy: inicioY } = config.miradaInicial;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const campo = new Float32Array(W * H);
    let original: ImageData | null = null;
    let cuadro: ImageData | null = null;
    let objetivoX = 0;
    let objetivoY = 0;
    let x = 0;
    let y = 0;
    let t0 = 0;
    let raf = 0;
    let terminado = false;
    let listo = false;

    const activo = () => !reducido.matches;

    function dibujar(dx: number, dy: number) {
      if (!ctx || !original || !cuadro) return;
      if (Math.abs(dx) + Math.abs(dy) < 0.1) {
        ctx.clearRect(X, Y, W, H);
        return;
      }
      const p = original.data;
      const o = cuadro.data;
      for (let j = 0, k = 0; j < H; j++) {
        for (let i = 0; i < W; i++, k++) {
          const f = campo[k];
          const u = Math.max(0, Math.min(W - 1.001, i - dx * f));
          const v = Math.max(0, Math.min(H - 1.001, j - dy * f));
          const a = Math.floor(u);
          const b = Math.floor(v);
          const m = u - a;
          const n = v - b;
          const z = (b * W + a) * 4;
          const l = k * 4;
          for (let c = 0; c < 3; c++) {
            const s = z + c;
            o[l + c] = (p[s] * (1 - m) + p[s + 4] * m) * (1 - n) + (p[s + W * 4] * (1 - m) + p[s + W * 4 + 4] * m) * n;
          }
          o[l + 3] = 255;
        }
      }
      ctx.putImageData(cuadro, X, Y);
    }

    function programar() {
      if (!raf) raf = requestAnimationFrame(paso);
    }

    function paso(ahora: number) {
      raf = 0;
      if (!activo()) {
        ctx?.clearRect(X, Y, W, H);
        return;
      }
      if (!terminado) {
        const dt = ahora - t0;
        escena!.classList.toggle("second", dt >= 860);
        escena!.classList.toggle("third", dt >= 1600);
        escena!.classList.toggle("opening", dt < 2700);
        const a = 1 - Math.max(0, Math.min(1, (dt - 3520) / 570));
        dibujar(inicioX * a, inicioY * a);
        if (dt < 4090) {
          programar();
          return;
        }
        terminado = true;
        burbuja!.classList.add("show");
        x = y = 0;
      }
      x += (objetivoX - x) * 0.18;
      y += (objetivoY - y) * 0.18;
      dibujar(x, y);
      if (Math.abs(x - objetivoX) + Math.abs(y - objetivoY) > 0.045) programar();
    }

    function iniciar() {
      if (!listo) return;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      terminado = false;
      x = y = objetivoX = objetivoY = 0;
      escena!.classList.remove("second", "third");
      escena!.classList.toggle("opening", activo());
      burbuja!.classList.toggle("show", !activo());
      if (activo()) {
        t0 = performance.now();
        dibujar(inicioX, inicioY);
        programar();
      } else {
        terminado = true;
        ctx?.clearRect(X, Y, W, H);
      }
    }

    function preparar() {
      if (listo || !arte!.naturalWidth || !ctx) return;
      const { x: ox, y: oy, escala } = config.origen;
      const buffer = document.createElement("canvas");
      buffer.width = W;
      buffer.height = H;
      const r = buffer.getContext("2d");
      if (!r) return;
      r.drawImage(arte!, ox + X * escala, oy + Y * escala, W * escala, H * escala, 0, 0, W, H);
      original = r.getImageData(0, 0, W, H);
      cuadro = ctx.createImageData(W, H);
      // Cuánto se mueve cada píxel: máximo en el centro de cada ojo y nada en los bordes del recorte.
      for (let j = 0, k = 0; j < H; j++) {
        for (let i = 0; i < W; i++, k++) {
          const xx = i + X;
          const yy = j + Y;
          let suma = 0;
          for (const c of config.pupilas) {
            suma += Math.exp(-0.5 * (((xx - c.x) / 28) ** 2 + ((yy - c.y) / 15) ** 2));
          }
          const borde = Math.min(1, i / 13, j / 12, (W - 1 - i) / 13, (H - 1 - j) / 12);
          campo[k] = suma * borde;
        }
      }
      refs.pantalla?.current?.setAttribute("href", arte!.currentSrc || arte!.src);
      listo = true;
      figura!.classList.add("js-ready");
      iniciar();
    }

    function alMoverPuntero(e: PointerEvent) {
      if (!terminado || e.pointerType !== "mouse" || !activo()) return;
      const b = escena!.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width * 0.517);
      const dy = e.clientY - (b.top + b.height * 0.363);
      objetivoX = Math.max(-19, Math.min(19, dx * 0.075));
      objetivoY = Math.max(-9, Math.min(9, dy * 0.05));
      programar();
    }

    function centrar() {
      objetivoX = objetivoY = 0;
      if (terminado) programar();
    }

    if (config.siguePuntero) window.addEventListener("pointermove", alMoverPuntero, { passive: true });
    document.addEventListener("pointerleave", centrar);
    window.addEventListener("blur", centrar);
    reducido.addEventListener("change", iniciar);
    arte.addEventListener("load", preparar);
    if (arte.complete) preparar();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", alMoverPuntero);
      document.removeEventListener("pointerleave", centrar);
      window.removeEventListener("blur", centrar);
      reducido.removeEventListener("change", iniciar);
      arte.removeEventListener("load", preparar);
      figura.classList.remove("js-ready");
    };
    // La configuración de cada escena es constante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
