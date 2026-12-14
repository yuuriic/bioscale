# Candidatos de superfície humana

> Esta triagem é de pele sobre os órgãos HRA. A troca do corpo inteiro, avaliada no Bloco 09, está em
> [BODY-CANDIDATES.md](BODY-CANDIDATES.md).

As opções abaixo foram triadas para um adulto em pose neutra, com mãos, pés, olhos e face naturais, continuidade de malha, disponibilidade no navegador, licença de redistribuição, origem verificável e custo de carregamento controlado. A pose, lateralidade e relação com órgãos devem ser verificadas na mesma referência antes de uma troca.

| Fonte | Estado | Licença, atributos e restrições relevantes |
| --- | --- | --- |
| HRA Skin Male v1.4, variantes BioScale v2 e v3 | Elegível | CC BY 4.0, atribuição HRA/NLM. Modificação e redistribuição comercial permitidas. Sem UV, mapas, rig ou peças oculares no GLB da superfície. Referencial masculino utilizado no produto. |
| NLM Visible Human Project | Experimental como fonte | Dados de imagem e termos de acesso da NLM. Exige segmentação, reconstrução e qualificação de qualquer malha derivada. |
| MakeHuman core, malha base OBJ | Experimental independente | Malha base CC0 no repositório oficial. 19.158 posições, 21.334 registros UV e 18.486 faces OBJ incluindo auxiliares, 1.749.303 bytes. Nenhum mapa inspecionado ou publicado. A base tem grupos auxiliares para os olhos e articulações. Identidade e registro HRA ausentes. |
| MPFB | Experimental independente | Software e assets seguem termos distintos. A base e assets centrais indicados pelo projeto permitem exportação. Atribuição, direitos de redistribuição e uso comercial de pacotes de terceiros dependem do item, incluindo pele, cabelo, olhos e rig. |
| BodyParts3D | Rejeitado para troca HRA | Distribuição v4.0 e termos próprios. Atlas separado, transformação e coordenadas próprias. As representações da superfície exigiriam qualificação específica e registro preexistente para uso com órgãos HRA. |
| Z-Anatomy | Bloqueado para publicação | A cadeia inclui fontes e versões com licenças distintas. A compatibilidade deve ser verificada para o arquivo exato e seus derivados. O v1 histórico permanece bloqueado. |
| AnatomyTOOL | Bloqueado para troca | Licenças por item, incluindo condições distintas para derivados. Nenhuma superfície adulta com cadeia de proveniência e registro HRA confirmados na triagem. |
| NIH 3D | Bloqueado para troca | Catálogo e plataforma de autoria. A própria entrada do HRA remete à fonte de referência. Um upload de terceiros exige verificação individual de licença e origem. |
| SMPL clássico | Bloqueado para publicação | Termos acadêmicos e modalidades comerciais separadas. A malha neutra paramétrica demanda qualificar a licença da versão, textura, pesos e exportação. Sem correspondência com o indivíduo HRA. |
| Daz, opções comerciais | Bloqueado para publicação | Licença interativa depende do item. Direitos de servir GLBs brutos aos usuários, texturas, derivados, rig e custo precisam ser confirmados com o fornecedor. Nenhuma aquisição efetuada. |

Contagem de fontes na matriz de acordo com a estratégia de troca HRA. Dez pesquisadas, uma elegível, três experimentais independentes ou como fonte, cinco bloqueadas, uma rejeitada. Alternativas não inspecionadas têm dimensões, peso final, material e rig indeterminados. Valores comerciais e custos variam por modalidade e item.

A avaliação local do MakeHuman usou apenas `base.obj` do commit `3c701a8e52f09e69922e8b598d23be2d7dfc49e3`, SHA-256 `8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c`. A licença permite reutilizar essa malha. Registro, proporções e compatibilidade clínica permanecem por demonstrar. A malha não faz parte da build.

[HRA Skin Male](https://doi.org/10.48539/HBM953.DCMN.563) · [NLM Visible Human Project](https://www.nlm.nih.gov/research/visible/getting_data.html) · [Licença dos assets MakeHuman](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md) · [Termos de exportação e venda MPFB](https://www.makehumancommunity.org/mpfb/faq/can_i_sell_models.html) · [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) · [AnatomyTOOL](https://anatomytool.org/) · [NIH 3D](https://3d.nih.gov/) · [SMPL](https://smpl.is.tue.mpg.de/faq.html) · [Daz](https://www.daz3d.com/daz-licenses#interactive)
