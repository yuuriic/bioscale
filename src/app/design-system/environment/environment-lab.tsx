"use client";

import { useEffect, useMemo, useState } from "react";
import { surfaceFinish, type MaterialStudy } from "@/app/anatomical-materials";
import { backdropFocus } from "@/app/backdrop-focus";
import { BODY_CANDIDATE } from "@/app/body-candidate";
import { WaveBackdrop } from "@/app/experience-backdrop";
import { ExperienceRenderingBridge } from "@/app/experience-rendering-bridge";
import {
  ExperienceRuntimeProvider,
  useBiologicalGraph,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
} from "@/app/experience-runtime-provider";
import { useExperienceSnapshot } from "@/app/use-experience-snapshot";
import { createAssetCatalog } from "@/assets/registry/asset-catalog";
import type { Vec3 } from "@/experience/scenes/scene-definition";
import { SELECTION_HIGHLIGHT, type HighlightProfile } from "@/rendering/selection/selection-highlight";
import { Button } from "@/components/ui/action/button";
import { ButtonGroup, SegmentedControl } from "@/components/ui/action/group";
import { Switch } from "@/components/ui/form/choice";
import { Field } from "@/components/ui/form/field";
import { Select } from "@/components/ui/form/input";
import { Slider } from "@/components/ui/form/slider";
import { Disclosure, Panel, Stack } from "@/components/ui/layout/layout";
import styles from "./environment-lab.module.css";
import type { EnvironmentState, Waves } from "./environment-state";
import { CameraStudy, FramingGuides, type Framing } from "./camera-study";
import { HighlightStudy } from "./highlight-study";
import { levelsOf, LIGHTING_STUDIES, withLevels, type LightingStudyId, type LightLevels } from "./lighting-studies";

const WAVES: readonly { readonly value: Waves; readonly label: string }[] = [
  { value: "off", label: "Sem ondas" },
  { value: "subtle", label: "Sutil" },
  { value: "balanced", label: "Equilibrado" },
  { value: "expressive", label: "Expressivo" },
];

const LEVELS: readonly { readonly name: keyof LightLevels; readonly label: string; readonly max: number }[] = [
  { name: "key", label: "Principal", max: 4 },
  { name: "fill", label: "Preenchimento", max: 2 },
  { name: "rim", label: "Contorno", max: 2 },
  { name: "hemisphere", label: "Ambiente", max: 2 },
  { name: "environment", label: "Reflexos de estúdio", max: 1 },
];

/** O corpo candidato tem a origem entre os pés; o do produto, no meio do corpo. */
const onBody = ([x, y, z]: Vec3): Vec3 => (BODY_CANDIDATE ? [x, y + 0.787, z + 0.1] : [x, y, z]);

const number = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type Laboratory = "environment" | "materials" | "surface" | "highlight" | "camera";

const TITLES: Record<Laboratory, string> = {
  environment: "Ambiente 3D",
  materials: "Laboratório de materiais",
  surface: "Laboratório de superfícies",
  highlight: "Laboratório de destaque",
  camera: "Laboratório de câmera",
};

const MATERIALS: readonly { value: MaterialStudy; label: string }[] = [
  { value: "original", label: "Original do GLB" },
  { value: "scientific", label: "Scientific Surface" },
  { value: "natural", label: "Natural Tissue · estudo" },
];

const HUMAN_VIEWS: readonly { label: string; position: Vec3; target: Vec3 }[] = [
  { label: "Frente", position: [0, 0, 3], target: [0, 0, 0] },
  { label: "Lado", position: [3, 0, 0], target: [0, 0, 0] },
  { label: "Costas", position: [0, 0, -3], target: [0, 0, 0] },
  { label: "Face e olhos", position: [0, 0.78, 0.6], target: [0, 0.78, 0] },
  { label: "Mãos", position: [0, -0.19, 1.45], target: [0, -0.19, 0] },
  { label: "Pés", position: [0, -0.83, 0.72], target: [0, -0.83, 0.02] },
];

/**
 * Laboratório do ambiente 3D: o Canvas e o fundo do produto, com as opções
 * comparadas à mão. O layout não monta o Canvas no catálogo, então o daqui é
 * o único da página; o runtime também é próprio.
 */
export function EnvironmentLab({ initial, laboratory = "environment" }: {
  readonly initial: EnvironmentState;
  readonly laboratory?: Laboratory;
}) {
  return (
    <ExperienceRuntimeProvider>
      <Environment initial={initial} laboratory={laboratory} />
    </ExperienceRuntimeProvider>
  );
}

