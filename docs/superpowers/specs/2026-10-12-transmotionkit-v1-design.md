# TransMotionKit v1 — Design

**Data:** 2026-10-12
**Status:** aguardando revisão
**Escopo:** Spec 1 de 2 — runtime + registro + migração das 5 animações + site completo.

---

## 1. Objetivo

TransMotionKit é uma biblioteca de **transições de página** no modelo do React Bits: o dev navega pela biblioteca, customiza uma transição no navegador e leva **o código-fonte** para o próprio projeto via CLI do shadcn. O site serve ao mesmo tempo como ferramenta pública e como portfólio do autor.

### Critérios de sucesso

1. Um dev com um app Next.js App Router consegue, só seguindo a página Installation, instalar uma transição com `npx shadcn@latest add` e vê-la funcionando na navegação.
2. Adicionar uma animação nova exige criar **uma pasta** em `packages/transitions/transitions/<slug>/` — nada mais é editado à mão.
3. Fora de uma transição, o runtime tem **custo zero**: nenhum elemento no DOM, nenhum loop, nenhum listener ativo.
4. Toda animação respeita o orçamento de performance (seção 6) com seus valores padrão.
5. O site é gerado estaticamente, tem metadata/OG por página e segue a identidade visual da seção 9.

### Decisões tomadas

| Tema | Decisão |
|---|---|
| Distribuição | Copiar/colar via **registro shadcn** servido pelo próprio site (`/r/*.json`). Sem pacote npm. |
| Framework | **Next.js App Router** no lançamento; roteador isolado em um adaptador para permitir outros depois. |
| Estilo do código distribuído | Sem Tailwind e sem CSS externo — estilos inline nos componentes. Sem variantes CSS/TW. |
| Linguagem | **TS e JS**. Fonte única em TS; JS gerado por transpilação no build do registro. |
| Voltar/avançar do navegador | Instantâneo por padrão; opção `animateOnBack`. Transição reversa dedicada fica para o futuro. |
| Idioma do site | Inglês. Textos de animação concentrados nos metadados. |
| Nome | **TransMotionKit** — namespace de registro `@transmotionkit`. |
| Estrutura do site | Segue o React Bits: Home → Library → página da animação + Installation. Identidade visual própria. |
| Identidade visual | Neon minimal sobre ardósia fria (seção 9). |
| Técnica de render | Híbrida: `div` + transform/clip-path por padrão; SVG só quando desenhar um traço é a essência. |
| Barra de rolagem | Continua oculta por enquanto. |
| Elementos no mobile | Sem redução automática; defaults dentro do orçamento, dev ajusta pelas opções. |

### Fora do escopo (v1)

Novas animações (Spec 2), transição reversa no voltar, adaptador React Router, site bilíngue, showcase, changelog, playground, publicação em npm.

---

## 2. Estrutura do monorepo

```
apps/website/                       Next 16 — site TransMotionKit
  public/r/                         ← gerado: registro shadcn (*.json)
  src/app/                          rotas (seção 8)
  src/components/                   UI do site (não distribuída)
  src/generated/catalog.ts          ← gerado: índice do catálogo
packages/transitions/               FONTE de tudo o que é distribuído (substitui packages/transition)
  runtime/
    TransitionProvider.tsx
    TransitionLink.tsx
    TransitionOverlay.tsx
    defineTransition.ts
    types.ts
    adapters/next.ts
    adapters/preview.ts             adaptador usado só pelo site (não distribuído)
  transitions/
    draw/            Draw.tsx · draw.meta.ts
    diagonal-wipe/   DiagonalWipe.tsx · diagonal-wipe.meta.ts
    multi-line/      MultiLine.tsx · multi-line.meta.ts
    square-fill/     SquareFill.tsx · square-fill.meta.ts
  scripts/build-registry.ts
  test/
```

Nomes de pastas e arquivos sem espaços, em kebab-case (pastas) e PascalCase (componentes).

### O que o dev recebe ao instalar

