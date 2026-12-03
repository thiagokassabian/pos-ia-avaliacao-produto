# Plano: transições entre páginas

Status: parcialmente implementado. As navegações internas acionadas por links e pelo roteador usam animações de saída e entrada. Login e saída mantêm recarregamento completo, com transição entre documentos nos navegadores compatíveis. Na versão instalada do Next.js, a navegação pelo histórico não acionou a transição React nos testes; esse ponto permanece pendente, assim como a distinção visual entre avançar e voltar.

## Objetivo

Oferecer uma transição consistente nas navegações entre catálogo (`/`), detalhe de produto (`/products/[id]`), login (`/auth/sign-in`), cadastro (`/auth/signup`) e confirmação de cadastro (`/auth/signup/success`), incluindo navegação pelo histórico do navegador. Animar tanto a saída do conteúdo atual quanto a entrada do próximo. Preservar a preferência por movimento reduzido e o funcionamento quando o recurso de animação não estiver disponível.

## Situação atual

- O catálogo e o detalhe usam classes em `src/app/globals.css` que animam somente a entrada do conteúdo. O link do catálogo declara `transitionTypes`, mas as classes CSS atuais não usam esse tipo para determinar a direção.
- As páginas de autenticação não participam dessa animação. O cadastro navega com `router.replace`; login e saída usam `window.location.replace` para atualizar o estado da sessão.
- Mudanças de ordenação, âncoras e atualização dos comentários na página de produto não devem parecer trocas de página.

## Implementação proposta

1. Definir uma animação padrão discreta para entrada e saída e regras de direção para avançar e voltar. A saída deve manter uma representação visível do conteúdo anterior enquanto ele desaparece e se desloca; coordená-la com a entrada do novo conteúdo, sem flashes, sobreposições indevidas ou espera indefinida se a navegação falhar. Validar a compatibilidade da API de View Transitions com as versões instaladas de Next.js e React antes de adotá-la; usar navegação normal como alternativa em navegadores sem suporte. Evitar depender de APIs experimentais sem avaliar suas limitações.
2. Centralizar a transição em uma camada compartilhada de navegação/layout, garantindo que a mudança de rota realmente acione a animação e que layouts persistentes não sejam remontados desnecessariamente. Substituir as classes locais do catálogo e do detalhe para evitar animações duplicadas. Cobrir também carregamento inicial, histórico e rotas dinâmicas, definindo explicitamente quando não animar.
3. Aplicar o mesmo comportamento aos links internos e à navegação programática do cadastro. Manter links externos, mudanças de hash, ordenação e `router.refresh()` fora da transição de página. Preservar o comportamento de `replace` onde ele impede retornar a uma etapa concluída.
4. Investigar uma navegação compatível com as transições após login e saída que mantenha os dados de sessão atualizados, inclusive diante de conteúdo pré-carregado. Se for necessário manter o recarregamento completo, oferecer uma alternativa de transição entre documentos apenas onde houver suporte, sem comprometer a autenticação.
5. Respeitar `prefers-reduced-motion`, manter foco e rolagem previsíveis e evitar bloquear cliques ou leitores de tela durante a animação. Definir comportamento para carregamentos lentos, erros e navegações consecutivas.

## Verificação

- Percorrer as rotas nos dois sentidos, inclusive pelo botão Voltar/Avançar, e testar o cadastro concluído, login e saída com sessão real.
- Confirmar visualmente que o conteúdo anterior anima sua saída e que o novo conteúdo anima sua entrada, inclusive ao voltar pelo histórico; verificar falhas e interrupções durante a navegação.
- Conferir que ordenação, âncoras e envio de avaliação não provocam transição de página indevida; verificar links externos e rotas inexistentes.
- Testar teclado, foco, posição de rolagem, movimento reduzido, navegação rápida, rede lenta e navegadores com e sem suporte à API escolhida.
- Executar as verificações do projeto e confirmar que não há animações duplicadas nem conteúdo de sessão desatualizado.
