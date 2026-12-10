# Auditoria de dependências · 07C.3

A revisão partiu do lockfile SHA-256 `852ebdddda94169f3bf35626bbca5ebfdbf58459771457a39082a27d72ff09a1`. O npm registrou 14 ocorrências de pacotes na árvore completa e duas com `--omit=dev`. As ocorrências agrupam 31 GHSAs e 29 CVEs informados nos metadados públicos. As contagens por pacote incluem dependentes afetados por transitividade, tratados na tabela de resoluções.

Os dois recortes da auditoria retornaram zero ocorrências após atualização direcionada. Os pacotes React, React DOM, Three.js e React Three Fiber mantiveram as versões. A revisão não implica certificação do ambiente implantado. A atualização remove as versões afetadas na árvore candidata. A suíte, o clone limpo e a compilação conferem regressões funcionais.

## Resoluções e exposição

| Pacote alertado | Origem | Versão antes → depois | Exposição, correção e regressão |
| --- | --- | --- | --- |
| `@typescript-eslint/eslint-plugin` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `@typescript-eslint/parser` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `@typescript-eslint/type-utils` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `@typescript-eslint/typescript-estree` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `@typescript-eslint/utils` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `@vitest/mocker` | Vitest | 5.0.2 → 5.0.3 | Desenvolvimento. Depende da disponibilidade de interfaces de mocking no ambiente de testes. O produto não publica o servidor de testes. Patch do Vitest e testes reexecutados. |
| `cross-spawn` | ESLint | 7.0.6 → 7.1.2 | Desenvolvimento pelo ESLint. Avisos se aplicam ao uso de spawn no Windows. Nenhum processo filho alimentado por pedidos web. Atualização dentro da faixa já aceita e lint local. |
| `minimatch` | ESLint Config Next → TypeScript ESLint → typescript-estree | 10.2.6 → 11.0.12 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `next` | Direta | 16.3.6 → 16.4.5 | Produção. App Router com rotas SSG em next start. A exposição depende do recurso: cache SSG é pertinente; o código não declara Draft Mode, Server Actions, Edge, use cache, next/image ou encaminhamento de respostas externas. Mitigação pelo patch do framework, com smoke das rotas e assets. |
| `source-map-js` | Next → PostCSS | 1.2.1 → 1.3.0 | Árvore de produção via PostCSS. Uso de source maps na cadeia de build identificada, sem ingestão de mapas fornecidos pelo usuário. Patch transitivo, com CSS e build revalidados. |
| `typescript-eslint` | ESLint Config Next → TypeScript ESLint | 8.71.0 → 8.75.0 | Desenvolvimento pela cadeia TypeScript ESLint. Globs são definidos no repositório; nenhuma entrada web para globbing. Atualização da família TypeScript ESLint e regressão de lint. |
| `vite` | Vitest | 8.3.1 → 8.4.2 | Desenvolvimento pelo Vitest. As superfícies descritas afetam middleware e utilitários de editor. O produto usa Next em produção. Atualização transitiva na mesma major e testes. |
| `vitest` | Direta | 5.0.2 → 5.0.3 | Desenvolvimento. Depende da disponibilidade de interfaces de mocking no ambiente de testes. O produto não publica o servidor de testes. Patch do Vitest e testes reexecutados. |
| `zod` | ESLint Config Next → eslint-plugin-react-hooks | 4.6.5 → 4.6.7 | Desenvolvimento pela cadeia de lint. Risco nos validadores que recebem coleções não confiáveis. Esse Zod não é entrada web do BioScale. Atualização transitiva e lint. |

O lint ainda usa ESLint 9.39.5, versão marcada como depreciada pelo npm. O instalador relatou um script opcional de `unrs-resolver` fora da lista atual de permissão. São limitações de manutenção e instalação, não ocorrências dos dois relatórios de vulnerabilidade. Não foi necessário ampliar a execução de scripts.

## Advisories distintos

