"use client";

import Image from "next/image";
import { useState } from "react";
import data from "../../../docs/assets/cellular-hela.v1.json";
import nucleus from "../slices/nucleus.png";
import nucleolus from "../slices/nucleolus.png";
import mito from "../slices/mito.png";
import golgi from "../slices/golgi.png";
import er from "../slices/er.png";
import chrom from "../slices/chrom.png";
import pm from "../slices/pm.png";
import styles from "./scientific.module.css";

const masks = {
  nucleus: ["Núcleo", nucleus],
  nucleolus: ["Nucléolo", nucleolus],
  mito: ["Mitocôndrias", mito],
  golgi: ["Complexo de Golgi", golgi],
  er: ["Retículo endoplasmático", er],
  chrom: ["Cromatina", chrom],
  pm: ["Membrana plasmática", pm],
} as const;
type Mask = keyof typeof masks;
const peak = (id: Mask) => {
  const { planeCounts } = data.layers[id];
  return planeCounts.indexOf(Math.max(...planeCounts));
};

function SectionImage({ id, plane, status }: { id: Mask; plane: number; status: string }) {
  const [label, image] = masks[id];
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <div className={styles.controls}>
      <p role="alert">Não foi possível carregar os cortes de {label}.</p>
      <button type="button" onClick={() => setFailed(false)}>Recarregar cortes</button>
    </div>
  );
  return (
    <div className={styles.slice}>
      <Image unoptimized src={image} alt={`Máscara XZ de ${label}, corte ${plane + 1}. ${status}.`}
        onError={() => setFailed(true)}
        style={{ left: -(plane % 10) * 100 + "%", top: -Math.floor(plane / 10) * 100 + "%" }} />
    </div>
  );
}

export function MaskExplorer() {
  const [id, setId] = useState<Mask>("nucleolus");
  const [plane, setPlane] = useState(() => peak("nucleolus"));
  const [label] = masks[id];
  const count = data.layers[id].planeCounts[plane];
  const depth = ((30 + plane * data.pitchNm[1]!) / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 3 });
  const status = count ? `${count.toLocaleString("pt-BR")} pixels marcados` : "Sem marcação neste corte";
  return (
    <section className={styles.slices} aria-labelledby="slice-title">
      <h2 id="slice-title">Cortes do mesmo campo</h2>
      <p>A região clara indica a classe selecionada. As demais máscaras aparecem em cinza. Cada passo percorre 64 nm no eixo Y.</p>
      <div className={styles.sliceOptions}>
        <label>Estrutura
          <select value={id} onChange={e => setId(e.target.value as Mask)}>
            {Object.entries(masks).map(([key, [name]]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <label>Corte {plane + 1} de 100
          <input type="range" min="1" max="100" value={plane+1} aria-valuetext={`Corte ${plane+1} de 100, Y = ${depth} micrômetros`}
            onChange={e => setPlane(Number(e.target.value)-1)} />
        </label>
      </div>
      <SectionImage key={id} id={id} plane={plane} status={status} />
      <div className={styles.controls}>
        <span role="status">{label} · {status} · Y = {depth} µm</span>
        <button type="button" onClick={() => setPlane(peak(id))}>Corte com maior área marcada</button>
      </div>
      <p>Campo XZ de 12,288 × 10,732 µm. A seleção mantém o plano para comparar classes. O retículo não distingue regiões lisas e rugosas.</p>
    </section>
  );
}
