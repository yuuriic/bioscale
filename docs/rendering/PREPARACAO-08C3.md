# Preparação do Bloco 08C.3 e seguintes

O que os blocos 08C.1 e 08C.2 deixaram pronto, o que limita os próximos e o que se recomenda. **Nada do
08C.3 ao 08C.7 foi iniciado.**

## Ponto de partida

| | Situação |
| --- | --- |
| Luz | um perfil, preso à câmera, curva Neutral ([LIGHTING.md](LIGHTING.md)) |
| Profundidade | sombra de contato no corpo; sem mapa de sombra nem oclusão ([VISUAL-DEPTH.md](VISUAL-DEPTH.md)) |
| Fundo | branco gelo e BioWave ([BIOWAVE-INTEGRATION.md](../design/BIOWAVE-INTEGRATION.md)) |
| Materiais, modelos, câmera, destaque | iguais aos do 07F |
| Comparar mudanças | `/design-system/environment`, no catálogo |

## Os materiais hoje

Dos 195 arquivos publicados (variantes e originais):

| | |
| --- | --- |
| Materiais | 450, todos não metálicos e opacos |
| Coordenadas de textura (UV) | **nenhum arquivo tem** |
| Texturas | nenhuma |
| Cor por vértice | 4 arquivos |
| Rugosidade | 0,25 a 0,85; a maioria entre 0,45 e 0,82 |
| Normais | todos, suaves |

| Limitação | Consequência |
| --- | --- |
| Sem UV | textura comum é impossível. Restam cor por vértice, projeção triplanar ou refazer a malha |
| Uma cor por estrutura | ossos, pele e órgãos parecem moldados numa peça só |
| Rugosidade quase igual em tudo | osso, músculo e mucosa refletem a luz do mesmo jeito: aparência plástica |
| Saturação alta em músculos e órgãos | é **convenção documentada**, não descuido. A curva Neutral a deixou mais visível |
| GLBs imutáveis, com hash registrado | ajustes de material devem ser feitos na cena, não no arquivo |

## 08C.3 — Materiais

Por ordem de ganho sobre risco:

| | O que | Ganho | Risco |
| --- | --- | --- | --- |
| 1 | Rugosidade por tipo de tecido, na montagem do material | médio: separa osso, músculo, mucosa e pele | baixo: não muda a cor |
| 2 | Saturação de músculos e órgãos | alto | **científico**: muda legendas e [ASSETS.md](../ASSETS.md); revisar antes |
| 3 | Escurecer cavidades com cor por vértice, calculada uma vez fora do navegador | alto no atlas: a oclusão que faltou, sem custo por quadro | médio: gera variantes novas; pode sugerir relação que não existe |
| 4 | Variação de tom procedural, sem UV | baixo a médio | shader próprio; não tem verdade anatômica |

Cuidados:

- O material é compartilhado por estrutura e estado ([ADR 0019](../adr/0019-clique-e-materiais.md)): 95 no
  atlas, e não 727. Um ajuste por tecido entra no mesmo lugar, sem multiplicá-los.
- Cada tipo novo de material é mais um programa da placa, a 40 ms na primeira vez.
- Distinguir o que é medida, reconstrução e esquema. Um esquema muito realista engana.

## 08C.4 — Superfície humana

| Problema | Origem |
| --- | --- |
| Uma cor só, sem poros nem variação | material e falta de UV |
| Rosto rígido, sem olhos nem cabelo | malha: é um molde do Visible Human |
| Emenda atrás dos joelhos e nas costas | malha. Antes escondida no escuro; **agora visível** |
| Cabeça cônica, mãos espalmadas | malha |

A luz melhorou volume, costas e assentamento. Não há mais o que ela possa fazer: **o próximo ganho exige
outra malha ou um retrabalho desta**. O alinhamento com medula, esqueleto e órgãos é exato hoje, e
qualquer troca precisa provar que continua.

Licença que permita publicar e uso comercial: CC0, CC BY ou comprada. O arquivo local bloqueado
(`human-body-surface.v1.glb`) continua fora.

## 08C.5 — Destaque

A emissão azul continua a mesma e ficou mais visível em sete de oito cenas medidas (ΔE 38 contra 27 nos
ossos, 38 contra 25 no encéfalo). Problemas herdados, para o redesenho:

- azul sobre vasos e linfáticos azuis ou arroxeados;
- neurônio: ΔE 13, o mais fraco;
- só cor: falta um segundo sinal, como contorno ou esmaecer o resto;
- `bony-pelvis` e `intervertebral-disks` selecionados no atlas não acendem nada.

Contorno por pós-processamento redesenha a cena: no atlas, dobra o custo do quadro, como a oclusão. Um
contorno por geometria invertida custa só a estrutura selecionada.

## 08C.6 — Câmera e enquadramento

- O painel cobre a direita no computador e a base no celular; muitas cenas abrem centradas na tela toda.
- A máscara das ondas é fixa e centrada. Se o enquadramento mudar de centro, mudar junto
  (`--model-center`, em `experience-backdrop.module.css`).
- A sombra de contato aparece no enquadramento atual do corpo; um mais fechado a cortaria.

## 08C.7 — Validação visual

Reaproveitar a matriz deste bloco: as 32 cenas em quatro composições e quatro tamanhos, e as medidas de
volume, cor e borda de [LIGHTING.md](LIGHTING.md#comparação). Faltam: aparelho físico, Firefox, Safari,
leitor de tela, e o olhar de um especialista sobre as cores.

## Quanto sobra

Limite: 6,9 ms de CPU por quadro no atlas completo, a 144 Hz.

| Usado | CPU, p95 | Sobra |
| --- | ---: | ---: |
| Atlas completo girando, com ondas | 3,6 ms | 3,3 ms |
| O mesmo, se a cena fosse desenhada duas vezes | cerca de 7 ms | **nada** |

Efeitos por pixel têm folga no computador medido. Efeitos que **redesenham a cena** (oclusão, sombra,
contorno por pós-processamento) não cabem no atlas. Num celular, nada disso foi medido.
