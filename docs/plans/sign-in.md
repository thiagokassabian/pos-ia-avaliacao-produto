# Plano da feature Sign-In

Status: proposta para aprovação. [Spec](../../specs/sign-in.md)

## Resultado esperado

Pessoas com conta ativa entram por `/auth/sign-in` usando e-mail e senha e voltam para `/`. O cabeçalho exibe **Entrar** para visitantes e iniciais, nome completo e e-mail para a própria pessoa autenticada.

## Decisões propostas

- Preservar o cadastro e os hashes bcrypt em `accounts`. Criar sessão opaca persistida em tabela própria, com token aleatório no cookie e somente seu digest no banco. Propor validade absoluta de sete dias, consultando também se a conta continua ativa.
- O cookie será `HttpOnly`, `SameSite=Lax`, `Path=/` e `Secure` em produção. Tratar sessão ausente, inválida ou expirada como visitante.
- Usar avatar de iniciais sem enviar e-mail ou nome a um serviço externo. Usar a direção visual do cadastro, com fundo creme, acento violeta, formulário compacto e estados de foco/erro visíveis, seguindo a skill `frontend-design`.
- Interpretar os trechos sobre sign-up como vestígios do template. O esqueleto de Home da spec será substituído pelo catálogo entregue no mesmo lote.

## Implementação

1. Criar uma migração incremental, pois o banco atual só concede INSERT em `accounts` ao papel de servidor. Conceder apenas as leituras necessárias ao login e ao cabeçalho. Criar `account_sessions` com digest único, expiração e referência a `accounts(id)`. Aplicar RLS e grants restritos ao servidor.
2. Validar e normalizar e-mail no cliente e na API. Verificar o hash com bcrypt e usar uma verificação de custo equivalente quando não há conta aplicável. Aplicar limitação de tentativas compatível com múltiplas instâncias, sem depender de memória local. Não registrar credenciais ou tokens.
3. Implementar `POST /api/v1/sign-in` com `{ email, password }`. Retornar `200` com cookie apenas após persistir a sessão, `400` para entrada inválida e `401` com **E-mail ou senha inválidos** para conta inexistente, inativa ou senha incorreta. Propor `429` para excesso de tentativas.
4. Construir a página responsiva, com validação, feedback de envio e alerta vermelho. Redirecionar para `/` após sucesso. Implementar o cabeçalho como componente de servidor para ler a sessão e evitar flash de estado de visitante.

## Contratos para o trabalho paralelo

- Sign-In é dono de `src/app/auth/sign-in/`, API de login, sessão, migração dessa feature e `src/components/platform-header.tsx`, com export nomeado `PlatformHeader`.
- Exportar `getCurrentAccount(): Promise<CurrentAccount | null>` em `src/server/session.ts`. O objeto retornado contém somente `id`, `firstName`, `lastName` e `email`. Este é o contrato de servidor usado por Feedback para autorizar envios.
- Home é dona de `/`. Home e Feedback encaixam o cabeçalho em suas páginas, sem alterações concorrentes no layout raiz.

## Verificação

- Cadastrar uma conta pela rota atual e confirmar login, cookie, redirecionamento e estado do cabeçalho após recarregar.
- Testar JSON inválido, senha errada, conta inexistente e conta inativa. As três falhas de credencial devem ter a mesma mensagem. Verificar sessão expirada ou inválida e limitação de tentativas.
- Verificar que a resposta e o cookie não contêm senha ou hash e que os papéis públicos da Data API não conseguem ler contas ou sessões.
