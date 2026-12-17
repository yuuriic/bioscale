# Inventário dos sistemas

O que o BioScale mostra hoje, por sistema e por cena. **Nenhum sistema está completo.** A interface diz
"Parcial" ao lado do nome e, ao abrir a linha, o que falta (`src/app/system-presentation.ts`).

Há dois modelos anatômicos, de indivíduos diferentes, e os ADRs 0010, 0011 e 0017 proíbem sobrepô-los:

- **HRA masculino**, na cena do corpo (`human`) e nas jornadas;
- **BodyParts3D 4.0**, no atlas (`anatomy`) e em cenas próprias.

Desde o Bloco 09.2, um sistema que só existe no outro modelo aparece na aba Sistemas com "Em outra cena" e
um botão que abre essa cena (`ELSEWHERE` em `system-presentation.ts`). Indisponível é só o que não existe em
nenhum dos dois.

| Sistema | No corpo (HRA) | No atlas ou em cena própria (BodyParts3D) | Ausente nos dois |
| --- | --- | --- | --- |
| Pele | superfície externa | — | camadas da pele, unhas |
| Esquelético | pelve, fêmures, patelas, tíbias, fíbulas, 22 discos | 198 ossos | hioide, ossículos da audição |
| Muscular | — | 326 músculos, em 396 estruturas | reto do abdome e latíssimo do dorso, entre outros |
| Nervoso central | medula espinal | encéfalo | medula e encéfalo no mesmo modelo |
| Nervoso periférico | — | nervos e gânglios da órbita | o restante |
| Cardiovascular | câmaras e válvulas do coração | aorta, cavas, coronárias, ramos, veias pulmonares | rede completa, capilares |
| Respiratório | laringe, traqueia, brônquios principais, pulmões | — | via aérea superior |
| Digestório | glândulas salivares, fígado, pâncreas, intestino delgado | esôfago, estômago, intestinos, vias biliares | — |
| Endócrino | pâncreas | hipófise, pineal, suprarrenais, testículos | tireoide, paratireoides |
| Urinário | rins, ureteres, bexiga | vasos renais, uretra | — |
| Linfático | tonsilas palatinas, timo, baço | — | vasos linfáticos, linfonodos |
| Reprodutor masculino | próstata, vias seminais | testículos, vias espermáticas, pênis | — |
| Reprodutor feminino | cena própria (HRA feminino): útero, tubas, ovários | — | vagina, órgãos externos |

## Por que o corpo só mostra a parte de baixo do esqueleto

Não é defeito de carregamento. O conjunto masculino do HRA v2.5 publica só a pelve, os discos
intervertebrais e os ossos que formam o joelho, que vêm inteiros. Os 198 ossos do BodyParts3D são de outro indivíduo e não encaixam no corpo HRA. Encaixá-los
à força seria inventar anatomia.

| Parte | HRA masculino | BodyParts3D |
| --- | --- | --- |
| Crânio, mandíbula | — | sim |
| Coluna | 22 discos, sem L5–S1; sem vértebras | vértebras; 23 discos, com L5–S1, fora do produto |
| Caixa torácica, clavículas, escápulas | — | sim |
| Membros superiores, mãos | — | sim |
| Pelve | sim, com sacro e cóccix | sim, sem cóccix |
| Fêmur, tíbia, fíbula, patela | sim | sim |
| Pés | — | sim |
| Cartilagens costais, hioide, dentes | — | sim, fora do produto |

Ver o esqueleto inteiro no corpo depende de adotar um corpo BodyParts3D: [BODY-CANDIDATES.md](BODY-CANDIDATES.md).

## Bloqueados por licença

`human-body-surface.v1.glb` (cadeia Z-Anatomy) e o encéfalo do ADR 0004. Não são servidos nem versionados.
