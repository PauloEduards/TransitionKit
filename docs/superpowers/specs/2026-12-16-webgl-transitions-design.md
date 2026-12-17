# Transições WebGL — design

**Data:** 2026-12-16
**Base:** `2026-10-12-transmotionkit-v1-design.md` (runtime, registro, orçamento de performance). Este documento só descreve o que muda.

## 1. Intenção

O React Bits lançou um `ShaderTransition` com 5 efeitos (liquid, melt, pixels, ink, slices) que podem ser preenchidos com cor ou com uma foto. A comparação com as transições atuais da biblioteca mostrou o seguinte:

- O **runtime do TransMotionKit é melhor**: tem custo zero parado, adapter de router, timeout, tratamento do voltar do navegador, foco e aria-live, e fallback em erro. O do React Bits não tem timeout e mantém o contexto WebGL vivo o tempo todo.
- Os **efeitos do React Bits são inalcançáveis em DOM**: ruído, líquido e tinta calculados por pixel na GPU, com custo fixo por pixel.
- Animar só `transform`/`opacity` em DOM é o caminho mais barato para efeitos geométricos. Efeitos que repintam a tela a cada frame (clip-path complexo, traço gigante) são onde um shader ganha.

Decisão do autor: a biblioteca passa a ter **dois motores sobre o mesmo runtime**. Um é o atual, DOM/SVG animado pela GSAP. O outro é novo: WebGL, com um shader desenhado num canvas. A vitrine passa a mostrar, em cada transição, uma tag do motor com uma explicação no hover.

O porquê é dar mais qualidade visual e desempenho à biblioteca, e ter efeitos que chamam atenção numa vitrine que também serve de portfólio.

## 2. Objetivos

1. Cinco transições WebGL novas, inspiradas visualmente nas do React Bits: **Liquid, Melt, Pixels, Ink, Slices**. Cada uma tem modo **cor** e modo **foto**.
2. Uma tag de motor (**GSAP** ou **WebGL**) em cada card da biblioteca e na página de cada transição, com um tooltip explicando o que significa.
3. O dev instala uma transição WebGL com `npx shadcn add` do mesmo jeito que instala uma GSAP, e usa com o mesmo `TransitionLink` e o mesmo `TransitionProvider`.
4. As transições WebGL respeitam um orçamento de performance próprio (seção 7), verificado automaticamente onde der.

## 3. Não-objetivos

- Upload de imagem no studio. O site usa uma foto fixa, e o dev passa a URL dele no código.
- O efeito "depth" do React Bits (a página encolhe e escurece por baixo). O runtime não controla o conteúdo da página, e o escurecimento usa `filter`, que o orçamento proíbe.
- A simulação de fluido do *liquid* (`codigo-reactBits-fluid.ts`: várias passadas, texturas float, framebuffers). **Decisão do autor:** nesta versão o Liquid usa a variante por ruído, para manter os 5 efeitos com a mesma estrutura (um shader cada, sobre o mesmo helper). O fluido entra depois, como upgrade isolado do Liquid, num arquivo só dele e com fallback para o ruído em GPUs sem suporte a texturas float.
- Filtro da biblioteca por motor. Pode vir depois.
- Melhorias nas transições GSAP existentes (usar `origin`, `direction`, tirar repintura do circle, draw e diagonal-wipe). São o **passo 2**, num design próprio.
- Um único componente com seletor de efeito, como no React Bits. Cada efeito é uma transição separada.

## 4. Anti-objetivos (falharia mesmo funcionando)

- Copiar o GLSL do React Bits. Ele é só referência visual: os shaders são escritos do zero, no padrão de código da biblioteca.
- Deixar contexto WebGL, canvas ou loop de `requestAnimationFrame` vivo depois da transição. A regra de custo zero parado vale para os dois motores.
- Tela coberta presa, ou overlay bloqueando cliques, quando o WebGL falha. A navegação sempre acontece.
- Instalar código WebGL no projeto de quem só usa transições GSAP.
- Shader ilegível. O dev precisa conseguir abrir o arquivo e entender onde mudar cor, velocidade e forma.

## 5. Abordagens consideradas

