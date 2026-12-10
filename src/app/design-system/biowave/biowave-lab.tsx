"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { BioWave } from "@/components/ui/biowave/bio-wave";
import type { BioWaveHandle } from "@/components/ui/biowave/controller";
import { RECOMMENDED_VARIANT, type BioWaveVariant } from "@/components/ui/biowave/field";
import { BIOWAVE_LIMITS, BIOWAVE_PRESETS, RECOMMENDED_PRESET, type BioWaveParameters, type BioWavePreset } from "@/components/ui/biowave/parameters";
import { Switch } from "@/components/ui/form/choice";
import { Slider } from "@/components/ui/form/slider";
import { Badge, SectionHeader } from "@/components/ui/info/info";
import { Disclosure, Panel, Stack } from "@/components/ui/layout/layout";
import { useTheme } from "@/components/ui/theme/use-theme";
import styles from "./biowave-lab.module.css";

const PRESETS: readonly { readonly value: BioWavePreset; readonly label: string; readonly note: string }[] = [
  { value: "subtle", label: "Sutil", note: "Linhas raras e resposta curta." },
  { value: "balanced", label: "Equilibrado", note: "Presente, sem disputar a atenção." },
  { value: "expressive", label: "Expressivo", note: "Linhas densas e mola solta." },
];

const VARIANTS: readonly { readonly value: BioWaveVariant; readonly label: string; readonly note: string }[] = [
  { value: "current", label: "Corrente", note: "Curvas de fluxo que se aproximam e se afastam." },
  { value: "tide", label: "Maré", note: "Ondas horizontais, quase regulares." },
  { value: "fiber", label: "Fibra", note: "Feixe diagonal, como um tecido." },
];

const number = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const px = (value: number) => `${number(value)} px`;
const percent = (value: number) => `${Math.round(value * 100)}%`;

interface Control {
  readonly name: keyof BioWaveParameters;
  readonly label: string;
  readonly step: number;
  readonly format: (value: number) => string;
}

const LINES: readonly Control[] = [
  { name: "spacing", label: "Densidade", step: 1, format: (value) => `${px(value)} entre linhas` },
  { name: "lineWidth", label: "Espessura", step: 0.05, format: px },
  { name: "lineOpacity", label: "Opacidade", step: 0.05, format: percent },
  { name: "undulation", label: "Ondulação", step: 2, format: px },
];

const RESPONSE: readonly Control[] = [
  { name: "radius", label: "Raio de influência", step: 5, format: px },
  { name: "amplitude", label: "Amplitude", step: 1, format: px },
  { name: "intensity", label: "Intensidade", step: 0.05, format: percent },
  { name: "drag", label: "Arraste", step: 0.05, format: percent },
  { name: "stiffness", label: "Rapidez da mola", step: 1, format: (value) => `${number(value)} rad/s` },
  { name: "damping", label: "Amortecimento", step: 0.02, format: number },
];

/** Cor das linhas em cada tema, só como ponto de partida do seletor. */
const START_COLOR = { light: "#b8cdd4", dark: "#3b5763" };

