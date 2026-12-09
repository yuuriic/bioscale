# ADR 0015 · Integração neuroanatômica regional

## Contexto

Os atlas esquelético, muscular, encefálico e orbitário usam a distribuição BodyParts3D 4.0. Os onze GLBs da composição regional usam a transformação de origem `[X,Z,-Y]/1000` e preservam a posição relativa dos objetos. A cobertura nervosa periférica qualificada permanece orbitária.

## Decisão

A rota `/explore/head-neuroanatomy` reúne 22 ossos, 52 estruturas musculares, 33 estruturas encefálicas e 31 seleções periféricas, usando os GLBs e mapeamentos das cenas dedicadas. O nó representa a região anatômica cabeça, UBERON:0000033. Os grupos visualmente operáveis pertencem à cena e não criam categorias no grafo.

A abertura carrega lobos cerebrais e órbitas. Crânio, musculatura regional, cerebelo, tronco, estruturas profundas, cavidades e grupo de ramos ciliares são opcionais. O limite de 4 MB de GLB bruto cabe no recorte inicial e evita carregar a musculatura de corpo inteiro. A seleção usa as superfícies existentes, oclusão e lista semântica por camada. Mantêm-se o Engine, os controladores e o Canvas.

A mudança de HRA para BodyParts3D usa navegação por relações com indicação de referencial. A troca entre os contextos BodyParts3D indica a mudança de composição. O encéfalo e o SNP oferecem uma comparação com o esquema de tecido nervoso central por relação científica. O esquema e a reconstrução de motoneurônio de rato são representações didáticas independentes dos volumes anatômicos.

## Evidências e consequências

As provas A a D e os landmarks constam da [documentação neuroanatômica](../anatomy/NEUROANATOMY.md). A oclusão em malhas orbitárias justifica manter crânio e músculos sob demanda. A base do crânio e as fossas foram avaliadas geometricamente. A revisão científica especializada permanece pendente. Nenhum ajuste de posição foi aplicado. A cadeia de direitos do encéfalo HRA continua bloqueada no [ADR 0004](0004-encefalo-bloqueado-por-licenca.md).

Foram preservadas as três jornadas. Os atalhos de Explore dão acesso ao novo percurso regional sem repetir a jornada do corpo ao neurônio.
