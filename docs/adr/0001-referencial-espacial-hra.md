# ADR 0001 — Referencial espacial comum dos assets do HRA

- **Status:** aceita
- **Data:** 2026-12-08 (Bloco 02)
- **Relacionados:** ARCHITECTURE.md §21; docs/ASSETS.md, "Referencial espacial compartilhado"

## Contexto

A superfície do corpo e a medula espinal precisam aparecer nas posições
anatômicas corretas, uma em relação à outra. Os dois arquivos vêm do Human
Reference Atlas (HRA), que publica, para cada objeto digital, posicionamentos
(`SpatialPlacement`) do objeto 3D até o corpo de referência
`hra-ccf-body#VHMale`. Ajustar offsets à mão até "parecer certo" inventaria
dados anatômicos.

## Decisão

1. Calcular a transformação objeto → corpo de cada asset com a convenção
   oficial do `hra-api` (`translate(T) · rotateXYZ(R) · scale(S)`, mm → m,
   `global · local`).
2. Aceitar um asset do HRA só se essa transformação for a de referência
   (hoje Rx(−90°), sem translação), verificada por
   `scripts/assets/prepare-hra-asset.mjs` com tolerância de 1e-9.
3. Servir os arquivos no referencial nativo comum, sem transformação em
   runtime e sem ajuste manual.

Para a pele v1.4, a medula v1.1 e o encéfalo v1.4, a transformação é a mesma;
logo, a transformação entre os arquivos é a identidade. O conjunto `united-male`
v1.10 do HRA confirma, de forma independente, a medula e o encéfalo sem
transformação de nó.

## Consequências

- Nenhum posicionamento inventado; a composição é verificável e reprodutível.
- Um asset do HRA com outra transformação faz o script falhar, em vez de
  entrar desalinhado.
- Questão em aberto registrada: no `united-male`, a pele tem uma translação
  de 3,6 mm em X e 0,7 mm em Z ausente dos posicionamentos publicados da pele
  v1.4. Seguimos os posicionamentos publicados.
- O BioScale continua em +Y para cima (o referencial dos arquivos); a
  rotação comum não é aplicada.

## Alternativas consideradas

- **Alinhar visualmente com offsets manuais:** rejeitada (dados inventados).
- **Aplicar a transformação completa ao corpo de referência em runtime:**
  desnecessária enquanto todos os assets compartilham a mesma transformação;
  mudaria o referencial já calibrado das câmeras.
