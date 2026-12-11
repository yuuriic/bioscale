"use client";

import { BioWave, type BioWaveProps } from "@/components/ui/biowave/bio-wave";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import { backdropFocus, type BackdropFocus } from "./backdrop-focus";
import { useBackground } from "./background-preference";
import styles from "./experience-backdrop.module.css";
import { useExperienceSnapshot } from "./use-experience-snapshot";

/**
 * Fundo da experiência: o branco gelo da página e, sobre ele, as ondas do
 * BioWave, atrás do Canvas 3D transparente (docs/design/BIOWAVE-INTEGRATION.md).
 *
 * Fica no layout raiz e persiste entre as páginas, como o Canvas, mas os dois
 * não se conhecem: as ondas são um Canvas 2D próprio, e nada do que fazem
 * pede um quadro 3D. Daqui sai só a máscara, por atributo. O cursor é
 * observado na página inteira, porque o Canvas, a jornada e os painéis ficam
 * por cima.
 */
export function ExperienceBackdrop() {
  const { navigation, layers } = useExperienceSnapshot();
  return useBackground() === "plain" ? null : (
    <WaveBackdrop layout={navigation.mode} focus={backdropFocus(navigation.currentNode, layers.layers)} />
  );
}

export interface WaveBackdropProps extends Pick<BioWaveProps, "preset" | "interactive"> {
  readonly layout: NavigationMode;
  /** `none`: sem máscara, só para comparar no catálogo. */
  readonly focus: BackdropFocus | "none";
}

export function WaveBackdrop({ layout, focus, ...waves }: WaveBackdropProps) {
  return (
    <div className={styles.backdrop} data-layout={layout} data-focus={focus}>
      <BioWave className={styles.waves} pointerArea="page" {...waves} />
    </div>
  );
}
