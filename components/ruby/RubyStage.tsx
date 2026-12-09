"use client";

import { useEffect, useRef } from "react";
import { flashRuby, rubyGesture, rubyTarget } from "@/lib/ruby3d/store";

/**
 * Le rubis en 3D, fixe derrière le contenu de l'accueil.
 *
 * - Chargé après le premier affichage (le texte et les boutons n'attendent jamais la 3D).
 * - Mode léger automatique : mouvement réduit, économie de données, pas de WebGL 2 → image fixe
 *   (`html[data-ruby="static"]`). Si l'image ralentit, la scène abandonne la réfraction temps réel.
 * - Gestes : glisser horizontalement fait tourner la pierre (le défilement vertical reste libre),
 *   un toucher la fait briller ; à la souris, la pierre suit légèrement le pointeur.
 */
export function RubyStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduce || conn?.saveData) {
      root.dataset.ruby = "static";
      return;
    }
    if (process.env.NODE_ENV !== "production") (window as unknown as { __ruby: typeof rubyTarget }).__ruby = rubyTarget;

    /** Sondage WebGL fait au repos (créer un contexte graphique pendant l'hydratation coûtait ~1 s sur mobile simulé). */
    const capable = () => {
      let gl: WebGL2RenderingContext | null = null;
      try {
        gl = document.createElement("canvas").getContext("webgl2");
      } catch {
        gl = null;
      }
      if (!gl) return false;
      // Rendu logiciel (pas de carte graphique utilisable) : la 3D serait saccadée et coûteuse → version légère.
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    };

    let disposed = false;
    let scene: { dispose(): void; setActive(v: boolean): void } | null = null;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const quality = mem !== undefined && mem < 4 ? "low" : "high";

    const start = () => {
      if (disposed) return;
      if (!capable()) {
        root.dataset.ruby = "static";
        return;
      }
      root.dataset.ruby = "loading";
      return import("@/lib/ruby3d/scene").then(({ createRubyScene }) => {
        if (disposed) return;
        try {
          scene = createRubyScene(canvas, quality, () => {
            root.dataset.ruby = "live";
          });
        } catch {
          root.dataset.ruby = "static";
        }
      });
    };
    // La 3D démarre une fois la page chargée et le navigateur au repos : le texte et les boutons d'abord.
    type Idle = (cb: () => void, o?: { timeout: number }) => number;
    const ric: Idle = (window as unknown as { requestIdleCallback?: Idle }).requestIdleCallback ?? ((cb) => window.setTimeout(cb, 200));
    let t = 0;
    const schedule = () => {
      t = window.setTimeout(() => ric(start, { timeout: 1200 }), 150);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    const onVisibility = () => scene?.setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    // ── Gestes ──
    let down: { x: number; y: number; t: number; lastX: number; lastT: number; horizontal: boolean | null } | null = null;
    const inZone = (el: EventTarget | null) => el instanceof Element && !!el.closest("[data-ruby-touch]") && !el.closest("a,button,input,textarea,select,label");
    const onDown = (e: PointerEvent) => {
      if (!inZone(e.target)) return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), lastX: e.clientX, lastT: performance.now(), horizontal: null };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        rubyGesture.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        rubyGesture.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      if (down.horizontal === null && Math.hypot(dx, dy) > 8) down.horizontal = Math.abs(dx) > Math.abs(dy);
      if (down.horizontal) {
        const now = performance.now();
        const v = (e.clientX - down.lastX) / Math.max(8, now - down.lastT); // px / ms
        rubyGesture.velocity = Math.max(-3, Math.min(3, rubyGesture.velocity * 0.4 + v * 0.9));
        down.lastX = e.clientX;
        down.lastT = now;
        root.dataset.rubyTouched = "1";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (down && down.horizontal === null && performance.now() - down.t < 350 && inZone(e.target)) {
        flashRuby(1);
        rubyGesture.velocity += 0.35;
        root.dataset.rubyTouched = "1";
      }
      down = null;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });

    return () => {
      disposed = true;
      window.clearTimeout(t);
      window.removeEventListener("load", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      scene?.dispose();
      delete root.dataset.ruby;
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="ruby-canvas pointer-events-none fixed inset-0 z-0 h-[100lvh] w-full" />;
}
