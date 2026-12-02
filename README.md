# Engajamento e avaliação de produto

## Executar localmente

Use Node.js 22 para executar o Next.js e Bun para instalar dependências e rodar os scripts.

1. Instale as dependências com `bun install`.
2. Aplique as migrações de `supabase/migrations` em ordem de nome no Supabase. A migração de avaliações depende das tabelas de contas e produtos.
3. Use `.env.example` como referência para configurar `.env.local`. Mantenha a chave do Supabase e o token de operador no servidor.
4. Rode `bun run dev` e acesse `http://localhost:3000`.

Configure `SIGNUP_CONFIRMATION_SECRET` com um valor aleatório de pelo menos 32 bytes e mantenha-o somente no servidor. Configure o mesmo segredo em todas as instâncias da aplicação.

## Fluxo da plataforma

Configure `GOOGLE_GENERATIVE_AI_API_KEY` no servidor para gerar o resumo das avaliacoes com Mastra e `google/gemini-3.5-flash-lite`.

- `/` exibe o catálogo público. Cada produto leva ao detalhe em `/products/{id}`.
- `/auth/signup` cria a conta e `/auth/sign-in` abre a sessão.
- A página de detalhes exibe as avaliações. Com sessão ativa, é possível publicar nota e comentário.

## Inserir um produto

Configure `PRODUCTS_ADMIN_TOKEN` com uma credencial aleatória de uso exclusivo do operador. Envie `POST /api/v1/products` com `Authorization: Bearer <token>`, `Content-Type: application/json` e o seguinte formato de corpo.

```json
{
	"name": "Produto de exemplo",
	"description": "Descrição opcional",
	"externalLink": "https://example.com/produto",
	"imageUrl": "https://example.com/produto.jpg"
}
```

Use URLs reais do produto e da imagem ao cadastrar. Se um proxy alterar a origem percebida pelo servidor, configure `APP_ORIGIN` com a origem pública completa, incluindo o protocolo e sem caminho.

## API de cadastro

O endpoint `POST /api/v1/sign-up` recebe JSON com `firstName`, `lastName`, `email`, `password` e `confirmPassword`. Retorna `201` com o ID da conta, `400` para entrada inválida ou `409` quando o e-mail já existe.

## Operação

As sessões expiram em sete dias. Em produção, programe a remoção periódica de sessões com `account_sessions.expires_at <= now()` e tentativas de login com `sign_in_attempts.reset_at <= now()`, usando um papel de manutenção do banco.

Use `bun run build` para gerar o build. Configure as variáveis no servidor da Vercel e use HTTPS em produção.
