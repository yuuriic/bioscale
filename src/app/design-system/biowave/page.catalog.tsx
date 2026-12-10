import type { Metadata } from "next";
import { BioWaveLab } from "./biowave-lab";

export const metadata: Metadata = { title: "BioWave · BioScale" };

export default function BioWavePage() {
  return <BioWaveLab />;
}
