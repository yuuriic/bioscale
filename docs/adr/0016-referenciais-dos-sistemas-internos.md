# ADR 0016 · Referenciais e reutilização nos sistemas internos

## Contexto

As referências anatômicas dos sistemas internos têm decomposições, fontes e coberturas diferentes. Alguns órgãos participam de mais de um sistema.

## Decisão

Reutilizar o contrato de composição de cenas e os controles coletivos existentes. As cenas dedicadas e as camadas opcionais do corpo apontam para os mesmos IDs de asset e objetos semânticos. O pâncreas mantém um único nó e uma única saída GLB. As camadas iniciais preservam a abertura do corpo. Partes internas e regiões sobrepostas podem ser acionadas seletivamente. O Experience Engine preserva a autoridade sobre navegação, seleção, câmera e camadas.

Aliar a qualificação do recorte HRA aos arquivos e hashes, à transformação oficial no alvo correspondente e à validação de posição. Reservar a integração corporal a recortes masculinos compatíveis. A referência HRA feminina e os recortes BodyParts3D são destinos explícitos. Nenhuma troca entre essas referências tem aproximação geométrica.

O objeto semântico de um GLB pode agrupar folhas de origem de um lobo, grupo ou volume anatômico. O manifesto preserva esses nomes e vincula o grupo à classificação comprovada. Termos genéricos não lateralizados ficam na proveniência quando as seleções são lateralizadas. A relação com outras estruturas permanece no grafo, independente da geometria.

Quando um sistema se relaciona com uma estrutura publicada apenas em outra referência, o painel oferece a cena correspondente nos dois sentidos. A lista desses vínculos é fechada e cada um depende de uma relação declarada no grafo. São ovários e testículos para o sistema endócrino, vasos renais e uretra para o urinário.

O cliente recebe um módulo compacto de identificadores, nomes e créditos, em `src/content/nodes/anatomy/internal-organs-data.ts`. Hashes, matrizes e elementos de origem permanecem nos manifestos, fora do JavaScript servido. Um teste compara o módulo com os manifestos.

## Consequências

A aplicação pode alternar entre contextos sem baixar cópias do mesmo arquivo. O recorte corporal fica parcialmente coberto. Órgãos ausentes, limites geométricos, revisão científica e incompatibilidades estão no [inventário](../anatomy/INTERNAL-ORGANS.md). A integração anatômica global permanece uma decisão futura.