```
components/transmotionkit/
  runtime/            (instalado uma vez, como dependência do item)
    TransitionProvider.tsx
    TransitionLink.tsx
    TransitionOverlay.tsx
    defineTransition.ts
    types.ts
    adapters/next.ts
  transitions/
    Draw.tsx          (um arquivo por animação instalada)
```

Arquivos `*.meta.ts`, `adapters/preview.ts`, testes e scripts **nunca** são distribuídos.

---

## 3. Contrato de uma animação

```ts
// runtime/types.ts
export type TransitionTimelines = {
  cover: gsap.core.Timeline;   // termina com a tela 100% coberta
  reveal: gsap.core.Timeline;  // começa coberta, termina com a tela livre
};

export type TransitionContext = {
  root: HTMLElement;           // container do overlay (escopo de seletores)
  width: number;               // innerWidth lido uma vez antes de animar
  height: number;              // innerHeight lido uma vez antes de animar
  origin: { x: number; y: number }; // ponto do clique
};

export type TransitionDefinition<TOptions extends object> = {
  name: string;
  defaults: Required<TOptions>;
  View: React.ComponentType<{ options: Required<TOptions>; width: number; height: number }>;
  build: (ctx: TransitionContext, options: Required<TOptions>) => TransitionTimelines;
};

export function defineTransition<TOptions extends object>(
  def: TransitionDefinition<TOptions>,
): TransitionDefinition<TOptions>;
```

Regras do contrato:

- `build` cria **ambas** as timelines com `paused: true`, `defaults` (duração/ease compartilhados) e, no `cover`, uma label final `"covered"`.
- `build` não navega, não lê o roteador e não chama callbacks — quem orquestra é o runtime.
- `build` não mede o DOM durante a animação; usa `ctx.width/height` e valores por função (`x: (i) => …`).
- O estado inicial é aplicado dentro de `build` (via `gsap.set`/`fromTo`) antes do primeiro paint.
- `View` renderiza apenas os próprios elementos, com estilos inline; nunca usa classes utilitárias.
- Opções do dev são mescladas com `defaults` pelo runtime antes de chegar em `View`/`build`.

Exemplo de uso no projeto do dev:

```tsx
// app/layout.tsx
<TransitionProvider transition={draw}>
  {children}
</TransitionProvider>

// qualquer lugar
<TransitionLink href="/about">About</TransitionLink>
<TransitionLink href="/work" transition={multiLine} options={{ quantity: 12 }}>Work</TransitionLink>
```

`TransitionProvider` aceita: `transition` (padrão global), `options`, `animateOnBack` (padrão `false`), `reducedMotion` (`"fade"` padrão | `"none"`), `readyTimeout` (padrão `3000` ms). O `TransitionOverlay` é renderizado pelo próprio Provider.

---

## 4. Fluxo de uma transição (runtime)

Estados: `idle → covering → navigating → revealing → idle`.

1. **Clique em `TransitionLink`.** Navegação normal (sem transição, sem `preventDefault`) quando: tecla Ctrl/Cmd/Shift/Alt pressionada, botão ≠ esquerdo, `target` ≠ `_self`, `href` externo ou de outro protocolo, `href` igual à rota atual (mesmo pathname+search), ou estado ≠ `idle`. O `onClick` do usuário roda antes; se ele chamar `preventDefault`, nada acontece.
2. **covering.** O overlay monta (`position: fixed; inset: 0; z-index: 2147483000; pointer-events: auto`), lê `innerWidth/innerHeight` uma vez, chama `build` dentro de `useGSAP({ scope: root })`, aplica `will-change: transform` nos alvos e toca `cover`.
3. **navigating.** Ao terminar `cover`: `adapter.navigate(href)` e `window.scrollTo(0, 0)` instantâneo. Espera `adapter.waitForReady(href)` — no Next: o pathname mudou **e** um `requestAnimationFrame` duplo passou. Timeout de `readyTimeout` ms → segue mesmo assim.
4. **revealing.** Toca `reveal`.
5. **idle.** Desmonta o overlay; o `useGSAP` reverte o contexto (timelines mortas, estilos inline e `will-change` removidos). Foco movido para o primeiro `<main>` (com `tabIndex=-1` temporário) e `document.title` anunciado num `aria-live="polite"` do Provider.

