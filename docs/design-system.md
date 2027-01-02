# Design System — DevMind 1.4.0

## Referências de pesquisa

<!-- AGENTE 02: inicio -->

> **Como esta pesquisa foi feita:** os links oficiais abaixo foram verificados por requisição HTTP e respondem (200/202; 403 = bloqueio de bot, não link quebrado). O conteúdo das páginas **não** foi lido ao vivo — a análise vem do meu conhecimento de cada produto e de padrões de UI/UX consolidados (até outubro de 2026). Nenhum texto, logo, ilustração ou layout foi copiado; o que segue são **padrões funcionais** reaplicados de forma original ao DevMind (editor educacional de Python/JavaScript, Android, offline, em português).

### 1. Ferramentas de desenvolvedor e produtividade

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Linear | [linear.app](https://linear.app) | Ritmo visual disciplinado, contraste alto e animações curtas (150–250 ms) que transmitem velocidade. | Motion tokens de primeira classe: três durações (rápida 120 ms para toque, média 200 ms para painéis, longa 320 ms para troca de tela), duas curvas de easing (entrada e saída), tudo em variáveis CSS. |
| Vercel | [vercel.com](https://vercel.com) | Estética de grade (bento) com bordas finas, fundo neutro e um único acento forte; hero centralizado e direto. | Dashboard do DevMind em Bento grid responsivo: cartões "Continue estudando", "Sequência", "Trilha atual", "Última execução" e "Estatísticas" em 1 coluna no celular e 2–3 no tablet/desktop, com pesos coerentes. |
| Stripe | [stripe.com](https://stripe.com) | Divulgação progressiva na documentação: apresenta o simples e aprofunda sob demanda, com exemplos interativos. | Lições em camadas: enunciado curto, depois exemplo executável inline, depois "Quer entender mais?" que abre a explicação e os casos de teste extras. O aluno escolhe a profundidade; a lição nunca começa pesada. |
| Raycast | [raycast.com](https://www.raycast.com) | Command palette como porta de entrada universal, com busca difusa e ações rápidas a partir de um atalho. | Paleta de comandos do DevMind (tecla física ou botão flutuante): "Ir para lição", "Executar código", "Alternar tema", "Abrir laboratório", "Voltar ao início" — busca difusa que ignora acentos, 100% offline. |

### 2. Editores e IDEs

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| GitHub | [github.com](https://github.com) | Sistema de design consistente (Primer), foco de teclado sempre visível e estados vazios com ações claras. | Estados vazios acionáveis: toda tela sem conteúdo ("nenhuma execução ainda", "sem projetos") oferece a ação certa dentro do próprio cartão, em vez de apenas informar a ausência. |
| VS Code | [code.visualstudio.com](https://code.visualstudio.com) | Painéis redimensionáveis, barra lateral previsível e transições suaves sem engasgo de layout. | IDE no celular com bottom sheet arrastável para saída/terminal, com encaixes em 30% / 60% / 90% e memória da última altura escolhida para cada orientação (retrato e paisagem). |
| JetBrains | [jetbrains.com](https://www.jetbrains.com) | Action palette com atalhos expostos, janelas de ferramentas ancoradas de forma previsível; forte em acessibilidade e localização. | Menus de ação agrupados por contexto ("Executar", "Arquivo", "Ajuda") com atalho visível, tudo em PT-BR; rótulos nunca dependem só de ícone. |

### 3. Plataformas educacionais

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Duolingo | [duolingo.com](https://www.duolingo.com) | Gamificação leve com feedback imediato, comemorações breves e path visual de progresso. | Trilha vertical de nós conectados na tela inicial, com estados concluído / atual / próximo; feedback em até 300 ms ("Correto!" ou "Ajuste a linha 4") — desenhado do zero, sem mascotes de terceiros. |
| Brilliant | [brilliant.org](https://brilliant.org) | Aprendizado ativo: pouca teoria e muito "tente você mesmo" com retorno visual. | Cada lição começa com um pequeno desafio executável no editor, não com texto longo; o feedback destaca a linha exata do erro no código. |
| Codecademy | [codecademy.com](https://www.codecademy.com) | Editor e instruções lado a lado, com verificação ("check") e dica progressiva. | Tela dividida (enunciado em cima, editor embaixo) com botão único "Verificar" e dicas em três níveis: pista curta, exemplo parcial e solução comentada. |
| Mimo | [mimo.org](https://www.mimo.org) | Micro-lições no celular, alvos de toque grandes e progresso em sequência ("streak"). | Alvos de toque mínimos de 48 dp, barra de ação fixa na base ao alcance do polegar e sequência que funciona offline, sem punir por dias sem uso. |
| Frontend Mentor | [frontendmentor.io](https://www.frontendmentor.io) | Desafios com objetivo de design de referência e comparação de soluções. | Projetos livres com objetivo e critérios visíveis, mais um "diário de execução" local que guarda os testes que passaram em cada tentativa. |

### 4. Inspiração visual e comunitária

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Awwwards | [awwwards.com](https://www.awwwards.com) | Curadoria de microinterações, scroll e tipografia como parte da narrativa do site. | No site oficial, uma seção de scroll contínuo em que "código vira interface" (um `for` desenhando uma grade), com versão estática para `prefers-reduced-motion`. |
| Dribbble | [dribbble.com](https://dribbble.com) | Tendências de motion, vidro fosco contido e traço de ícone consistente. | Ícones numa grade única (24 px, traço 1.75) e vidro fosco só em superfícies flutuantes (barra inferior, paleta de comandos) — nunca sobre texto. |
| Behance | [behance.net](https://www.behance.net) | Estudos de caso que mostram processo (wireframe até final) e sistemas de cor. | Registrar no próprio `docs/design-system.md` o antes/depois de cada tela da 1.4.0, servindo de caso de referência interno e de base para o QA visual. |

### Padrões transversais recomendados

| Padrão | Onde usar | Por quê |
|---|---|---|
| **Bento grid** | Dashboard, página de trilhas | Hierarquia clara; encaixa de 360 a 1440 px sem tabela rígida. |
| **Command palette** | Todos os locais (botão flutuante) | Menos passos até cada recurso e atalho para quem usa teclado físico no Android. |
| **Motion tokens** | Variáveis CSS `--motion-fast/med/slow` e `--ease-in/out` | Consistência entre telas e desligamento de tudo em um único ponto. |
| **`prefers-reduced-motion`** | Toda animação decorativa | Acessibilidade: trocar por corte seco (opacidade) sem movimento para quem tem sensibilidade vestibular. |
| **Skeleton loading** | Listas e dashboard com latência acima de 200 ms | Percepção de velocidade sem deixar o aluno olhando um spinner solto. |
| **Progressive disclosure** | Lições, tela cheia e configurações avançadas | Reduz a carga cognitiva no celular. |
| **Estado vazio acionável** | Projetos, histórico, estatísticas | Transforma ausência em convite à próxima ação. |
| **Estados de toque (pressed / ripple / disabled)** | Botões, chips, abas | No Android não há hover: o toque precisa de retorno imediato, com alvo mínimo de 48 dp. |

### Limites de originalidade

- As ideias acima são **padrões funcionais e de interação** (hierarquia, disposição, feedback, motion), não ativos de terceiros.
- Ficam de fora: logos, layouts copiados, ilustrações, mascotes, fontes de marca, nomes de produto, paletas idênticas e telas feitas para imitar outro app.
- Toda decisão visual do DevMind tem identidade própria: um estúdio de código dialógico, offline e em português — não um clone de referência nenhuma.

<!-- AGENTE 02: fim -->
