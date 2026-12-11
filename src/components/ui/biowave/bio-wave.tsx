"use client";

import { useEffect, useRef } from "react";
import { classNames } from "@/components/ui/class-names";
import styles from "./bio-wave.module.css";
import { mountBioWave, type BioWaveHandle } from "./controller";
import { RECOMMENDED_VARIANT, type BioWaveVariant } from "./field";
import { BIOWAVE_PRESETS, type BioWaveParameters, type BioWavePreset } from "./parameters";

export interface BioWaveProps {
  readonly variant?: BioWaveVariant;
  /** Sem preset, valem os tokens `--biowave-*` do tema. */
  readonly preset?: BioWavePreset | undefined;
  /** Ajustes sobre o preset ou sobre os tokens. */
  readonly parameters?: Partial<BioWaveParameters> | undefined;
  readonly color?: string | undefined;
  /** Recorte da superfície: em geral, uma `mask-image` que desfaz as linhas sob um texto. */
  readonly className?: string | undefined;
  /** Onde o cursor é observado: no elemento pai ou, para um fundo de página, na página inteira. */
  readonly pointerArea?: "parent" | "page";
  /** `false`: linhas estáticas. Movimento reduzido e telas sem cursor já são estáticos. */
  readonly interactive?: boolean;
  /** Recebe o controle da superfície ao montar e `null` ao desmontar; usado só para medir. */
  readonly onMount?: (handle: BioWaveHandle | null) => void;
}

/**
 * BioWave: ondas orgânicas de fundo que cedem ao cursor (docs/design/BIOWAVE.md).
 *
 * Decorativo: fora da árvore de acessibilidade, sem foco e sem eventos. Ocupa
 * o elemento pai, que precisa ser posicionado; o conteúdo da interface vem
 * depois dele.
 */
export function BioWave({
  variant = RECOMMENDED_VARIANT,
  preset,
  parameters,
  color,
  className,
  pointerArea = "parent",
  interactive = true,
  onMount,
}: BioWaveProps) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<BioWaveHandle | null>(null);
  const options = {
    variant,
    parameters: preset === undefined ? parameters : { ...BIOWAVE_PRESETS[preset], ...parameters },
    color,
    interactive,
  };
  const key = JSON.stringify(options);
  const applied = useRef(key);

  useEffect(() => {
    const element = container.current!;
    const source = pointerArea === "page" ? element.ownerDocument.documentElement : element.parentElement!;
    const mounted = mountBioWave(element, canvas.current!, source, JSON.parse(key));
    handle.current = mounted;
    applied.current = key;
    onMount?.(mounted);
    return () => {
      handle.current = null;
      onMount?.(null);
      mounted.destroy();
    };
    // Monta uma vez: mudanças de opção passam pelo efeito abaixo, sem remontar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (applied.current !== key) {
      applied.current = key;
      handle.current?.update(JSON.parse(key));
    }
  }, [key]);

  return (
    <div ref={container} className={classNames(styles.wave, className)} aria-hidden="true">
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