Casos de borda:

| Caso | Comportamento |
|---|---|
| Rota lenta | Cortina fica parada cobrindo até "ready" ou timeout. Nunca revela a página antiga. |
| Erro/404 | Segue o fluxo e revela a página de erro. |
| Voltar/avançar durante transição | Timelines mortas, overlay desmontado, navegação do navegador prevalece. |
| Voltar/avançar sem transição ativa | Instantâneo. Se `animateOnBack`: no `popstate` o overlay monta já coberto (`cover.progress(1)`), espera `waitForReady` e toca só `reveal` — a página nova é revelada, nunca coberta por cima. |
| Provider desmontado | `useGSAP` reverte tudo. |
| `prefers-reduced-motion: reduce` | `reducedMotion: "fade"` → `cover`/`reveal` substituídos por fade de 150 ms de um painel sólido; `"none"` → navegação instantânea. Detectado via `gsap.matchMedia()`. |

Callbacks que rodam após o setup (fim do `cover`, resolução do "ready") são envolvidos em `contextSafe`.

### Adaptadores

```ts
export type RouterAdapter = {
  navigate: (href: string) => void;
  waitForReady: (href: string) => Promise<void>;
  currentHref: () => string;
};
```

- `adapters/next.ts` — `useRouter().push` + `usePathname`/`useSearchParams`. Única parte que importa `next/*`.
- `adapters/preview.ts` (só site) — `navigate` troca a "Page 1/Page 2" simulada; `waitForReady` resolve no próximo frame. Os previews do site usam **o mesmo runtime** com este adaptador, garantindo que o preview mostra exatamente o comportamento real.

---

## 5. As 4 animações da v1

Migração das 5 atuais (Multi Line H e V viram uma só).

| Nome / slug | Categoria | Técnica | Opções (defaults) |
|---|---|---|---|
| **Draw** / `draw` | `draw` | SVG de traço único; `viewBox` = `0 0 width height` com o path escalado para a tela real (sem `preserveAspectRatio="none"`). Cobertura completada por `scale` do traço, não por `strokeWidth` gigante. Revela com `strokeDashoffset`. | `color: "#22D3EE"`, `duration: 1.2` |
| **Diagonal Wipe** / `diagonal-wipe` | `wipe` | 3 faixas `div` largas rotacionadas por `angle`, varrendo com `xPercent`, sequenciadas por position parameter (`"<0.1"`). Saída por `clip-path` animado no container. | `colors: ["#22D3EE", "#252A33", "#0E7490"]`, `angle: 45`, `duration: 0.9` |
| **Multi Line** / `multi-line` | `lines` | N faixas `div` animando `xPercent` (axis `x`) ou `yPercent` (axis `y`), `stagger: { each, from }` nativo. `returnTrip` inverte a saída. | `colors: [3 cores]`, `quantity: 16`, `axis: "x"`, `direction: "forward"`, `staggerFrom: "start"`, `exitFrom: "start"`, `returnTrip: false`, `duration: 0.9` |
| **Square Fill** / `square-fill` | `grid` | Grade de `div`s com `autoAlpha`+`scale`, `stagger: { grid: [rows, cols], from, amount }`. Tamanho do quadrado = `max(squareSize, √(width·height / 60))` para nunca exceder 60 elementos. Saída `same` ou `reverse`. | `color: "#22D3EE"`, `squareSize: 160`, `from: "start"`, `exitMode: "reverse"`, `duration: 1` |

Cores de array são expostas como controles `color` individuais no Studio. No Multi Line, `direction: "forward"` move da esquerda para a direita (axis `x`) ou de cima para baixo (axis `y`); `"backward"` inverte. As cores padrão foram alinhadas à paleta do site; as atuais podem ser reproduzidas pelas opções.

---

## 6. Orçamento de performance

Obrigatório para toda animação. Itens marcados com (auto) são verificados por teste ou pelo `build-registry`.

