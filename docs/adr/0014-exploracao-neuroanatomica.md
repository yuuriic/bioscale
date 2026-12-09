# ADR 0014 · Exploração neuroanatômica em referenciais independentes

## Estado

Aceito para o recorte 07C.1 + 07C.2. A revisão científica especializada permanece pendente.

## Contexto

A medula masculina HRA v1.1 integrada tem 30 segmentos identificáveis no crosswalk. O encéfalo HRA permanece bloqueado pelo [ADR 0004](0004-encefalo-bloqueado-por-licenca.md). A distribuição oficial BodyParts3D 4.0 fornece encéfalo segmentado e amostra periférica nas órbitas sob CC BY 4.0.

## Decisão

- Usar três cenas declarativas no registro existente. A cena central expõe as quatro regiões medulares HRA e oferece navegação para o encéfalo BodyParts3D independente. O atlas periférico oferece duas órbitas e um grupo bilateral de ramos ciliares curtos.
- Usar o grafo para as relações biológicas e manter a troca de referencial em navegação por relação, sem uma aproximação geométrica entre HRA e BodyParts3D. Nenhuma composição pública neuro-musculoesquelética pertence a esta entrega.
- Particionar a medula oficial pelas regiões do crosswalk e reaproveitar a exportação OBJ do BodyParts3D. Os manifestos preservam identidades e coordenadas. Usar o mesmo controle semântico por camada para seleção fina, com picking na geometria e a política de oclusão existente.
- Manter as camadas internas do encéfalo e os ramos ciliares curtos periféricos ocultos até solicitação. O cache e o lifecycle continuam sob os contratos existentes.

## Consequências

O usuário pode explorar o SNC e o SNP com a cobertura definida no [inventário neuroanatômico](../anatomy/NEUROANATOMY.md). A divisão de uma mesma fonte em camadas evita downloads de regiões opcionais até seu uso. O vínculo entre tronco encefálico e medula descreve continuidade anatômica, enquanto os modelos publicados preservam suas origens. O recorte orbitário tem cobertura periférica limitada. O 07C.3 pode validar composição no espaço BodyParts3D sem aplicar transformações arbitrárias.
