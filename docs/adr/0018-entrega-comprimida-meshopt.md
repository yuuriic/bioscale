# ADR 0018 — Entrega comprimida dos modelos com Meshopt

**Estado** Aceita (Bloco 07F).

## Contexto

Os 115 GLBs em uso somavam 141 MB, 97 MB depois do gzip do servidor. A 10 Mbit/s, o corpo abria em 5,7 s e a cena musculoesquelética em 27,2 s; desenho e clique não eram o limite em nenhuma cena medida. Os arquivos guardavam posições e normais em ponto flutuante sem compressão.

## Decisão

Os assets que economizam ao menos 100 kB de transferência são entregues por uma variante `EXT_meshopt_compression`, com **posições idênticas bit a bit**.

- **Um endereço por asset.** `withDeliveryVariant` troca o endereço no próprio AssetCatalog, na composição da aplicação. Não há segundo catálogo, e o `assetId`, os objetos, os nós e as camadas não mudam.
- **Originais preservados.** Continuam versionados em `public/assets/models/`, são a fonte das variantes e a forma de recuperar a precisão das normais. As variantes têm nome próprio (`*.meshopt.vN.glb`), imutável como os demais.
- **Sem alternativa silenciosa.** Uma variante que não carrega ou não decodifica falha como qualquer asset: só ele deixa de ser desenhado, e "Tentar novamente" o busca de novo. O original não é baixado em seu lugar, para não dobrar a transferência sem aviso.
- **Um decodificador.** O `MeshoptDecoder` que acompanha o Three.js, configurado em `rendering/assets/gltf-loading.ts`. Não há dependência nova no navegador. O codificador é o `meshoptimizer` 1.1.1, só de desenvolvimento.
- **Pipeline determinística.** `scripts/assets/prepare-meshopt-variants.mjs` confere o SHA-256 do original, gera a variante e recusa qualquer uma em que posições, cores ou triângulos (com o sentido) não sejam idênticos. `--check` reproduz tudo byte a byte.

A única perda é nas normais, usadas só na iluminação: 12 bits em octaedro, desvio máximo de 0,06°.

## Alternativas

| Alternativa | Medida | Motivo |
| --- | --- | --- |
| Draco, 20 bits | transferência 26 a 75% menor que a do Meshopt nos oito assets testados; decodificação de 55 a 252 ms, contra 11 a 40 ms | quantiza as posições, e cada malha numa grade própria; exige WASM e workers publicados à parte e o descarte deles. É a opção caso a rede volte a ser o limite |
| Meshopt com posições quantizadas | 64% a menos no total, contra 55% | a diferença não paga a perda da identidade das posições |
| Meshopt sem perda nas normais | 30% a menos no total | deixa metade do ganho na mesa por uma diferença que a iluminação não mostra |
| Simplificação | com erro de até 0,05 mm, 26% menos triângulos e 19% menos transferência | até nesse erro, 301 malhas perdem partes da geometria de origem; e o desenho não é o limite |
| LOD | não prototipado | o quadro mais pesado custa 3 ms de CPU e 4 de GPU; cada nível seria mais um arquivo a baixar, guardar e manter coerente com o clique |
| Divisão regional dos arquivos | nenhuma camada pertence a duas regiões | cada região já baixa só os seus arquivos; dividir mais aumentaria as requisições sem poupar transferência |
| Soldagem de vértices | 0,1% de vértices repetidos | sem ganho |
| Draco e Meshopt juntos | não adotado | dois decodificadores sem necessidade |

## Consequências

- **Transferência.** A soma dos 115 arquivos, cada um com gzip, cai de 97,3 para 43,5 MB. Medida no navegador, a soma das aberturas das 32 cenas cai de 97,84 para 43,31 MB. São contas diferentes: a primeira conta cada arquivo uma vez; a segunda, só o que cada cena abre, e repete os arquivos que as cenas compartilham.
- **Repositório.** As 79 variantes somam 47,6 MB na árvore de trabalho e 41,2 MB comprimidos no Git, que já guardava 105,8 MB de modelos. Um clone novo baixa esse tanto a mais; um clone existente, uma vez.
- **Publicação.** `public/` cresce os mesmos 47,6 MB, porque os originais continuam nela. O navegador nunca baixa os dois. A compilação não lê os modelos e não fica mais lenta.
- **Manutenção.** Um original novo ou alterado exige gerar a variante e atualizar o [manifesto](../assets/meshopt-variants.v1.json); o teste aponta a divergência. O limite de 100 kB evita variantes que pouco economizam.
- **Memória.** O resultado do `GLTFLoader` guardava, com o parser, uma segunda cópia de cada arquivo durante toda a sessão. A mesma configuração a solta.
- **Validação.** O Khronos glTF Validator não lê dados Meshopt. A geometria é conferida por teste, contra os originais, com o leitor do navegador.

## Em aberto

Retirar os originais da publicação, mantendo-os no Git, devolveria os 137,4 MB correspondentes em `public/`. Não foi feito: depende de autorização do proprietário e de outro lugar para a fonte das variantes.
