import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { isCovered, visibleCorners, type SceneSurvey } from "./scene-survey";

export interface SceneSurveyorProps {
  readonly complete: boolean;
  /** Recebe as medições enquanto o Canvas existe, e `undefined` quando ele sai. */
  readonly onSurvey: (survey: SceneSurvey | undefined) => void;
}

/** Entrega à aplicação a medição da cena deste Canvas. Não mede nada por conta própria. */
export function SceneSurveyor({ complete, onSurvey }: SceneSurveyorProps) {
  const scene = useThree((state) => state.scene);
  const completeRef = useRef(complete);
  useLayoutEffect(() => {
    completeRef.current = complete;
  });
  useLayoutEffect(() => {
    onSurvey({
      complete: () => completeRef.current,
      corners: (nodeIds) => visibleCorners(scene, nodeIds),
      covered: (nodeIds, from) => isCovered(scene, nodeIds, from),
    });
    return () => onSurvey(undefined);
  }, [scene, onSurvey]);
  return null;
}