function Environment({ initial, laboratory }: { readonly initial: EnvironmentState; readonly laboratory: Laboratory }) {
  const runtime = useExperienceRuntime();
  const graph = useBiologicalGraph();
  const { scenes } = useExperienceScenes();
  const assets = useExperienceAssets();
  const { navigation, layers, selection } = useExperienceSnapshot();
  const [waves, setWaves] = useState(initial.waves);
  const [masked, setMasked] = useState(initial.mask);
  const [still, setStill] = useState(initial.still);
  const [light, setLight] = useState<LightingStudyId>(initial.light);
  const [levels, setLevels] = useState<LightLevels>(() => levelsOf(LIGHTING_STUDIES[initial.light].profile));
  const [contactShadow, setContactShadow] = useState(initial.contactShadow);
  const [material, setMaterial] = useState(initial.material);
  const [roughness, setRoughness] = useState<number>();
  const [compareV2, setCompareV2] = useState(false);
  const surfaceLab = laboratory === "surface";
  const materialLab = laboratory === "materials" || surfaceLab;
  const [highlight, setHighlight] = useState<HighlightProfile>(SELECTION_HIGHLIGHT);
  const [framing, setFraming] = useState<Framing>("intelligent");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [guides, setGuides] = useState(laboratory === "camera");

  useEffect(() => {
    if (scenes.some(({ nodeId }) => nodeId === initial.scene)) {
      runtime.experience.enter(initial.scene);
    }
  }, [initial.scene, runtime, scenes]);

  const studyAssets = useMemo(() => {
    if (!materialLab && contactShadow) return assets;
    return createAssetCatalog(assets.assets.map(({ surfaceFinish: current, contactShadows: shadows, ...descriptor }) => {
      const isSkin = descriptor.assetId === "human-body-surface";
      // A pele do corpo candidato traz o próprio acabamento; em "original", só o que a transparência exige.
      const finish = descriptor.assetId === "bp3d-skin" && current !== undefined
        ? material === "original" ? { roughness: current.roughness, shell: true as const } : current
        : materialLab ? surfaceFinish(descriptor.assetId, material) : current;
      const override = finish !== undefined && roughness !== undefined && (!surfaceLab || isSkin)
        ? { roughness } : finish;
      const historical = compareV2 && isSkin;
      return {
        ...descriptor,
        ...(contactShadow && shadows !== undefined ? { contactShadows: shadows } : {}),
        ...(override !== undefined ? { surfaceFinish: override } : {}),
        ...(historical ? {
          source: "/assets/models/anatomy/human/human-body-surface.v2.glb",
          credit: { ...descriptor.credit, modifications: ["Material de visualização neutro da versão v2."] },
        } : {}),
      };
    }));
  }, [assets, compareV2, contactShadow, material, materialLab, roughness, surfaceLab]);
  const lighting = useMemo(() => withLevels(LIGHTING_STUDIES[light].profile, levels), [light, levels]);
  const chooseLight = (next: LightingStudyId) => {
    setLight(next);
    setLevels(levelsOf(LIGHTING_STUDIES[next].profile));
  };
  const transparent = layers.layers.length > 0 && layers.layers.every((layer) => layer.transparent);

  return (
    <main>
      {waves === "off" ? null : (
        <WaveBackdrop
          layout="explore"
          focus={masked ? backdropFocus(navigation.currentNode, layers.layers) : "none"}
          preset={waves}
          interactive={!still}
        />
      )}
      <ExperienceRenderingBridge study={{
        lighting,
        assets: studyAssets,
        highlight,
        reducedMotion,
        ...(framing === "original" ? { framing } : {}),
      }} />
      {laboratory === "camera" && guides ? <FramingGuides framing={framing} /> : null}
      <div className={styles.panel}>
        <Panel label={TITLES[laboratory]}>
          <Stack space={4}>
            <h1 className={styles.title}>{TITLES[laboratory]}</h1>
            {surfaceLab ? (
              <>
                <p role="status">Corpo em uso: {BODY_CANDIDATE ? "candidato BodyParts3D 4.0" : "HRA masculino, o do produto"}.</p>
                <p>Superfície masculina HRA no referencial original. A versão v2 é uma comparação histórica da mesma fonte. Os modelos paramétricos permanecem em avaliação independente.</p>
                <Switch checked={compareV2} onChange={(event) => setCompareV2(event.target.checked)}>
                  Comparar superfície histórica v2
                </Switch>
                <ButtonGroup label="Vista da superfície">
                  {HUMAN_VIEWS.map(({ label, position, target }) => (
                    <Button key={label} onClick={() => runtime.camera.setPositionAndTarget(onBody(position), onBody(target))}>{label}</Button>
                  ))}
                </ButtonGroup>
                <Switch checked={layers.layers.some(layer => layer.layerId === "surface" && layer.transparent)}
                  onChange={event => runtime.layers.setTransparent("surface", event.target.checked)}>
                  Pele transparente
                </Switch>
                <Disclosure summary="Estruturas internas HRA">
                  {layers.layers.filter(({ layerId }) => layerId !== "surface").map(({ layerId, visible }) => (
                    <Switch key={layerId} checked={visible} onChange={event => runtime.layers.setVisibility(layerId, event.target.checked)}>
                      {scenes.find(scene => scene.nodeId === "human")?.layers.find(layer => layer.id === layerId)?.label ?? layerId}
                    </Switch>
                  ))}
                </Disclosure>
              </>
            ) : <Field label="Cena">
              {(control) => (
                <Select {...control} value={navigation.currentNode} onChange={(event) => runtime.experience.enter(event.target.value)}>
                  {scenes.map(({ nodeId }) => (
                    <option key={nodeId} value={nodeId}>
                      {graph.getNode(nodeId)?.name ?? nodeId}
                    </option>
                  ))}
                </Select>
              )}
            </Field>}
            {materialLab ? (
              <>
                <Field label="Perfil de superfície" hint="A rugosidade é uma escolha de apresentação. A cor permanece a do GLB.">
                  {(control) => <Select {...control} value={material} onChange={(event) => {
                    setMaterial(event.target.value as MaterialStudy);
                    setRoughness(undefined);
                  }}>
                    {MATERIALS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </Select>}
                </Field>
                {material === "original" ? null : (
                  <Disclosure summary="Rugosidade experimental">
                    <Slider label="Rugosidade das superfícies elegíveis" value={roughness ?? 0.8} min={0.35} max={1}
                      step={0.01} format={number} onValue={setRoughness} />
                    <Button onClick={() => setRoughness(undefined)}>Restaurar perfil</Button>
                  </Disclosure>
                )}
                {selection.selectedNodeId === undefined ? null : (
                  <p role="status">Seleção: {graph.getNode(selection.selectedNodeId)?.name ?? selection.selectedNodeId}</p>
                )}
              </>
            ) : null}
            {laboratory === "highlight" ? <HighlightStudy onProfile={setHighlight} /> : null}
            {laboratory === "camera" ? (
              <CameraStudy
                framing={framing}
                reducedMotion={reducedMotion}
                guides={guides}
                onFraming={setFraming}
                onReducedMotion={setReducedMotion}
                onGuides={setGuides}
              />
            ) : null}
            <SegmentedControl label="Ondas" name="waves" value={waves} options={WAVES} onChange={setWaves} />
            <Stack space={1}>
              <Switch checked={masked} onChange={(event) => setMasked(event.target.checked)}>
                Ondas mais fracas sob o modelo
              </Switch>
              <Switch checked={still} onChange={(event) => setStill(event.target.checked)}>
                Ondas estáticas (movimento reduzido)
              </Switch>
              {surfaceLab ? null : <Switch
                checked={transparent}
                disabled={layers.layers.length === 0}
                onChange={(event) => layers.layers.forEach(({ layerId }) => runtime.layers.setTransparent(layerId, event.target.checked))}
              >
                Camadas transparentes
              </Switch>}
            </Stack>
            <Field label="Iluminação" hint={LIGHTING_STUDIES[light].note}>
              {(control) => (
                <Select {...control} value={light} onChange={(event) => chooseLight(event.target.value as LightingStudyId)}>
                  {Object.entries(LIGHTING_STUDIES).map(([id, { label }]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Switch checked={contactShadow} onChange={(event) => setContactShadow(event.target.checked)}>
              Sombra de contato (corpo humano)
            </Switch>
            <Disclosure summary="Intensidade das luzes">
              <Stack space={2}>
                {LEVELS.map(({ name, label, max }) => (
                  <Slider
                    key={name}
                    label={label}
                    value={levels[name]}
                    min={0}
                    max={max}
                    step={0.05}
                    format={number}
                    onValue={(value) => setLevels({ ...levels, [name]: value })}
                  />
                ))}
                <Button onClick={() => chooseLight(light)}>Restaurar a iluminação</Button>
              </Stack>
            </Disclosure>
          </Stack>
        </Panel>
      </div>
    </main>
  );
}
