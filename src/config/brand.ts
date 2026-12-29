export type BrandPresetId = "primeiro-cliente" | "rico-sem-diploma";

export interface BrandPreset {
  id: BrandPresetId;
  name: string;
  wordmarkPrimary: string;
  wordmarkAccent: string;
  monogram: string;
  tagline: string;
  footerPoweredBy: string;
  metaTitleSuffix: string;
  complianceNote: string;
}

export const BRAND_PRESETS: Record<BrandPresetId, BrandPreset> = {
  "primeiro-cliente": {
    id: "primeiro-cliente",
    name: "Primeiro Cliente IA",
    wordmarkPrimary: "primeiro",
    wordmarkAccent: "IA",
    monogram: "IA",
    tagline: "Do zero ao primeiro cliente de IA, com alguém do seu lado até fechar.",
    footerPoweredBy: "CURSO LIVRE · FORMAÇÃO PRÁTICA EM AGENTES DE IA",
    metaTitleSuffix: "Primeiro Cliente IA",
    complianceNote:
      "Nome neutro pensado para testes A/B de posicionamento com jovens, familiares e empresários locais.",
  },
  "rico-sem-diploma": {
    id: "rico-sem-diploma",
    name: "Rico Sem Diploma",
    wordmarkPrimary: "rsd",
    wordmarkAccent: "IA",
    monogram: "RSD",
    tagline: "Do zero ao primeiro cliente de IA, com método semanal e apoio até a primeira proposta.",
    footerPoweredBy: "RSD · CURSO LIVRE DE IMPLEMENTAÇÃO DE AGENTES DE IA",
    metaTitleSuffix: "Rico Sem Diploma",
    complianceNote:
      "Nome original em teste A/B. Lembrete do estudo: evite usar termos como 'fique rico' ou 'fácil' nos anúncios.",
  },
};

export function getDefaultBrandPreset(): BrandPresetId {
  const envVal = process.env.NEXT_PUBLIC_BRAND_PRESET;
  if (envVal === "rico-sem-diploma" || envVal === "primeiro-cliente") {
    return envVal;
  }
  return "primeiro-cliente";
}
