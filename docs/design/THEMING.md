# Temas

| | Claro | Escuro |
| --- | --- | --- |
| Papel | padrão | opcional |
| Produto | sim | **ainda não** |
| Catálogo | sim | sim |

## Como funciona

Um tema é um atributo. `[data-theme="dark"]`, em qualquer elemento, troca as cores semânticas dele
para dentro; sem o atributo, vale o claro. Componentes não sabem em que tema estão, e dois temas
podem conviver na mesma página.

```tsx
<ThemeScope>…</ThemeScope>              // aplica a preferência da pessoa
const { preference, theme } = useTheme(); // "system" → "dark"
setThemePreference("dark");               // "light" | "dark" | "system"
```

A preferência fica no `localStorage` (`bioscale-theme`), sem conta nem servidor. Se o navegador não
deixar guardar, vale até recarregar. Outras abas acompanham, e `system` acompanha o sistema.

**Sem lampejo do tema errado.** O servidor não sabe a preferência e envia o claro. Um script mínimo,
logo na abertura do elemento, corrige o atributo antes da primeira pintura; o React, ao assumir,
parte do mesmo padrão do servidor e em seguida lê a preferência. Não há diferença de hidratação, e a
exceção (`suppressHydrationWarning`) cobre só esse atributo.

O que os testes conferem: todo papel de cor tem valor nos dois temas, todo contraste passa nos dois,
preferências inválidas caem no padrão, e o script e o TypeScript concordam.

## Por que o escuro ainda não está no produto

A cena 3D foi iluminada para um fundo claro. Trocar só o fundo pode tornar ilegíveis as peças escuras
(o nucleossomo, parte dos vasos, o contorno do corpo), e as cores de destaque foram escolhidas para
o branco. Corrigir isso é mexer em luz e materiais, que são do 08C. Até lá, o produto é claro mesmo
em sistemas no modo escuro.

### O que o 08C precisa entregar

1. Luzes por tema. O 08C.2 deixou o contrato (`LightingProfile`), com um perfil só, o claro.
2. Cor de destaque da seleção por tema, com contraste sobre ossos claros e músculos escuros.
3. Verificação das 32 cenas no escuro, uma a uma, começando por neurônio, mielina, nucleossomo e as
   camadas transparentes.
4. A troca de cena já acompanha o tema: desde o 08C.1 o próprio Canvas esmaece, e aparece o fundo.
5. `ThemeScope` no layout raiz, o seletor de tema num lugar do produto e `color-scheme` no `<html>`.

O Canvas é transparente: a cor atrás do modelo já é a do `<body>`, e mudar de tema não exige recriar
o contexto WebGL.

## Alto contraste do sistema

Com cores forçadas pelo sistema (`forced-colors`), os controles usam as do sistema, os estados que
dependiam de fundo ganham contorno, e o BioWave some.