| Abordagem | Como funciona | Troca | Decisão |
|---|---|---|---|
| **A) Dois motores, um runtime** | Uma transição WebGL implementa o mesmo `TransitionDefinition`. O `View` renderiza um `<canvas>`, e o `build` devolve timelines GSAP `cover`/`reveal` que animam um objeto de progresso. Cada frame redesenha o shader. | Exige um helper WebGL, um orçamento para canvas e um fallback. Ganha efeitos orgânicos sem mexer no fluxo de navegação. | **Escolhida pelo autor** |
| B) Só DOM | Trazer só as ideias do React Bits (origin, direction, camadas) para as transições GSAP. | Mais simples, mas efeitos orgânicos ficam fora da biblioteca. | Descartada |
| C) Adotar o modelo do React Bits | Componente que envolve a página, contexto persistente, `run(update)` imperativo. | Perde timeout, popstate, foco, contained e custo zero parado. | Descartada: o runtime atual é superior |

Dentro de A, cada efeito é uma transição própria, e não um componente com seletor. Isso dá 5 cards na vitrine, o dev instala só o shader que usa, e cada arquivo fica legível.

## 6. Design

### 6.1 Arquitetura

```
packages/transitions/
  runtime/                     ← sem mudanças de fluxo; ajustes pequenos em 6.4
  webgl/                       ← NOVO: helper compartilhado, item de registro próprio
    createShaderStage.ts         compila, cria triângulo de tela cheia, uniforms, textura, resize, dispose
  transitions/
    liquid/  Liquid.tsx  liquid.meta.ts
    melt/    Melt.tsx    melt.meta.ts
    pixels/  Pixels.tsx  pixels.meta.ts
    ink/     Ink.tsx     ink.meta.ts
    slices/  Slices.tsx  slices.meta.ts
```

Cada transição WebGL contém o próprio fragment shader (string GLSL) e usa `createShaderStage` para todo o encanamento WebGL. O helper é publicado como item de registro separado (`webgl-TS`/`webgl-JS`). Só as transições WebGL o declaram em `registryDependencies`, além do `runtime`. Quem só usa GSAP não recebe o helper.

### 6.2 Contrato de uma transição WebGL

Usa o mesmo `defineTransition`:

- **`View`**: um `<canvas>` absoluto cobrindo o overlay, com `aria-hidden`. O tamanho de desenho é calculado a partir de `width`/`height` e do DPR (regra em 6.6).
- **`build(ctx, options)`**: pega o canvas dentro de `ctx.root` e cria o stage. Devolve:
  - `cover`: timeline que anima `{ progress: 0 → 1 }` com `phase = 0`. Em cada `onUpdate`, desenha. Termina com a tela 100% coberta. Tem o label `covered`.
  - `reveal`: timeline que anima `{ progress: 0 → 1 }` com `phase = 1` e desenha. Termina com o canvas totalmente transparente.
- A easing fica na timeline GSAP. O shader recebe o progresso já suavizado.
- **Limpeza:** o stage se descarta quando o overlay desmonta (programa, buffers, texturas e `WEBGL_lose_context.loseContext()`). Isso é feito pelo revert do `useGSAP`, via o contexto GSAP do `build` (por exemplo `gsap.context().add(() => () => stage.dispose())`) ou por um mecanismo equivalente que o construtor escolher. O resultado exigido: nenhum contexto WebGL vivo depois do `idle`.

### 6.3 Opções (iguais nas 5)

```ts
type ShaderOptions = {
    /** [cor da primeira camada, cor da camada que cobre a página]. */
    colors?: [string, string];
    /** "color": cobre com colors[1]. "image": cobre com a foto. */
    fill?: "color" | "image";
    /** URL da foto, usada quando fill = "image". */
    image?: string;
    /** Segundos de cada metade (cover, reveal). */
    duration?: number;
    /** Atraso da segunda camada, 0–0.6 da metade. */
    layerDelay?: number;
    /** Suavidade da borda em movimento, 0–2. */
    softness?: number;
};
```

- Valores padrão da definição: `fill: "color"`, `image: ""`. As cores e a duração ficam a critério do construtor por efeito. A soma de cover e reveal deve ficar ≤ 2,5 s.
- **Modo foto:** a imagem é escalada como `cover` e centralizada. Começa a carregar quando o overlay monta. Enquanto não carrega, ou se falhar, usa `colors[1]`. Nunca bloqueia nem atrasa a transição. Usa `crossOrigin = "anonymous"`. A documentação avisa que a imagem precisa estar no mesmo domínio ou ter CORS.
- **Origem:** Liquid, Pixels e Ink nascem de `ctx.origin`. Melt e Slices ignoram a origem.
- **Direção:** Melt e Slices invertem o sentido quando `ctx.direction === "back"`. As outras ignoram.

