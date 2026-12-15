# Plano técnico inicial — TCC Vicentinos

Este documento registra as escolhas técnicas iniciais. O roteiro oficial resumido em `docs/ROTEIRO_PROJETO.md` é a referência principal para escopo, prazos e regras de negócio; consulte-o antes de implementar ou alterar decisões de produto.

## Estado atual do repositório

- `Main` continua como branch padrão e sem arquivos de aplicação; alinhar com a equipe sua função de integração.
- `Website`, `App-mobile` e `Backend` mantêm as frentes separadas por branch; os dois frontends consomem a API central.
- Manter Website e mobile como aplicações distintas. O roteiro não pede migrar o Website para Expo/React Native Web dentro do prazo.
- O branch `App-mobile` usa hífen porque o Git não aceita espaços em nomes de branches.

## Tecnologias e onde serão usadas

| Área | Escolha inicial | Uso |
| --- | --- | --- |
| Website | React, TypeScript, Vite e React Router | Interface principal da primeira versão na branch `Website`. |
| Aplicativo | React Native, Expo, TypeScript e Expo Router | Aplicativo complementar na branch `App-mobile`; instalar módulos Expo com `npx expo install`. |
| API | Node.js 22+ (usar uma linha LTS suportada), TypeScript e Express 5 | API HTTP na branch `Backend`, com autenticação, autorização, regras e auditoria. |
| Banco | PostgreSQL no Neon e Prisma ORM 7 | Schema e migrations na branch `Backend`. Prisma CLI usa URL direta; a API usa URL pooled com `@prisma/adapter-neon`. |
| Validação | Zod | Validar dados recebidos na API; compartilhar contratos só quando a estrutura entre branches estiver definida. |
| Proteções HTTP | Helmet e CORS | Cabeçalhos de segurança e origens permitidas; configurar CORS com os domínios reais antes de publicar. |
| Requisições web/mobile | `fetch` nativo | Comunicação com a API; não adicionar Axios enquanto `fetch` atender aos fluxos. |
| Interface visual | Componentes próprios e estilos nativos | Evitar biblioteca visual até haver necessidade validada de componentes adicionais. |

Expo SDK 58 associa versões compatíveis de React Native e React e recomenda instalar módulos Expo pela ferramenta `expo install`. Express 5 suporta rotas e middleware atuais. Prisma 7 usa driver adapters e configuração do CLI em `prisma.config.ts`; para Neon, o adapter oficial é `@prisma/adapter-neon`. A identidade visual está definida no roteiro do projeto.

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

O schema inicial local propõe somente contas de acesso (`User`) com papéis básicos. A migration `20261215120000_init` ainda não foi aplicada e é apenas uma proposta temporária criada antes da leitura do roteiro. Na Semana 2, validar o ER completo do MVP com a equipe/instituição e revisar ou substituir essa migration antes de aplicá-la em desenvolvimento. O escopo inclui membros, conferências, participação no Conselho, famílias, eventos, produtos, movimentações de estoque, modelos e distribuições de bolsas, anexos e auditoria. Visitas/atendimentos seguem condicionais à confirmação institucional.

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

1. Validar com a instituição os pontos em aberto listados no roteiro, inclusive a matriz de permissões e o escopo de visitas.
2. Produzir e revisar o diagrama ER com as entidades conceituais do MVP antes de criar as próximas migrations.
3. Corrigir `DIRECT_URL` para usar a conexão Neon sem pooler antes de aplicar migrations; manter segredos fora do Git.
4. Definir autenticação, armazenamento protegido de atas e acesso inicial de administração antes de publicar esses fluxos.
5. Seguir as entregas semanais e critérios de produção do roteiro, priorizando Website e API e mantendo o mobile encaminhado.
