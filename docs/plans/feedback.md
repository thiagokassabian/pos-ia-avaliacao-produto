# Plano da feature Feedback

Status: proposta para aprovação. [Spec](../../specs/feedback.md)

## Resultado esperado

Qualquer visitante pode abrir `/products/{id}` e ler as avaliações do produto. Abaixo das avaliações, quem está conectado pode publicar uma nota de 1 a 5 e um comentário. Visitantes veem um convite com link para entrar.

## Decisões propostas

- Usar `POST /api/v1/products/{id}/feedback` com JSON `{ score, comment }`. Propor `201` para publicação, `400` para dados inválidos, `401` para falta de sessão e `404` para produto inexistente.
- Permitir avaliações repetidas da mesma conta, pois a spec não indica limite por produto. O comentário é obrigatório, aparado e limitado a 2.000 caracteres. A listagem será do mais recente para o mais antigo, com paginação progressiva se necessário para manter todas as avaliações acessíveis.
- Exibir nota, comentário e data. O payload público não precisa expor o e-mail ou o identificador interno de quem avaliou.
- Interpretar os trechos de cadastro da spec como vestígios do template. A sessão de Sign-In autoriza a publicação.

## Implementação

1. Criar migração de `products_feedbacks` após a de `products`. Usar Nano ID, `score` inteiro com CHECK de 1 a 5, `comment`, timestamp e referências `created_by` → `accounts(id)` e `product_id` → `products(id)`. Indexar a listagem por produto, data e ID. Restringir leitura e escrita diretas pelo navegador com RLS e grants mínimos.
2. Criar serviço de leitura e procedure de inserção. Autorizar cada POST pela sessão do servidor e derivar `created_by` da conta autenticada. Validar nota e comentário também no servidor. Exigir JSON e validar a origem para proteger a escrita autenticada por cookie.
3. Implementar `src/app/products/[id]/page.tsx` com imagem, título, descrição e link externo quando disponíveis. Resolver produto inexistente com a página de 404. Mostrar avaliações e estado vazio antes do formulário ou do convite para entrar.
4. Implementar o formulário com grupo de opções de nota operável por teclado, campo de comentário e estados de envio, sucesso e erro. Após `201`, atualizar a listagem para mostrar o comentário recém-publicado e limpar os campos.

## Contratos para o trabalho paralelo

- Feedback é dono da rota de detalhes, da API de feedback, dos componentes de avaliações e da migração `products_feedbacks`.
- Consumir `getProductById` de `src/server/products.ts` (Home), `getCurrentAccount` de `src/server/session.ts` (Sign-In) e o componente `PlatformHeader` (Sign-In). Começar com dados e sessão simulados, encaixando os imports na integração.
- A migração exige `accounts` e `products` já criadas. A execução de código pode ser paralela. O orquestrador garante a ordem das migrações e revisa a integração.

## Verificação

- Testar acesso público ao detalhe, produto ausente e estado sem avaliações. Confirmar que notas, comentários e datas de um produto não aparecem em outro.
- Testar publicação com sessão válida, ausência de sessão, nota fora da faixa ou fracionária, comentário vazio, origem inválida e tentativa de enviar um autor diferente no JSON.
- Verificar atualização da lista após sucesso, preservação do texto em caso de falha, operação por teclado e uso em mobile.
