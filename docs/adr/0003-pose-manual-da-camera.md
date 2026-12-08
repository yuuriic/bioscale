# ADR 0003 — Pose manual da câmera consolidada ao fim do gesto

- **Status:** aceita
- **Data:** 2026-12-08 (Bloco 02)
- **Relacionados:** ARCHITECTURE.md §11.2, §17.5, §17.9

## Contexto

§17.5 deixou em aberto se a pose exploratória do usuário (órbita, zoom,
reposicionamento) é (A) estado lógico da experiência ou (B) estado visual
transitório. O Engine não pode ser escrito por frame, e `reset`, troca de
cena, `back` e futuros deep links precisam de uma fonte da verdade coerente.

## Decisão

Opção **A**, com consolidação discreta:

- Durante o gesto, a pose é estado do rendering; o OrbitControls (do `three`)
  só pede frames.
- No fim do gesto, a pose final é gravada numa única operação,
  `CameraController.setPositionAndTarget`, exposta no `RuntimeCamera`
  (mudança aditiva de API).
- Ao mudar o estado lógico (gesto, `reset`, nova cena), o CameraAdapter
  aplica a pose e os controles adotam **só o alvo**, sem `controls.update()`.
- Limites de distância e de alvo, relativos ao enquadramento da cena, valem
  para os gestos do usuário, não para o Engine.

## Consequências

- `reset` volta ao preset a partir de qualquer pose; entrar numa cena ou
  voltar aplica o preset do destino (o histórico guarda nós, não poses).
- O snapshot e futuros deep links veem a pose consolidada.
- Regressão encontrada na validação no navegador e corrigida: com
  `controls.update()` na adoção, voltar da cena da medula prendia a câmera
  renderizada a 2,249 SU (limite da cena anterior) enquanto o estado lógico
  dizia 3 SU; o picking errava o alvo. Coberta por teste.
- O Bloco 03 define a autoridade sobre a câmera nos modos e a progressão
  por rolagem. [ADR 0006](./0006-controle-guided-explore.md)

## Alternativas consideradas

- **(B) pose só no rendering:** `reset` e troca de cena teriam de "lembrar" e
  sobrescrever uma pose que o Engine não conhece; snapshot e deep links não a
  veriam.
- **Gravar no Engine a cada frame do gesto:** viola §17.5.
- **Amortecimento (damping):** exigiria atualizar os controles a cada frame.
