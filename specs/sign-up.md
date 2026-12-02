# Sign-Up (Criação de conta)

## Escopo

Front-end, Back-end, Banco de Dados

## Contexto

Precisamos implementar o fluxo para criação de contas na plataforma, as pessoas precisarão fornecer:

- Primeiro nome
- Sobrenome
- Email
- Senha
- Confirmação de senha

## Requisitos funcionais

1. Precisamos adicionar validação no formulário na camada de cliente
   1. Caso o formulário esteja válida podemos enviar a requisição para a API
2. Os campos de nome e sobrenome devem ser separados
3. Precisamos criar uma nova conta no banco de dados na tabela de `accounts`
   1. `id`: nanoid (gerado com `nanoid` na camada de API)
   2. `first_name`: text
   3. `last_name`: text
   4. `created_at`: timestamp
   5. `updated_at`: timestamp
   6. `active`: boolean
   7. `email`: text
   8. `password`: text (hash bcrypt completo, que inclui o salt e o fator de custo)
4. A requisição deve ser um `POST` para `/api/v1/sign-up` e receber os dados como JSON no `body`
5. Caso tudo dê certo retornar `201` ou erros de acordo com a validação:
   1. `400`: Má formatação de dados
6. Validar no formulário e na API que a senha tem no máximo 72 bytes em UTF-8.

## Requisitos não funcionais

- Segurança: Precisamos salvar as senhas de forma segura no banco de dados
  - Gerar o hash no back-end com bcrypt, salt aleatório por senha e fator de custo de pelo menos 10.
  - Precisamos receber os dados do cliente de forma segura usando HTTPS (para prevenir network sniff)
- UI/UX: Boa experiência de uso através de uma interface bonita, elegante, moderna
- Performance: O processo de criação de conta precisa ser rápido

## Você deve

- Criar a base do projeto com um endpoint inicial para criação de conta
- Cria a base do projeto com uma página inicial para a interface de criação de conta
- Configurar as bibliotecas base

## Você não deve

- Implementar qualquer outra funcionalidade que não esteja relacionada com sign-up (criação de contas)
- Não vamos realizar nenhum envio de email no momento, apenas processar a requisição, salvar no banco de dados e retornar um sucesso.

## Tecnologias (Stack)

React.js, Next.js, React-Hook-Form, Shadcn, Tailwild, Supabase, TRCP, Bunjs, bcrypt

## Critérios de aceitação

- Temos uma página para criar a nova conta em `/auth/signup`
- A página contém um formulário com validação
- A plataforma consegue se comunicar com a API para enviar os dados e receber uma resposta
- Estamos informando possíveis erros
  - Mostrar um alert em vermelho no formulário
- Estamos informando o sucesso de criação da conta:
  - Navegar para `/auth/signup/success`

## Resultado

Pessoas conseguem criar uma nova conta na plataforma