/** Laboratório do BioWave: o efeito real, com todos os parâmetros à mão. */
export function BioWaveLab() {
  const [variant, setVariant] = useState<BioWaveVariant>(RECOMMENDED_VARIANT);
  const [preset, setPreset] = useState<BioWavePreset>(RECOMMENDED_PRESET);
  const [changes, setChanges] = useState<Partial<BioWaveParameters>>({});
  const [color, setColor] = useState<string | undefined>(undefined);
  const [shown, setShown] = useState(true);
  const [still, setStill] = useState(false);
  const { theme } = useTheme();
  const handle = useRef<BioWaveHandle | null>(null);
  const onMount = useCallback((mounted: BioWaveHandle | null) => {
    handle.current = mounted;
  }, []);

  const parameters: BioWaveParameters = { ...BIOWAVE_PRESETS[preset], ...changes };
  const sliders = (controls: readonly Control[]) =>
    controls.map(({ name, ...rest }) => (
      <Slider
        key={name}
        {...rest}
        value={parameters[name]}
        min={BIOWAVE_LIMITS[name][0]}
        max={BIOWAVE_LIMITS[name][1]}
        onValue={(value) => setChanges({ ...changes, [name]: value })}
      />
    ));

  return (
    <main>
      <div className={styles.stage}>
        {shown ? <BioWave variant={variant} preset={preset} parameters={changes} color={color} interactive={!still} onMount={onMount} /> : null}
        <div className={styles.title}>
          <h1>BioWave</h1>
          <p>Passe o cursor sobre as linhas. Elas cedem só perto dele e voltam ao repouso.</p>
          <Readout handle={handle} />
        </div>
        <div className={styles.panel}>
          <Panel label="Parâmetros">
            <Stack space={4}>
              <SegmentedControl
                label="Intensidade geral"
                name="preset"
                value={preset}
                options={PRESETS}
                onChange={(next) => {
                  setPreset(next);
                  setChanges({});
                }}
              />
              <SegmentedControl label="Desenho das linhas" name="variant" value={variant} options={VARIANTS} onChange={setVariant} />
              <Stack space={1}>
                <Switch checked={shown} onChange={(event) => setShown(event.target.checked)}>
                  Mostrar as linhas
                </Switch>
                <Switch checked={still} onChange={(event) => setStill(event.target.checked)}>
                  Simular movimento reduzido
                </Switch>
              </Stack>
              <Disclosure summary="Linhas" open>
                <Stack space={2}>
                  {sliders(LINES)}
                  <label className={styles.color}>
                    <span>Cor</span>
                    <input type="color" value={color ?? START_COLOR[theme]} onChange={(event) => setColor(event.target.value)} />
                  </label>
                </Stack>
              </Disclosure>
              <Disclosure summary="Resposta ao cursor" open>
                <Stack space={2}>{sliders(RESPONSE)}</Stack>
              </Disclosure>
              <Button
                onClick={() => {
                  setChanges({});
                  setColor(undefined);
                }}
              >
                Restaurar o preset
              </Button>
            </Stack>
          </Panel>
        </div>
      </div>

      <section className={styles.comparison} aria-labelledby="comparison">
        <SectionHeader id="comparison" title="Três desenhos, três intensidades">
          O recomendado é Corrente, com a intensidade Equilibrado: orgânico, sem competir com o modelo.
        </SectionHeader>
        <div className={styles.samples}>
          {VARIANTS.map(({ value, ...text }) => (
            <Sample key={value} variant={value} preset={RECOMMENDED_PRESET} {...text} recommended={value === RECOMMENDED_VARIANT} />
          ))}
          {PRESETS.map(({ value, ...text }) => (
            <Sample key={value} variant={RECOMMENDED_VARIANT} preset={value} {...text} recommended={value === RECOMMENDED_PRESET} />
          ))}
        </div>
      </section>
    </main>
  );
}

interface SampleProps {
  readonly variant: BioWaveVariant;
  readonly preset: BioWavePreset;
  readonly label: string;
  readonly note: string;
  readonly recommended: boolean;
}

function Sample({ variant, preset, label, note, recommended }: SampleProps) {
  return (
    <figure className={styles.sample}>
      <div className={styles.sampleStage}>
        <BioWave variant={variant} preset={preset} />
      </div>
      <figcaption>
        <strong>{label}</strong> {recommended ? <Badge tone="success">Recomendado</Badge> : null}
        <br />
        {note}
      </figcaption>
    </figure>
  );
}

/** Atividade medida ao vivo, escrita direto no texto: nada é renderizado de novo pelo React. */
function Readout({ handle }: { readonly handle: RefObject<BioWaveHandle | null> }) {
  const text = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (text.current !== null) {
        text.current.textContent = describeActivity(handle.current);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [handle]);
  return <p ref={text} className={styles.readout} />;
}

function describeActivity(handle: BioWaveHandle | null): string {
  if (handle === null) {
    return "Linhas desligadas.";
  }
  const { interactive, running, activePoints, points, frames, frameTime } = handle.activity();
  const state = !interactive
    ? "Estático: sem reação ao cursor."
    : running
      ? `Em movimento: ${activePoints} de ${points} pontos.`
      : "Em repouso: nenhum quadro em desenho.";
  return frames === 0 ? state : `${state} ${frames} quadros até agora, ${number(frameTime / frames)} ms de CPU por quadro.`;
}
