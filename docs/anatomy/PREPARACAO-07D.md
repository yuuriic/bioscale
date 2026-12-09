# Preparação do Bloco 07D · Órgãos e sistemas internos

O inventário [HRA v2.5](hra-v2.5.csv) registra candidatos, DOI, sexo do modelo, permissões e referencial. A situação abaixo é planejamento e não inclui aquisição ou publicação de órgãos.

| Sistema | Candidatos para exame | Decisões pendentes |
| --- | --- | --- |
| Cardiovascular | Coração HRA VHM 1.3 e HRA-VCCF | Identificar coordenadas e licença da geometria vascular pertinente. Validar a relação entre vasos e coração antes de sobrepor |
| Respiratório | Pulmão HRA 1.1, brônquio principal, traqueia | Qualificar cada versão, diferenciar árvore de vias aéreas de volume do pulmão, evitar malhas duplicadas |
| Digestório | Fígado, pâncreas, intestinos e estômago quando a proveniência for demonstrada | Validar regiões e assemblies. O inventário sinaliza ressalvas de origem no cólon masculino |
| Urinário | Rins HRA v1.3 por lado, bexiga quando qualificada | Confirmar lateralidade, posicionamento, limites e relações com vasos e ureteres |
| Endócrino | Adrenais e partes de órgãos com função endócrina, como pâncreas | Não tratar todas as malhas de um órgão como compartimentos funcionais |
| Linfático | Linfonodos regionais e baço no inventário | Separar nós individuais, grupos regionais e vasos. Verificar subamostras antes de compor uma rede |
| Reprodutor | Próstata masculina, ovários e útero femininos | Contextos próprios para indivíduos de referência distintos. Validar licenças e espacialidade por peça |

Priorizar objetos HRA masculinos com o mesmo referencial documental da superfície, confirmando transformações oficiais, posição e escala sobre a geometria. Referência feminina e BodyParts3D terão navegação explícita e independente até que haja registro validado. O VCCF tem um componente tabular e uma geometria que exigem qualificação separada. Material NIH 3D deve manter a licença, a cadeia de atribuição e o artefato de origem.

O `SceneRegistry` e o `AssetCatalog` seguem como autoridades de composição e identidade de recurso. Agrupar regiões e sistemas de acordo com a cobertura, limitar GLBs iniciais após medir o recorte, e expor estruturas menores com seleção semântica. Quantificar transferências a frio e em cache, geometrias, draw calls, raycast, camadas transparentes, buffers e lifecycle. Coração, pulmão e rins são candidatos iniciais de baixo acoplamento narrativo. Em cada recorte, validar oclusão ao lado de geometria opaca e de volumes internos.

Fontes. [Human Reference Atlas](https://humanatlas.io/), [HRA-VCCF](https://humanatlas.io/vccf), [NIH 3D, coleção HRA](https://3d.nih.gov/collections/hra), [distribuição BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html).

## Resultado

O [relatório técnico de cobertura](INTERNAL-ORGANS.md) substitui esta hipótese de execução como inventário dos recortes entregues. Foram usadas versões fixadas no HRA v2.5. A edição do pulmão usada é v1.4. O cólon masculino e a vasculatura masculina continuam sujeitos às suas respectivas ressalvas. Os novos recortes masculinos são camadas opcionais; a referência feminina e o BodyParts3D têm cenas independentes.