| Pacote | GHSA / CVE | Severidade | Faixa afetada | Correção upstream informada | Impacto descrito pelo advisory |
| --- | --- | --- | --- | --- | --- |
| @vitest/mocker | [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) / CVE-2026-112949 | moderada | `>=5.0.0-beta.1 <5.0.3` | 4.1.12, 5.0.3 | Vitest: Code injection via unauthenticated manual mock registration |
| @vitest/mocker | [GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp) / CVE-2026-112950 | moderada | `>=5.0.0-rc.2 <5.0.3` | 4.1.12, 5.0.3 | Vitest: Windows backslash traversal bypasses the @vitest/mocker redirect allowlist fix |
| cross-spawn | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) / CVE-2026-137199 | crítica | `>=7.0.0 <7.1.0` | 6.0.7, 7.1.0 | cross-spawn: Command injection on Windows when spawning batch files |
| cross-spawn | [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) / CVE-2026-137198 | alta | `>=7.0.4 <7.1.0` | 6.0.7, 7.1.0 | cross-spawn: Argument injection on Windows via backslashes before a double quote |
| cross-spawn | [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) / CVE-2026-137197 | alta | `>=7.0.0 <7.1.1` | 6.0.8, 7.1.1 | cross-spawn: Command injection on Windows when the command is not a plain program name or path |
| minimatch | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) / CVE-2026-118764 | moderada | `>=7.0.0 <11.0.1` | 11.0.1 | minimatch has potential denial of service via globparts amplification |
| minimatch | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) / CVE-2026-140006 | moderada | `>=7.4.0 <=11.0.7` | 11.0.8 | minimatch: minimatch.escape() output matches more or less than the literal input |
| next | [GHSA-3w37-wq28-93x7](https://github.com/advisories/GHSA-3w37-wq28-93x7) / CVE-2026-94544 | moderada | `>=16.3.0 <16.3.8` | 16.3.8 | Next.js: Pending `use cache` fill can leak Draft Mode content into regular responses and persisted pages |
| next | [GHSA-4jqv-mc3x-m676](https://github.com/advisories/GHSA-4jqv-mc3x-m676) / CVE-2026-94543 | moderada | `>=16.0.0 <16.3.8` | 15.5.27, 16.3.8 | Next.js has cache poisoning of SSG and ISR pages in self-hosted applications |
| next | [GHSA-39w2-rjm5-chcv](https://github.com/advisories/GHSA-39w2-rjm5-chcv) / CVE-2026-94486 | baixa | `>=16.0.0 <16.3.8` | 16.3.8 | Next.js has information disclosure in development server's Model Context Protocol endpoint |
| next | [GHSA-f87g-xv8r-7p7x](https://github.com/advisories/GHSA-f87g-xv8r-7p7x) / CVE-2026-94485 | moderada | `>=16.0.0 <16.3.8` | 16.3.8 | Next.js has information disclosure in App Router metadata image routes via dynamicParams bypass |
| next | [GHSA-mcj8-r9mp-w47p](https://github.com/advisories/GHSA-mcj8-r9mp-w47p) / CVE-2026-94484 | moderada | `>=16.0.0 <16.3.8` | 15.5.27, 16.3.8 | Next.js has cache poisoning in SSG/ISR rendering that leads to cross-user content substitution and persistent denial of service |
| next | [GHSA-cjq9-62q9-8jv4](https://github.com/advisories/GHSA-cjq9-62q9-8jv4) / CVE-2026-94483 | alta | `>=16.0.0 <16.3.8` | 16.3.8 | Next.js has Server-Side Request Forgery in Image Optimization |
| next | [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | crítica | `>=16.0.0 <=16.4.0` | 15.5.28, 16.4.1 | Next.js: Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used |
| next | [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) / CVE-2026-94482 | alta | `>=16.0.0 <=16.4.0` | 15.5.28, 16.4.1 | Next.js: Denial of Service in App Router using Server Actions |
| next | [GHSA-h694-7cp9-m8p3](https://github.com/advisories/GHSA-h694-7cp9-m8p3) / CVE-2026-103004 | moderada | `>=16.3.0 <16.3.8` | 16.3.8 | next.js cache leak across root param values in nested 'use cache' functions |
| next | [GHSA-673q-mjm6-r5xr](https://github.com/advisories/GHSA-673q-mjm6-r5xr) | crítica | `>=16.0.0 <=16.4.0` | 16.4.1 | Next.js: Unauthenticated Remote Code Execution in `use cache` functions returning typed arrays |
| next | [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h) / CVE-2026-119790 | moderada | `>=16.3.0 <=16.4.4` | 16.4.5 | Next.js: Information disclosure across root params when a 'use cache' function is called through unstable_cache() |
| next | [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8) / CVE-2026-119351 | moderada | `>=16.2.0 <=16.4.4` | 16.4.5 | Next.js: Cache leak across root param values in nested 'use cache' functions via delayed inner stream metadata |
| next | [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) / CVE-2026-119347 | moderada | `>=16.0.0 <=16.4.4` | 15.5.29, 16.4.5 | Next.js: SVG rejection bypass in the image optimization |
| next | [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2) / CVE-2026-119346 | moderada | `>=16.0.0 <=16.4.4` | 15.5.29, 16.4.5 | Next.js: HttpOnly cookie exposure through internal response header on Next.js Edge runtime routes |
| next | [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) / CVE-2026-119348 | moderada | `>=16.0.0 <=16.4.4` | 15.5.29, 16.4.5 | Next.js: Cross-client response injection and disclosure in self-hosted Next.js applications forwarding fetched responses |
| next | [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj) / CVE-2026-119349 | moderada | `>=16.0.0 <=16.4.4` | 16.4.5 | Next.js: Cross-user cache disclosure and poisoning in Next.js use cache with binary arguments |
| source-map-js | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) / CVE-2026-93749 | alta | `>=1.0.0 <1.2.2` | 1.2.2 | source-map-js allows event-loop denial of service through indexed source-map section offsets |
| vite | [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv) / CVE-2026-112943 | moderada | `>=8.3.0 <=8.3.2` | 6.4.4, 7.3.7, 8.1.6, 8.2.4, 8.3.3 | launch-editor: escapeCmdArgs() omits % escaping on Windows |
| vite | [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw) / CVE-2026-112944 | moderada | `>=8.3.0 <=8.3.2` | 6.4.4, 7.3.7, 8.1.6, 8.2.4, 8.3.3 | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execution for some editors |
| vite | [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) / CVE-2026-112942 | alta | `>=8.3.0 <=8.3.2` | 6.4.4, 7.3.7, 8.1.6, 8.2.4, 8.3.3 | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows |
| vite | [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) / CVE-2026-112945 | baixa | `>=8.3.0 <=8.3.2` | 6.4.4, 7.3.7, 8.1.6, 8.2.4, 8.3.3 | Vite: Cross origin script execution through Vite custom middleware |
| vite | [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) / CVE-2026-112946 | moderada | `>=8.3.0 <=8.3.2` | 6.4.4, 7.3.7, 8.1.6, 8.2.4, 8.3.3 | Vite: Files outside `server.fs.allow` could be served when project paths match system paths on non-Windows machine |
| vite | [GHSA-vfpm-58rq-9qcg](https://github.com/advisories/GHSA-vfpm-58rq-9qcg) / CVE-2026-112947 | moderada | `>=8.3.0 <=8.3.2` | 8.2.4, 8.3.3 | Vite: First 4 bytes of files outside of `server.fs` setting is exposed by `?vite-wasm-instance` |
| zod | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) / CVE-2023-54404 | alta | `<4.6.6` | 4.6.6 | Zod can exhaust memory while validating oversized constrained collections |

## Bloco 07D

O bloco preserva o package.json e o lockfile do checkpoint a5df135. A auditoria inicial de ambos os recortes retornou zero ocorrências. O ensaio em clone instalou a resolução bloqueada com npm ci; ambiente, versões, avisos e auditoria final constam do registro operacional.

## Bloco 07F

Uma dependência de desenvolvimento passou a ser direta: `meshoptimizer` 1.1.1 (MIT), na versão exata que o lockfile já
resolvia por `@types/three`. O lockfile não ganhou nenhum pacote. A ferramenta só roda em
`scripts/assets/prepare-meshopt-variants.mjs`, para gerar e conferir as variantes; não entra no site.

O decodificador que o navegador executa é o `meshopt_decoder.module.js` distribuído com o Three.js 0.186.1, que já era
dependência de produção. É um WebAssembly embutido no próprio arquivo: nada é buscado em CDN nem em outro servidor, e
ele roda na página, sem workers. Se o navegador não permitir WebAssembly, os modelos comprimidos falham com a
mensagem e o botão "Tentar novamente" dos demais erros de carregamento, e o texto continua acessível.

As variantes são arquivos gerados neste repositório a partir dos originais versionados. O manifesto guarda o SHA-256
da fonte e do resultado, e `--check` refaz cada arquivo e compara os bytes.

Foram avaliadas e não instaladas: `three-mesh-bvh` e o decodificador Draco ([ADR 0018](adr/0018-entrega-comprimida-meshopt.md),
[ADR 0019](adr/0019-clique-e-materiais.md)).

`npm audit` e `npm audit --omit=dev` retornaram zero ocorrências em 10/12/2026, em clone com `npm ci`. O resultado vale
para os avisos publicados até essa data e não certifica a segurança do sistema.

## Blocos 08A e 08B

Nenhuma dependência nova: `package.json` e o lockfile não mudaram. O Design System usa CSS, HTML nativo e o React já
instalado. Bibliotecas de componentes, de ícones e o Storybook foram avaliados e não instalados
([ADR 0021](adr/0021-design-system-proprio.md)).

A fonte Geist (Vercel e Basement.studio, SIL Open Font License 1.1) passou a ser distribuída com o projeto, com a
licença em `src/app/fonts/`. Os ícones, a marca e os desenhos são originais.

`npm audit` e `npm audit --omit=dev` retornaram zero ocorrências em 10/12/2026, em clone com `npm ci`.
