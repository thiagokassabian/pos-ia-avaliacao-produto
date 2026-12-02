# Plano da feature Home

Status: proposta para aprovação. [Spec](../../specs/home.md)

## Resultado esperado

Quem visita `/` consegue explorar o catálogo sem entrar na conta. Os cartões exibem título, imagem e descrição quando disponível. O título leva a `/products/{id}`, cuja página é entregue pela feature Feedback.

## Decisões propostas

- Usar `GET /api/v1/products` para a listagem e `POST /api/v1/products` para a inserção manual, seguindo o prefixo existente no projeto. O POST terá uma credencial de operador exclusiva do servidor (`PRODUCTS_ADMIN_TOKEN`), pois a spec não define papéis administrativos. O cadastro público continua podendo apenas navegar no catálogo e, com sessão, enviar feedback.
- Receber `imageUrl` de uma imagem HTTPS já hospedada e armazenar em `image_url`. A UI terá fallback para falhas de carregamento. A inserção recebe `name`, `externalLink`, `imageUrl` e `description` opcional.
- Manter `products.score` como booleano com valor inicial `false`, conforme o tipo da spec. Sem significado definido, o campo fica fora da UI. As notas de 1 a 5 pertencem às avaliações.
- Interpretar as menções a criação de conta e performance de cadastro na spec como vestígios do template. A Home será o catálogo público.

## Implementação

1. Criar a migração de `products`, com Nano ID em coluna textual, os campos da spec, `image_url`, timestamps e índice para a ordenação `created_at DESC, id DESC`. Restringir o acesso direto à Data API com RLS e grants mínimos para a camada de servidor.
2. Implementar as procedures de listar, buscar por ID e inserir. Publicar os handlers REST sobre a camada de servidor. Validar o JSON e as URLs no POST. Retornar `201` na criação, `400` para entrada inválida e `401` para credencial ausente ou inválida.
3. Paginar por cursor opaco de `created_at` e `id`, com lote padrão de 20 e máximo de 50. Propor resposta `200` com `{ items, nextCursor }` para preservar o contrato entre páginas. Com a tabela vazia, retornar `{ items: [], nextCursor: null }`.
4. Substituir o redirecionamento atual de `/` pela grade responsiva. Usar `useInfiniteQuery` e um sentinela de interseção, com botão acessível de carregamento como alternativa. Tratar atualização, carregamento inicial, fim do catálogo, estado vazio e erro com nova tentativa.

## Contratos para o trabalho paralelo

- Home é dona de `src/app/page.tsx`, da API de produtos, do catálogo e da migração `products`.
- Exportar `getProductById(id: string): Promise<ProductSummary | null>` em `src/server/products.ts`. `ProductSummary` contém `id`, `name`, `description` (anulável), `imageUrl` e `externalLink`. Feedback pode trabalhar com essa interface e uma implementação simulada até a integração.
- Consumir `PlatformHeader` de `src/components/platform-header.tsx`, entregue por Sign-In. A página pode ser desenvolvida com o cabeçalho provisório local, retirado na integração.

## Verificação

- Navegar sem sessão e verificar estados vazio, de erro e de carregamento. Com múltiplas páginas e timestamps iguais, percorrer a lista sem lacunas nem duplicatas.
- Verificar navegação por teclado e em celular, o fallback de imagem e o acesso ao detalhe pelo título.
- Confirmar que o POST rejeita requisições sem credencial válida e que um produto inserido aparece na listagem pública.