### 6.4 Mudanças no runtime

1. **`TransitionContext.origin` passa a ser relativo ao overlay.** Hoje são coordenadas do clique na janela. No modo `contained` (previews), isso cai fora do stage. O runtime converte a origem para coordenadas do overlay. Quando não há clique (previews, voltar do navegador), a origem é o centro do overlay. Nenhuma transição GSAP usa `origin` hoje, então a mudança não quebra nada.
2. **`TransitionContext.direction: "forward" | "back"`.** Vale `"back"` no modo `back`, ou seja, voltar do navegador com `animateOnBack`.
3. **Fallback sem WebGL2.** `TransitionDefinition` ganha o campo opcional `supported?: () => boolean`. As transições WebGL implementam com um teste de `webgl2` feito uma vez e guardado em cache. No `navigate`, se `supported()` for falso, o runtime usa o modo `"fade"` que já existe. Se o `build` falhar mesmo assim (contexto perdido, shader não compila), o caminho de erro atual continua valendo: limpa e navega.
4. **`fadeColor`** passa a usar a cor que de fato cobre a página. Proposta: o campo opcional `coverColor?: (options) => string` na definição, com o comportamento atual como padrão. As WebGL devolvem `colors[1]`.
5. **`willChange`:** o runtime já só aplica em alvos `Element`. Timelines que animam um objeto comum não têm alvos, e isso deve continuar sem erro.

### 6.5 Os cinco efeitos (referência visual)

O construtor recria o comportamento a partir da referência em `docs/superpowers/cods/codigo-reactBits-ShaderTransition.tsx`, sem copiar o código.

| Efeito | Comportamento | Origem | Direção | Categoria |
|---|---|---|---|---|
| **Liquid** | Mancha de bordas onduladas que se expande a partir do clique, em duas camadas (a segunda atrasada), com sombra suave na borda. Variante por ruído; a simulação de fluido fica para depois (seção 3). | sim | não | `organic` |
| **Melt** | Frente de "derretimento" com gotas e fios descendo do topo. | não | sim | `organic` |
| **Pixels** | Grade de quadradinhos arredondados que crescem com atraso pela distância ao clique, mais um pouco de ruído. | sim | não | `grid` |
| **Ink** | Tinta com bordas turbulentas (ruído com distorção de domínio) que se espalha a partir do clique. | sim | não | `organic` |
| **Slices** | Faixas inclinadas que descem uma após a outra. | não | sim | `wipe` |

O reveal desfaz o cover visualmente: a mesma forma, abrindo a partir do mesmo ponto ou na mesma direção.

### 6.6 Desempenho do canvas

- **Resolução:** `min(devicePixelRatio, 2)`, com teto total de **2,1 milhões de pixels** por frame (por volta de 1920×1080). Acima disso, a resolução de desenho é reduzida proporcionalmente e o CSS estica o canvas. Efeitos de borda suave toleram bem essa redução.
- **Frames:** só se desenha dentro do `onUpdate` das timelines. Não existe `requestAnimationFrame` próprio.
- **Uniforms constantes** (cores, resolução, origem, efeito) são enviados uma vez no `build`. Por frame, só o progresso, a fase e o tempo.
- **Compilação no clique:** o contexto nasce com o overlay, então o shader compila no clique. O construtor **mede** o tempo entre o clique e o primeiro frame num notebook com GPU integrada. Se passar de **50 ms**, implementa um aquecimento, por exemplo compilar num contexto descartável no hover do `TransitionLink` ou em `requestIdleCallback` para aproveitar o cache de programas do navegador. A escolha da estratégia é do construtor, desde que nenhum contexto fique vivo depois.
- O orçamento GSAP de ≤ 60 elementos animados não se aplica (o WebGL tem 0 elementos animados). Os limites de duração e de propriedades proibidas continuam valendo.

### 6.7 Tag de motor na vitrine

