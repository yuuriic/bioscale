# ADR 0032 — Candidato de corpo atrás de uma variável

**Estado** Proposta (Bloco 09). Depende da aprovação estética do proprietário.

## Contexto

O corpo HRA parece de argila, e o esqueleto dele é parcial. O BodyParts3D tem pele detalhada e o esqueleto
inteiro, mas não tem medula nem pulmões ([BODY-CANDIDATES.md](../anatomy/BODY-CANDIDATES.md)).

## Decisão

`NEXT_PUBLIC_BIOSCALE_BODY=bp3d` troca a cena do corpo inteira. Os modelos não são versionados. Sem a
variável, as funções de `body-candidate.ts` devolvem o que receberam.

Os dois modelos nunca aparecem juntos, como pedem os ADRs 0010, 0011 e 0017.

## Pendente

Escolher entre manter o HRA, trocar o corpo, ou somar o BodyParts3D ao atlas. A recomendação é somar.

No Bloco 09.1, o proprietário definiu o BodyParts3D como candidato prioritário e pediu uma referência única.
Nenhuma foi encontrada com licença aberta; a busca está em [BODY-CANDIDATES.md](../anatomy/BODY-CANDIDATES.md).
