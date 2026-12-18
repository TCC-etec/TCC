# Plano técnico inicial — TCC Vicentinos

Este documento registra as escolhas técnicas. Consulte [Acompanhamento](ACOMPANHAMENTO.md) para estados e testes, e [Roteiro](ROTEIRO_PROJETO.md) para regras de negócio.

## Estado atual do repositório

- `Main` continua como branch padrão e sem arquivos de aplicação; alinhar com a equipe sua função de integração.
- `App-mobile` e `Backend` identificam as frentes de desenvolvimento. O frontend Expo atende app e web pela mesma API.
- Desenvolver primeiro o app e gerar a versão web a partir da mesma base Expo com React Native Web. A branch `Website` pode acompanhar a entrega web dessa base.
- O branch `App-mobile` usa hífen porque o Git não aceita espaços em nomes de branches.

## Tecnologias e onde serão usadas

| Área | Escolha inicial | Uso |
| --- | --- | --- |
| Frontend | React Native, Expo, React Native Web, TypeScript e Expo Router | Desenvolver o app primeiro e exportar a versão web da mesma base. Instalar módulos Expo com `npx expo install`. |
| API | Node.js 22+ (usar uma linha LTS suportada), TypeScript e Express 5 | API HTTP na branch `Backend`, com autenticação, autorização, regras e auditoria. |
| Banco | PostgreSQL no Neon e Prisma ORM 7 | Schema e migrations na branch `Backend`. API e Prisma CLI usam `DATABASE_URL`. |
| Validação | Zod | Validar dados recebidos na API; compartilhar contratos só quando a estrutura entre branches estiver definida. |
| Proteções HTTP | Helmet e CORS | Cabeçalhos de segurança e origens permitidas; configurar CORS com os domínios reais antes de publicar. |
| Requisições web/mobile | `fetch` nativo | Comunicação com a API; não adicionar Axios enquanto `fetch` atender aos fluxos. |
| Interface visual | Componentes próprios e estilos nativos | Evitar biblioteca visual até haver necessidade validada de componentes adicionais. |

Expo SDK 58 associa versões compatíveis de React Native e React e recomenda instalar módulos Expo pela ferramenta `expo install`. Express 5 suporta rotas e middleware atuais. Prisma 7 usa driver adapters e configuração do CLI em `prisma.config.ts`; para Neon, o adapter oficial é `@prisma/adapter-neon`. A identidade visual está definida no roteiro do projeto.

## Organização prevista

### Frontend para app e web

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

O schema atual em `prisma/schema.prisma` inclui contas, membros, conferências, famílias, visitas, calendários, pedidos, estoque, distribuições e auditoria. A migration de domínio está em `prisma/migrations/20261216184752_create_new_schema`. O status de migrations foi verificado anteriormente. Registre a revisão conjunta do ER no acompanhamento.

Os dados familiares seguem os campos definidos pela instituição. O registro de visitas faz parte do MVP e anexos digitais ficam fora do escopo. Senhas devem ser armazenadas apenas como hash.

## Verificações previstas

### A cada mudança

1. Revisar o diff para detectar mudanças fora do escopo e garantir que segredos não foram adicionados.
2. Rodar o verificador de tipos e o build da aplicação alterada.
3. Rodar os testes unitários e de integração correspondentes ao fluxo alterado.
4. Revisar tratamento de erros, validação de entrada, permissões e acessibilidade da interface.

### Frontend para app e web

- Verificar tipos e exportação web com as ferramentas do Expo, usando a mesma base do app.
- Cobrir rotas, estados vazios, erros e formulários no navegador.
- Verificar navegação por teclado, rótulos de formulário e layout em telas pequenas.

- `tsc --noEmit`, `npx expo-doctor` e exportação de desenvolvimento em CI quando o ambiente nativo estiver configurado.
- Adicionar `jest-expo` e React Native Testing Library ao implementar telas com comportamento próprio.
- Revisar permissões nativas para solicitar somente as necessárias e testar em Android e iOS.

### API e banco

- `prisma validate` e `prisma generate` para validar o schema e o client.
- `tsc --noEmit` e `tsc` para verificação de tipos e build.
- Testes de serviço e rotas; o test runner e o cliente HTTP de teste serão escolhidos antes do primeiro fluxo da API, evitando dependências prematuras.
- Conferir `prisma migrate status` antes de qualquer migration. Em desenvolvimento, revisar o SQL gerado antes de aplicar. Em produção, aplicar somente migrations versionadas e aprovadas.
- Fazer uma verificação de fumaça em `GET /api/health` e testar respostas de erro, validação e autorização conforme esses recursos forem adicionados.
- Manter `DATABASE_URL` fora do Git. A configuração atual usa essa mesma URL no runtime da API e nos comandos do Prisma.

## Próximas decisões

Consulte [Acompanhamento](ACOMPANHAMENTO.md) para tarefas pendentes e decisões em discussão. As próximas migrations devem ser revisadas antes da aplicação. Mantenha `DATABASE_URL` e demais segredos fora do Git.
