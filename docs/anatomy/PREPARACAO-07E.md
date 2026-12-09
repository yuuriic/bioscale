# Preparação do Bloco 07E · Integração anatômica

O [inventário de sistemas internos](INTERNAL-ORGANS.md) identifica sete sistemas, os referenciais separados e as lacunas. Os manifestos registram as partes disponíveis. A próxima integração deve fazer avançar primeiro regiões com critérios verificáveis e com uso educacional claro.

| Referência | Região candidata | Inspeção necessária |
| --- | --- | --- |
| HRA Visible Human Male | Tórax e pescoço | Coração, laringe, volumes pulmonares, vias aéreas e limites de oclusão da superfície. Vasculatura masculina mantém a pendência documental |
| HRA Visible Human Male | Abdome | Fígado, pâncreas, intestino delgado, rins e baço. Revisar zonas de sobreposição, continuidade aparente e separação visual da cápsula hepática. Cólon segue retido |
| HRA Visible Human Male | Pelve | Bexiga, ureteres, próstata, recorte seminal e pelve óssea. Estruturas pequenas internas exigem seleção semântica e testes de oclusão |
| HRA Visible Human Female | Pelve independente | Útero, tubas e ovários. Qualificar bexiga e eventual superfície feminina no mesmo referencial antes de adicionar. Priorizar relações espaciais verificáveis |
| BodyParts3D | Tórax e abdome independentes | Avaliar composição de grandes vasos, trato gastrointestinal e suprarrenais com ossos e músculos no mesmo referencial. Conferir landmarks e diferenciar trajetos de malha e função |
| BodyParts3D | Cabeça e pelve independentes | Avaliar hipófise e pineal com encéfalo e crânio, e os genitais masculinos com a pelve óssea. Registrar continuidade apenas quando a fonte identificar o trajeto |
| HRA × BodyParts3D | Navegação entre referências | Manter mudança explícita. A composição geométrica requer registro validado e justificação científica por região |

Preservar carregamento inicial do corpo existente. Dimensionar as regiões por transferência, draw calls, custo de transparência, número de seleções e completude científica. Medir primeiro a disponibilidade visual por região e usar cache compartilhado do catálogo sem duplicação. O orçamento deve incluir recursos de GPU e a estabilização da memória após aquecimento e alternância repetida. O carregamento de todas as regiões em paralelo é apenas um caso de ensaio de limite.

Manter as relações no grafo com proveniência e distinguir os novos recortes anatômicos dos esquemas, reconstruções experimentais e representações moleculares. Candidatos a ligações futuras incluem tecido muscular cardíaco, epitélio respiratório, parênquima hepático, epitélio e parênquima renal, tecido glandular, tecido linfoide e epitélios reprodutivos. Ligação futura requer fonte científica e representação verificada. Picking por lista de estruturas visíveis e teclado deve permanecer disponível em telas pequenas, ao lado da seleção no Canvas.
