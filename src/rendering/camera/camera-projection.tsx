import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import type { CameraPreset } from "@/experience/scenes/scene-definition";
import { applyProjection } from "./apply-camera-state";
import type { ViewInsets, Viewport } from "./framing";

export interface CameraProjectionProps {
  /** Enquadramento da cena desenhada, que dá a escala dela. */
  readonly preset: CameraPreset | undefined;
  readonly insets: ViewInsets;
  /** Tamanho do Canvas, ao montar e quando muda. */
  readonly onResize: (viewport: Viewport) => void;
}

/** Projeção da câmera do Canvas: a escala da cena e a área útil. A pose é do CameraAdapter. */
export function CameraProjection({ preset, insets, onResize }: CameraProjectionProps) {
  const threeCamera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  useLayoutEffect(() => {
    if (threeCamera instanceof PerspectiveCamera && width > 0 && height > 0) {
      applyProjection(threeCamera, preset, { width, height, insets });
      invalidate();
    }
  }, [threeCamera, preset, insets, width, height, invalidate]);

  useLayoutEffect(() => {
    if (width > 0 && height > 0) {
      onResize({ width, height });
    }
  }, [width, height, onResize]);

  return null;
}