- **Custo zero ocioso** (auto): após uma transição, nenhum nó do overlay no DOM e nenhuma timeline ativa.
- **Propriedades permitidas:** `x`, `y`, `xPercent`, `yPercent`, `scale*`, `rotation`, `opacity`/`autoAlpha`, `clipPath`. `strokeDashoffset` apenas em SVG de traço único.
- **Proibidas:** `width`, `height`, `top`, `left`, `margin`, `padding`, `strokeWidth` > 100, `filter`, `backdropFilter`, `boxShadow`, canvas com loop permanente.
- **≤ 60 elementos animados** com as opções padrão (auto).
- **Duração total padrão ≤ 2,5 s** (cover + reveal) (auto, via `timeline.duration()` com `paused`).
- `will-change: transform` apenas nos alvos e apenas durante a transição.
- Dependências: somente `gsap` core e `@gsap/react` (hook `useGSAP`, ~1 kb); plugins só se uma animação específica justificar, declarados no item do registro.

Documentação (Installation) traz uma nota de performance: aumentar `quantity`/reduzir `squareSize` eleva o custo e fica a critério do dev.

---

## 7. Registro e metadados

### `*.meta.ts` (não distribuído)

```ts
export default defineMeta({
  slug: "multi-line",
  name: "Multi Line",
  category: "lines",
  description: "Stacked bars sweep across the screen in a staggered wave.",
  controls: [
    { key: "colors.0", type: "color", label: "Color 1" },
    { key: "quantity", type: "number", label: "Quantity", min: 4, max: 40, step: 1 },
    { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
    { key: "axis", type: "select", label: "Axis", options: [{ label: "Horizontal", value: "x" }, { label: "Vertical", value: "y" }] },
    { key: "returnTrip", type: "toggle", label: "Return trip" },
  ],
});
```

`key` aceita caminho com ponto para índices de array. Leitura/escrita é genérica — nenhuma função por controle.

### `scripts/build-registry.ts`

Roda antes de `dev` e `build` do site. Para cada pasta em `transitions/`:

1. Valida (falha o build com mensagem clara): slug único e igual ao nome da pasta; todo `key` de controle existe em `defaults`; todo default numérico dentro de `[min, max]` e alinhado a `step`; `select` com default entre as opções; metadados obrigatórios presentes.
2. Gera `apps/website/public/r/<Name>-TS.json` e `<Name>-JS.json` no formato de item do registro shadcn (`registry-item.json`), com `files` (componente + runtime), `dependencies: ["gsap", "@gsap/react"]` e `registryDependencies` apontando para o item `runtime`.
3. Gera `apps/website/public/r/registry.json` (índice) e `runtime-TS.json`/`runtime-JS.json`.
4. Gera `apps/website/src/generated/catalog.ts` com slug, nome, categoria, descrição, controles, defaults e import do componente.
5. A versão JS é produzida transpilando o TS (TypeScript `transpileModule`, `jsx: preserve`) e formatada.

Comando para o dev: `npx shadcn@latest add https://<domínio>/r/MultiLine-TS.json` (e, com namespace configurado, `@transmotionkit/MultiLine-TS`).

---

## 8. Site

Todas as rotas geradas estaticamente; cada página com `metadata` (title, description, OpenGraph). Toda navegação interna usa o próprio TransMotionKit.

- **`/` Home** — nav (logo · Library · Installation · GitHub), hero "Page transitions for creative devs." com CTA "Browse library" que dispara uma transição real, linha de categorias, bloco "Install the source you need" (CLI, TS/JS), rodapé.
- **`/transitions` Library** — filtro por categoria (gerado do catálogo, sem lista fixa), busca, grade de cards. Cada card tem preview que **só toca quando visível** (`IntersectionObserver`), com no máximo 3 previews tocando simultaneamente; clicar abre a página da animação.
- **`/transitions/[slug]`** — sidebar com todas as transições por categoria (desktop); título, categoria, descrição; abas **Preview / Code**.
  - Preview: palco 16:9 com Page 1/Page 2 simuladas, botão Replay, painel **Customize** gerado dos controles.
  - Code: comando CLI com seletor TS/JS, snippet de uso refletindo as opções alteradas, código-fonte completo do componente (TS ou JS), lista de dependências, link para Installation.
  - Abaixo: "Related transitions" (mesma categoria).
