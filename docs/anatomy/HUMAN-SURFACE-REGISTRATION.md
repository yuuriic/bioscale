# Registro da superfície humana

HRA masculino v2 e v3 mantêm sistema de coordenadas, lateralidade e a matriz existente no app para a composição masculina. O atlas BodyParts3D usa referencial separado e transformação [X, Z, −Y] / 1000. Uma superfície paramétrica regular com pose parecida pertence a outro referencial até existir correspondência independente.

## Comparação das estratégias

| Caminho | Resultado e consequências |
| --- | --- |
| A. Manter HRA com acabamento | Selecionado. A geometria original mantém compatibilidade e demanda somente a auditoria visual do acabamento. |
| B. Refinar a mesma malha | Ensaio de soldagem exata sem alteração possível. Correção dos vincos exigiria tratamento de normais ou dos vértices, medidas de desvio e confirmação anatômica. |
| C. Registrar uma superfície independente | A correspondência dos landmarks, o erro residual e a relação com as estruturas internas ainda não foram demonstrados para uma alternativa. |
| D. Apresentar um modelo independente | Útil para avaliar modelos paramétricos elegíveis em desenvolvimento. Exige comunicação explícita de mudança de indivíduo e referencial e fluxo próprio. |

## Protocolo para candidatos futuros

Marque pares de pontos identificáveis em cabeça (glabela e tragos), pescoço (incisura jugular), ombros (acrômios), cotovelos (epicôndilos), punhos (estiloides), mãos (metacarpos), tórax (esterno inferior), pelve (espinhas ilíacas e trocânteres), joelhos (centro das patelas), tornozelos (maléolos) e pés (calcâneos e cabeças metatarsais). Registre origem da marca, lateralidade e incerteza. Separe pontos usados no ajuste dos pontos de validação. Comece com transformação rígida, avalie similaridade se houver escala conhecida e documente a matriz. ICP pode refinar uma aproximação inicial. A distância entre superfícies por si só admite deslizamentos ou correspondências erradas. Ajuste não rígido depende de justificativa e revisão especializada antes de qualquer uso do resultado em uma composição.

Reporte erros em milímetros por landmark, RMS, mediana, p95, máximo, distâncias bidirecionais e penetrações por região. Defina o limite por região a partir do erro de anotação, resolução e desvio simplificado da fonte. A margem de 1 mm da auditoria abaixo é uma tolerância numérica operacional para classificação de fronteira. Um limite aceitável para registro ainda precisa de fonte e ensaios próprios. [Besl e McKay, ICP](https://doi.org/10.1109/34.121791)

## Geometria e compatibilidade interna

Execute `node scripts/assets/audit-human-surface.mjs` na raiz. Compare topologia indexada, bounds, vértices coincidentes entre as duas versões e amostras das camadas internas. Os 186.568 vértices da v3 existem exatamente na v2 dentro das posições Float32. RMS e máximo são zero para esse conjunto de correspondências v3→v2. Isso é uma verificação de posições, com cobertura da v3. A distância contínua entre superfícies é outra medida.

A triagem verificou 27 entradas de assets internos, 225 malhas e 37.455 amostras estratificadas por malha. Quatro pontos de amostra ficaram fora da v3 além da margem numérica usada, três no conjunto do joelho esquerdo e um no direito. A classificação usa paridade de interseções em X. Repetições com direção diferente e revisão das superfícies articulares são necessárias para determinar a dimensão e o significado dessas protrusões. Posições, orientação e escala dos órgãos e demais estruturas permanecem as da composição anterior.

Na comparação suplementar, amostramos a cada 31º vértice e medimos a distância à face mais próxima da outra versão, sem mudar coordenadas. Nas 13.374 amostras v2→v3, o RMS foi 0,0369 mm, o p95 0,0827 mm e o máximo 0,3095 mm. Nas 6.019 amostras v3→v2, os vértices coincidem com a superfície da v2. Os valores descrevem a simplificação da mesma fonte nas amostras, com tolerância de engenharia separada da revisão anatômica.
