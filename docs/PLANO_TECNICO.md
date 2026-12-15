# Plano técnico inicial — TCC Vicentinos

Este documento registra as escolhas técnicas iniciais e os critérios para evoluir o sistema. As decisões de domínio continuam abertas até os fluxos do projeto serem confirmados.

## Estado atual do repositório

- `Main` continua como branch padrão e sem arquivos de aplicação.
- `Website`, `App-mobile` e `Backend` mantêm os protótipos separados por branch.
- Ao integrar as aplicações, a estrutura final recomendada é um monorepo com `apps/web`, `apps/mobile` e `apps/api`. Cada aplicação terá seu próprio `package.json`; contratos compartilhados só serão extraídos quando houver necessidade concreta.
- O branch `App-mobile` usa hífen porque o Git não aceita espaços em nomes de branches.

## Tecnologias e onde serão usadas

| Área | Escolha inicial | Uso |
| --- | --- | --- |
| Website | React, TypeScript, Vite e React Router | Interface web e rotas em `apps/web` (atualmente branch `Website`). |
| Aplicativo | React Native, Expo, TypeScript e Expo Router | Telas e navegação mobile em `apps/mobile` (atualmente branch `App-mobile`). Instalar bibliotecas Expo com `npx expo install` para respeitar a versão do SDK. |
| API | Node.js 24 LTS, TypeScript e Express 5 | API HTTP em `apps/api` (atualmente branch `Backend`). Node 24 é uma linha LTS e atende aos requisitos publicados pelo Expo SDK 58. |
| Banco | PostgreSQL no Neon e Prisma ORM 7 | Schema, geração do client e migrations em `apps/api/prisma`. O Prisma CLI usa a URL direta; a API usa a URL pooled do Neon com `@prisma/adapter-neon`. |
| Validação | Zod | Validar variáveis de ambiente e dados de entrada na API. Reaproveitar contratos entre aplicações somente após estabilizar os fluxos e definir como compartilhar pacotes. |
| Proteções HTTP | Helmet e CORS | Cabeçalhos de segurança e origens permitidas na API. O CORS deve ser configurado com os domínios reais antes de publicar. |
| Requisições web/mobile | `fetch` nativo | Comunicação com a API. Não adicionar Axios enquanto `fetch` atender aos casos necessários. |
| Interface visual | Componentes próprios e estilos nativos | Evitar uma biblioteca visual antes de conhecer a identidade visual e os componentes necessários. |

Expo SDK 58 associa versões compatíveis de React Native e React e recomenda instalar módulos Expo pela ferramenta `expo install`. Express 5 suporta rotas e middleware atuais. Prisma 7 usa driver adapters e configuração do CLI em `prisma.config.ts`; para Neon, o adapter oficial é `@prisma/adapter-neon`.

## Organização prevista

### Website

- `src/pages`: páginas e telas por rota.
- `src/components`: componentes visuais reutilizáveis.
- `src/routes`: configuração do React Router.
- `src/services`: chamadas HTTP à API.
- `src/hooks`, `src/types`, `src/styles`, `src/assets`: lógica e recursos compartilhados.

### Aplicativo mobile

- `app`: rotas e layouts do Expo Router.
- `src/components`: componentes reutilizáveis.
- `src/services`: chamadas HTTP à API.
- `src/theme`, `src/types`, `src/hooks`: apresentação e lógica compartilhada.

### Backend

- `src/routes`: caminhos HTTP e associação a controllers.
- `src/controllers`: leitura de parâmetros e respostas HTTP.
- `src/services`: regras de negócio.
- `src/validators`: validação Zod dos dados de entrada.
- `src/middlewares`: autenticação, autorização, erros e limites de requisição quando forem implementados.
- `src/db`: instanciação do Prisma Client.
- `prisma/schema.prisma` e `prisma/migrations`: modelo e histórico versionado do banco.

## Plano de dados inicial

O primeiro schema propõe somente contas de acesso do sistema (`User`) com papéis básicos de administrador e voluntário. Não inclui dados de famílias, atendimentos, endereços, doações ou saúde: essas decisões dependem de confirmar o que o TCC precisa registrar e quem poderá consultar cada dado.

Antes de acrescentar entidades de pessoas atendidas, definir finalidade, dados realmente necessários, acesso por papel, retenção e forma de correção ou remoção. Não armazenar senhas em texto puro; o campo previsto comporta somente hash produzido por uma biblioteca de autenticação a ser escolhida ao implementar login.

## Verificações previstas

### A cada mudança

1. Revisar o diff para detectar mudanças fora do escopo e garantir que segredos não foram adicionados.
2. Rodar o verificador de tipos e o build da aplicação alterada.
3. Rodar os testes unitários e de integração correspondentes ao fluxo alterado.
4. Revisar tratamento de erros, validação de entrada, permissões e acessibilidade da interface.

### Website

- `tsc -b` e `vite build` como verificações de tipos e produção.
- Adicionar Vitest e Testing Library ao começar componentes e fluxos que precisem de testes automatizados; cobrir rotas, estados vazios, erros e formulários.
- Verificar navegação por teclado, rótulos de formulário e layout em telas pequenas.

### Aplicativo mobile

- `tsc --noEmit`, `npx expo-doctor` e exportação de desenvolvimento em CI quando o ambiente nativo estiver configurado.
- Adicionar `jest-expo` e React Native Testing Library ao implementar telas com comportamento próprio.
- Revisar permissões nativas para solicitar somente as necessárias e testar em Android e iOS.

### API e banco

- `prisma validate` e `prisma generate` para validar o schema e o client.
- `tsc --noEmit` e `tsc` para verificação de tipos e build.
- Testes de serviço e rotas; o test runner e o cliente HTTP de teste serão escolhidos antes do primeiro fluxo da API, evitando dependências prematuras.
- Conferir `prisma migrate status` antes de qualquer migration. Em desenvolvimento, revisar o SQL gerado antes de aplicar. Em produção, aplicar somente migrations versionadas e aprovadas.
- Fazer uma verificação de fumaça em `GET /api/health` e testar respostas de erro, validação e autorização conforme esses recursos forem adicionados.
- Manter `DATABASE_URL` fora do Git, usando conexão pooled para a aplicação; manter `DIRECT_URL` fora do Git, usando conexão direta para migrations.

## Próximas decisões

1. Confirmar os principais fluxos: gestão de voluntários, famílias atendidas, pedidos de ajuda, doações, estoque, visitas ou outros.
2. Definir perfis de acesso e regras para consultar ou alterar cada tipo de dado.
3. Ajustar o schema às entidades confirmadas e revisar a migration inicial.
4. Definir autenticação e ciclo de vida dos dados antes de implementar login e cadastros.
5. Integrar as branches como aplicações separadas em `apps/` e validar uma chamada real entre frontend e API.