- `TransitionMeta` ganha `engine: "gsap" | "webgl"`, obrigatório. As 5 existentes recebem `"gsap"`, as novas `"webgl"`. O `CatalogEntry` e o `catalogModule` do `build-registry` repassam o campo, e o `validate` recusa meta sem `engine`.
- **Onde aparece:** no `TransitionCard`, ao lado da categoria, e no topo da página da transição (`TransitionStudio`).
- **Visual:** um selo pequeno, tipo chip, no estilo do site. O texto é **GSAP** ou **WebGL**. As cores dos dois selos se distinguem, mas sem chamar mais atenção que o nome da transição.
- **Tooltip** (texto do site em inglês, como o resto):
  - GSAP: *"Animated with HTML/SVG elements driven by GSAP. Lightweight, runs in every browser, easy to tweak in code."*
  - WebGL: *"Drawn by the GPU in a WebGL shader. Allows organic effects like liquid and ink at a fixed cost per pixel. Needs WebGL2; falls back to a fade without it."*
- **Acessibilidade:** o card inteiro já é um link, e não pode ter um elemento interativo dentro de outro. Então a tag não é focável. O tooltip aparece no hover da tag (CSS ou JS leve), e o texto também entra na descrição acessível do card (por exemplo `aria-describedby`), para quem navega por teclado ou leitor de tela. Na página da transição, onde a tag não fica dentro de um link, ela pode ser focável e mostrar o tooltip no foco.

### 6.8 Studio, previews e snippet

- **Controles** (meta): `Fill` (select: Color / Photo), `Color 1`, `Color 2`, `Duration`, `Layer delay`, `Softness`.
- **Foto do site:** `apps/website/public/media/tk-cover.jpg` (monograma TK, 16:9). O meta ganha o campo opcional, só do site, `previewOptions?: Partial<options>` (aqui `{ image: "/media/tk-cover.jpg" }`). O studio e os previews mesclam esse campo sobre `defaults`. Assim, escolher "Photo" já mostra o TK.
- **Snippet de uso:** não pode vazar `/media/tk-cover.jpg` para o código do dev. Quando `fill` é `"image"`, o snippet mostra `image: "/your-image.jpg"` com um comentário.
- **Previews simultâneos:** o `previewBudget` já limita a 3 animando ao mesmo tempo, o que dá no máximo 3 contextos WebGL, bem abaixo do limite dos navegadores (~16).

### 6.9 Registro e instalação

- O `emit.ts` gera `webgl-TS.json`/`webgl-JS.json` com `webgl/createShaderStage.ts`.
- Itens de transição WebGL: `registryDependencies` = `[runtime, webgl]`, e `dependencies` continua `["gsap", "@gsap/react"]`.
- O caminho de import no arquivo instalado é reescrito como já é feito com `../../runtime/` (agora também `../../webgl/`).
- A página Installation ganha uma nota: transições WebGL precisam de WebGL2 (e caem para fade sem ele), e a imagem precisa estar no mesmo domínio ou ter CORS.

## 7. Testes e verificação

- **Contrato (Vitest, jsdom):** as transições WebGL passam pelos mesmos testes de duração e de propriedades proibidas. O jsdom não tem WebGL, então o construtor escolhe entre um stub mínimo de `WebGL2RenderingContext` e testar o helper separadamente. O teste precisa provar que `build` devolve as timelines e que a limpeza chama `loseContext`.
- **Runtime:** testes novos para a origem relativa ao overlay, para `direction` no modo `back` e para `supported() === false` usar fade.
- **Registro:** os itens `webgl-*` são gerados, as WebGL dependem deles e as GSAP não. Meta sem `engine` é recusada.
- **Snippet:** `fill: "image"` nunca mostra o caminho do site.
- **Playwright:** uma transição WebGL de ponta a ponta termina sem canvas nem overlay no DOM. O Chromium headless tem WebGL via SwiftShader.
- **Manual:** as 5 rodam a 60 fps num notebook com GPU integrada em 1080p, e o tempo do clique ao primeiro frame é medido (6.6).

## 8. Fica com o construtor

- O GLSL de cada efeito, as cores padrão e as durações (dentro de 2,5 s no total).
- A forma do `createShaderStage` (API, nomes), desde que cuide do encanamento e o arquivo de cada transição fique legível.
- O mecanismo exato de descarte ligado ao revert do `useGSAP`.
- O stub de WebGL nos testes.
- Se e como aquecer a compilação (6.6), conforme a medição.
- O estilo visual exato do chip e do tooltip, seguindo os tokens do site.
