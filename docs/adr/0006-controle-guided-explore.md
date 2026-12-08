# ADR 0006 — Controle da exploração, da jornada e das transições

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [Arquitetura §12](../ARCHITECTURE.md#12-interaction-model), [ADR 0003](./0003-pose-manual-da-camera.md)

## Decisão

- Em Explore, o usuário escolhe os destinos, a seleção, as layers e a
  câmera. Órbita, zoom e reposicionamento consolidam a pose ao fim do
  gesto. Restaurar visualização reaplica o preset da cena.
- Em Guided, o contrato `GuidedStep` escolhe cena, assunto, enquadramento,
  layers e destaque. A página permite rolagem, toque, teclado, links de
  etapa e saída para Explore. Gestos de câmera e picking ficam desabilitados.
  A observação do meio do viewport produz mudanças discretas. A rolagem é
  nativa e dispensa GSAP, ScrollTrigger e Lenis.
- A cena lógica muda pelo Experience Engine. O rendering controla cobertura,
  cena visível, espera de assets e pose de transição. O driver suspende o
  Adapter até a troca terminar. Mudanças rápidas usam o destino mais recente.
  Uma aproximação sem o foco do novo destino passa à cobertura. O retorno
  antecipado interpola a pose da cena ainda visível. O controle manual
  retorna após a apresentação e o encerramento do gesto interrompido.
- Entrar em Guided aplica a primeira etapa ou a etapa do fragmento. Explorar
  a cena ativa preserva o estado lógico da pose e das layers e devolve
  o controle manual ao fim da apresentação em andamento. Movimento reduzido
  usa troca imediata. Um único Canvas persiste nos dois modos.

## Consequências

O Engine recebe eventos semânticos discretos. A máquina de apresentação
permite testar cancelamento, inversão, carregamento e cortes isoladamente.
O contrato de transições descreve os focos sem alterar o grafo científico.
Ambientes com WebGL por software permitem testar os fluxos e o ciclo de vida
sem estabelecer métricas de GPU física.
