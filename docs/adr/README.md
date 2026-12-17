# Architecture Decision Records

Decisões arquiteturais registradas a partir do Bloco 02. A fonte de verdade da
arquitetura continua sendo [ARCHITECTURE.md](../ARCHITECTURE.md); cada ADR
registra o contexto, a decisão e as alternativas de uma escolha específica.

| ADR | Decisão | Status |
| --- | --- | --- |
| [0001](./0001-referencial-espacial-hra.md) | Referencial espacial comum dos assets do HRA, sem transformação em runtime | aceita |
| [0002](./0002-picking-anatomico.md) | Picking anatômico por objetos declarados na cena | aceita |
| [0003](./0003-pose-manual-da-camera.md) | Pose manual da câmera consolidada ao fim do gesto (opção A) | aceita |
| [0004](./0004-encefalo-bloqueado-por-licenca.md) | Encéfalo não integrado até haver licença verificável | aceita, aguardando o proprietário |
| [0005](./0005-rotas-e-percurso.md) | Rotas estáticas e percurso de sessão no Experience Engine | aceita |
| [0006](./0006-controle-guided-explore.md) | Controle da experiência guiada, da exploração e das transições | aceita |
| [0007](./0007-representacao-intracelular-esquematica.md) | Representação intracelular esquemática e passagem da reconstrução ao esquema | aceita |
| [0008](./0008-estruturas-moleculares-experimentais.md) | Estruturas moleculares experimentais (PDB) para o nucleossomo e o DNA | aceita |
| [0009](./0009-jornada-completa-e-cabecalhos.md) | Jornada completa do corpo ao DNA e cabeçalhos por jornada | aceita |
| [0010](./0010-fundacao-expansao-anatomica.md) | Integração incremental da anatomia por referencial | aceita |
| [0011](./0011-exploracao-esqueletica-duas-referencias.md) | Exploração esquelética com duas referências anatômicas, sem sobreposição | aceita |
| [0012](./0012-atlas-muscular-bodyparts3d.md) | Atlas muscular no mesmo modelo do atlas esquelético, com contagem e profundidade pelo FMA | aceita |
| [0013](./0013-composicao-musculoesqueletica.md) | Composição integrada dos atlas BodyParts3D | aceita |
| [0014](./0014-exploracao-neuroanatomica.md) | Referências e exploração do sistema nervoso | aceita |
| [0015](./0015-integracao-neuroanatomica-regional.md) | Composição neuroanatômica regional | aceita |
| [0016](./0016-referenciais-dos-sistemas-internos.md) | Referenciais dos sistemas internos | aceita |
| [0017](./0017-integracao-anatomica-global.md) | Composição global por referencial e compartilhamento de camadas | aceita |
| [0018](./0018-entrega-comprimida-meshopt.md) | Entrega comprimida dos modelos com Meshopt, com posições idênticas | aceita |
| [0019](./0019-clique-e-materiais.md) | Clique por blocos de triângulos e materiais compartilhados | aceita |
| [0020](./0020-carregamento-cancelavel.md) | Carregamento cancelável e espera limitada na troca de cena | aceita |
| [0021](./0021-design-system-proprio.md) | Design System próprio, em CSS e HTML nativo | aceita |
| [0022](./0022-biowave-canvas-2d.md) | BioWave em Canvas 2D, com redesenho por área | aceita |
| [0023](./0023-temas-por-atributo.md) | Temas por atributo, com o escuro fora do produto | aceita |
| [0024](./0024-fundo-atras-do-canvas.md) | Ondas atrás do Canvas, e o Canvas que esmaece | aceita |
| [0025](./0025-luz-presa-a-camera.md) | Luz neutra, presa à câmera | aceita |
| [0026](./0026-sombra-de-contato-sem-mapa.md) | Sombra de contato desenhada, sem mapa de sombra | aceita |
| [0027](./0027-acabamento-anatomico.md) | Acabamento anatômico na instância e retenção da superfície humana HRA | aceita |
| [0028](./0028-destaque-por-cor-e-contorno.md) | Destaque por cor e contorno na malha | aceita |
| [0029](./0029-enquadramento-pela-area-util.md) | Enquadramento pela área útil, decidido na aplicação | aceita |
| [0030](./0030-camadas-envolventes.md) | Camadas envolventes, sem novo estado | aceita |
| [0031](./0031-interface-em-volta-do-modelo.md) | A interface em volta do modelo | aceita tecnicamente |
| [0032](./0032-candidato-de-corpo.md) | Candidato de corpo atrás de uma variável | proposta |
| [0033](./0033-interface-consolidada.md) | Interface consolidada: só o que serve ao modelo | aceita |
| [0034](./0034-exploracao-contextual.md) | Exploração contextual e prévias de carregamento | aceita |