- **`/get-started/installation`** — pré-requisitos, instalar via CLI, adicionar `TransitionProvider` no `app/layout.tsx`, usar `TransitionLink`, opções do Provider, nota de performance, instalação manual (copiar arquivos).
- **404** própria no estilo do site.

Componentes de UI do site ficam em `apps/website/src/components/` separados por área (`layout/`, `library/`, `studio/`, `docs/`, `ui/`). O fundo interativo (DotGrid) é mantido só na Home, redesenhando apenas quando o ponteiro se move, pausado fora da tela e desativado com reduced motion.

---

## 9. Design system

Tokens em `apps/website/src/app/globals.css` via `@theme` (Tailwind 4). Nenhum hex solto em componentes.

| Token | Valor |
|---|---|
| `--color-bg` | `#1A1D23` |
| `--color-surface` | `#252A33` |
| `--color-surface-2` | `#2E3440` |
| `--color-border` | `#374151` |
| `--color-text` | `#F1F5F9` |
| `--color-text-muted` | `#94A3B8` |
| `--color-text-subtle` | `#64748B` |
| `--color-accent` | `#22D3EE` |
| `--color-accent-ink` | `#04141A` (texto sobre acento) |
| `--font-sans` | Inter (`next/font`) |
| `--font-mono` | JetBrains Mono (`next/font`) |
| Raios | `--radius-pill: 999px`, `--radius-card: 12px`, `--radius-control: 8px` |
| Motion de UI | `--ease-out: cubic-bezier(.22,1,.36,1)`, `--duration-fast: 150ms`, `--duration-base: 250ms` |

Estilo: hierarquia tipográfica forte (títulos com tracking negativo), acento ciano usado com parcimônia (CTA, estado ativo, destaque de palavra), botões primários em pílula, cards com borda sutil. Estados obrigatórios em controles interativos: default, hover, focus-visible (anel ciano), active, disabled. Contraste de texto ≥ 4.5:1 sobre `bg` e `surface`. `lang="en"`. Barra de rolagem oculta (decisão atual).

---

## 10. Limpeza

Remover: `apps/website/src/app/lixo/`, `draw2`, `line swarm`, `backgroud home`, `TransitionBackground.tsx`, SVG solto em `[animation]/page.tsx`, dependências `framer-motion`, `@lottiefiles/dotlottie-react`, `jsrepo`. Substituir `packages/transition` por `packages/transitions`. Adicionar `.superpowers/` ao `.gitignore`.

---

## 11. Testes

- **Vitest (jsdom) — runtime:** filtros de clique (modificadores, botão, `_blank`, externo, mesma rota, `onClick` com `preventDefault`); sequência de estados; timeout de `readyTimeout`; reduced motion (`fade`/`none`); cancelamento por `popstate`; desmontagem sem timelines/nós restantes.
- **Vitest — contrato de animação** (para cada pasta, automático): `build` retorna timelines pausadas; `cover` tem label `covered`; elementos animados ≤ 60 com defaults; duração total ≤ 2,5 s; após `revert()` não restam estilos inline.
- **Vitest — build-registry:** validações falham com entradas inválidas; JSON gerado bate com o schema do item shadcn; saída JS compila.
- **Playwright — smoke do site:** todas as rotas renderizam; transição real de ponta a ponta (Home → Library) termina sem overlay no DOM; `/r/registry.json` e itens servidos.
- **Teste de instalação:** app Next limpo + `npx shadcn add` apontando para o registro local → `next build` passa e uma navegação com `TransitionLink` executa a transição.

---

## 12. Futuro (fora desta spec)

- Spec 2: novas animações sobre o contrato e orçamento definidos aqui.
- Transição reversa no voltar (tocar `cover`/`reveal` com `.reverse()` ou variante dedicada).
- Adaptador React Router (Vite).
- Site bilíngue (EN + PT).
