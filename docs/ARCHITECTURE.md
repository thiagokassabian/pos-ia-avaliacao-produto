# Arquitetura do Projeto

## Front-End

Vamos utilizar as seguintes bibliotecas principais:

- TypeScript: Linguagem principalmente de desenvolvimento com tipagem
- Next.js: Framework para criação e gestão de interfaces + APIs
- React.js: Biblioteca para criação e componentização de interfaces
- Biome: Validação/formatação/correção de código (lint)
- TailwindCSS: Estilização
- Date-FNS: Manipulação de data/hora
- Shadcn: Componentização base (design system)
- React Query: Criação e gestão de queries para ler dados da API e mutations para alterar dados

## Back-End

Vamos utilizar as seguintes bibliotecas principais:

- TypeScript: Linguagem principalmente de desenvolvimento com tipagem
- Next.js: Framework para criação APIs
- [bcrypt](https://www.npmjs.com/package/bcrypt): Hash de senhas no back-end, com salt aleatório por senha incorporado ao hash
- Mastra.ai: Criação e customização de agentes internos
- TRPC: Gestão de endpoints

## Banco de dados

Supabase: PostgresQL

## Infraestrutura

Vercel: Hospedar tanto o servidor (API) quanto cliente (SPA)

## Automação

N8N: Criação de fluxos automazidos
