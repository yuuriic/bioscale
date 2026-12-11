"use client";

import { useEffect, useMemo, useState } from "react";
import { backdropFocus } from "@/app/backdrop-focus";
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
import { createAssetCatalog, type AssetCatalog } from "@/assets/registry/asset-catalog";
import { Button } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { Switch } from "@/components/ui/form/choice";
import { Field } from "@/components/ui/form/field";
import { Select } from "@/components/ui/form/input";
import { Slider } from "@/components/ui/form/slider";
import { Disclosure, Panel, Stack } from "@/components/ui/layout/layout";
import styles from "./environment-lab.module.css";
import type { EnvironmentState, Waves } from "./environment-state";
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
];

const number = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function withoutContactShadows({ assets }: AssetCatalog): AssetCatalog {
  return createAssetCatalog(assets.map(({ assetId, source, format, credit }) => ({ assetId, source, format, credit })));
}

/**
 * Laboratório do ambiente 3D: o Canvas e o fundo do produto, com as opções
 * comparadas à mão. O layout não monta o Canvas no catálogo, então o daqui é
 * o único da página; o runtime também é próprio.
 */
export function EnvironmentLab({ initial }: { readonly initial: EnvironmentState }) {
  return (
    <ExperienceRuntimeProvider>
      <Environment initial={initial} />
    </ExperienceRuntimeProvider>
  );
}

function Environment({ initial }: { readonly initial: EnvironmentState }) {
  const runtime = useExperienceRuntime();
  const graph = useBiologicalGraph();
  const { scenes } = useExperienceScenes();
  const assets = useExperienceAssets();
  const { navigation, layers } = useExperienceSnapshot();
  const [waves, setWaves] = useState(initial.waves);
  const [masked, setMasked] = useState(initial.mask);
  const [still, setStill] = useState(initial.still);
  const [light, setLight] = useState<LightingStudyId>(initial.light);
  const [levels, setLevels] = useState<LightLevels>(() => levelsOf(LIGHTING_STUDIES[initial.light].profile));
  const [contactShadow, setContactShadow] = useState(initial.contactShadow);

  useEffect(() => {
    if (scenes.some(({ nodeId }) => nodeId === initial.scene)) {
      runtime.experience.enter(initial.scene);
    }
  }, [initial.scene, runtime, scenes]);

  const study = useMemo(
    () => ({
      lighting: withLevels(LIGHTING_STUDIES[light].profile, levels),
      assets: contactShadow ? assets : withoutContactShadows(assets),
    }),
    [light, levels, contactShadow, assets],
  );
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
      <ExperienceRenderingBridge study={study} />
      <div className={styles.panel}>
        <Panel label="Ambiente 3D">
          <Stack space={4}>
            <h1 className={styles.title}>Ambiente 3D</h1>
            <Field label="Cena">
              {(control) => (
                <Select {...control} value={navigation.currentNode} onChange={(event) => runtime.experience.enter(event.target.value)}>
                  {scenes.map(({ nodeId }) => (
                    <option key={nodeId} value={nodeId}>
                      {graph.getNode(nodeId)?.name ?? nodeId}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <SegmentedControl label="Ondas" name="waves" value={waves} options={WAVES} onChange={setWaves} />
            <Stack space={1}>
              <Switch checked={masked} onChange={(event) => setMasked(event.target.checked)}>
                Ondas mais fracas sob o modelo
              </Switch>
              <Switch checked={still} onChange={(event) => setStill(event.target.checked)}>
                Ondas estáticas (movimento reduzido)
              </Switch>
              <Switch
                checked={transparent}
                disabled={layers.layers.length === 0}
                onChange={(event) => layers.layers.forEach(({ layerId }) => runtime.layers.setTransparent(layerId, event.target.checked))}
              >
                Camadas transparentes
              </Switch>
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
