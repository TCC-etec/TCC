# Roteiro de conversa com a instituição — SSVP Tech

Use este roteiro para validar regras antes de fechar o modelo ER e as primeiras migrations. O objetivo é entender como o trabalho acontece hoje, definir quem pode fazer cada operação e identificar exceções que poderiam causar retrabalho.

## Sugestão de condução

Reserve aproximadamente 60 minutos com pessoas que conheçam os processos de membros, famílias, eventos e estoque. Peça exemplos recentes e percorra um caso do início ao fim. Registre a resposta, quem a confirmou, data e qualquer ponto que continue em aberto.

### Abertura: contexto e rotina

1. Quais tarefas hoje são controladas em cadernos, planilhas ou mensagens?
2. Quem usa esses registros e com que frequência? Quantas conferências, membros e famílias precisam ser contemplados no primeiro uso?
3. Podemos acompanhar um exemplo recente de cada fluxo: cadastrar um membro, registrar uma família, organizar um evento, receber uma doação e entregar uma bolsa?
4. Em quais dispositivos e locais o sistema será usado? A conexão com a internet costuma estar disponível durante essas tarefas?
5. Qual problema precisa ser resolvido primeiro para a instituição considerar o sistema útil?

## Decisões necessárias antes do modelo ER e da primeira migration

### Pessoas, contas e permissões

6. Quais são os nomes oficiais dos cargos e funções da instituição? Quais funções podem cadastrar membros e atribuir ou alterar funções?
7. Quem pode conceder, alterar e revogar cada permissão? Como o sistema deve registrar quem concedeu e quando?
8. Quais perfis de acesso são necessários no primeiro uso? Para cada perfil, o que pode consultar, cadastrar, editar, arquivar e aprovar?
9. As contas serão criadas por convite da liderança ou haverá outro processo? Quem administra a primeira conta e como uma conta deve ser bloqueada quando alguém deixa a função?
10. Quais dados de um membro são realmente necessários? Existe um identificador institucional que evite cadastros duplicados?
11. Confirmamos que cada membro pertence a uma única conferência e que a participação no Conselho Particular é um vínculo independente? Uma pessoa pode participar de mais de um Conselho?

### Famílias e privacidade

12. Quais dados mínimos são necessários para localizar e contatar uma família? Quem pode consultar famílias de cada conferência?
13. Como evitar cadastrar a mesma família duas vezes? Há um responsável de contato ou outras pessoas do mesmo domicílio que precisam aparecer no sistema?
14. O que significa arquivar uma família na rotina? Quem pode reativá-la e o que precisa continuar visível no histórico?
15. Visitas ou atendimentos precisam entrar na primeira versão? Se sim, quais informações e quais pessoas devem ter acesso a cada registro?
16. Há alguma informação sensível que a equipe costuma registrar? Qual é a finalidade operacional de cada dado e por quanto tempo ele precisa ser mantido?

### Eventos

17. Quais informações são indispensáveis para criar um evento (por exemplo, nome, data, local e situação)?
18. Um evento pode ter mais de um responsável? Quem pode designar ou substituir responsáveis?
19. O responsável pode consultar somente seus eventos ou também consultar eventos de outras pessoas? Quais ações pode realizar no evento designado?

### Produtos e estoque

20. Quais unidades de medida são usadas para cada produto (unidade, kg, litro, pacote etc.)? Alguma quantidade pode ser fracionada?
21. O estoque será controlado em um único local no MVP ou há depósitos/locais diferentes que precisam de saldos separados?
22. Como será conferido o saldo inicial antes da implantação? Quem fará a contagem e quem aprovará os valores?
23. Em uma entrada, quais origens precisam ser registradas? Em uma saída, quais finalidades precisam ser registradas?
24. A data da operação pode ser diferente da data em que ela foi lançada? Como a equipe identifica e comprova essa diferença?
25. Quem pode movimentar estoque? Confirmamos que a regra exige simultaneamente idade mínima de 18 anos e permissão explícita? Quem concede essa permissão?
26. Como corrigir uma movimentação lançada com erro? Quem pode autorizar o estorno ou lançamento compensatório?
27. O que deve acontecer quando o saldo for insuficiente? Há alguma exceção que permita saldo negativo? Se não, como a equipe lida com entregas urgentes?
28. Produtos vencidos ou controlados por lote são necessários no primeiro uso ou podem ficar fora do MVP?

### Bolsas e distribuições

29. Quais modelos de bolsa existem e quem define ou altera a composição sugerida?
30. Uma entrega pode combinar mais de um modelo ou incluir produtos avulsos?
31. Quem confirma os itens e as quantidades realmente entregues? Essa pessoa deve poder ajustar a sugestão antes de confirmar?
32. Confirmamos que a distribuição gera a baixa do estoque uma única vez, na mesma operação? Que informação deve aparecer no histórico da família e do estoque?

### Atas e anexos

33. Quais tipos de arquivo são usados como ata ou comprovante? Qual tamanho máximo e quantos anexos podem acompanhar uma movimentação?
34. Quem pode visualizar ou baixar um anexo? Há prazo para mantê-lo? Algum documento precisa ser substituído sem apagar a referência ao anterior?

## Implantação e operação

35. Quem será o responsável institucional pelo sistema e quem administrará as contas após a entrega?
36. Quem acompanhará problemas e autorizará correções depois da entrada em produção?
37. Com que frequência os dados precisam de backup? Quem deve conseguir restaurar o sistema e como será validada a restauração?
38. Existe uma lista inicial de membros, famílias e produtos para importar? Quem revisará duplicidades e confirmará os dados antes da carga?
39. Quem precisa de treinamento e quais tarefas devem conseguir concluir sem ajuda?
40. Qual conjunto de cenários a instituição usará para aprovar a versão web antes de registrar dados oficiais?

## Confirmação de critérios de aceite

Ao encerrar, validar com a instituição estes critérios de liberação previstos no roteiro:

- Somente pessoas autorizadas conseguem consultar ou alterar informações protegidas.
- Movimentações de estoque exigem idade mínima e permissão explícita, não permitem saldo negativo e mantêm histórico.
- Uma distribuição de bolsa registra os itens reais e reduz cada saldo uma única vez.
- Anexos têm acesso protegido e ficam ligados ao registro correto.
- Backup e restauração foram testados; usuários-chave conhecem os fluxos e sabem a quem reportar problemas.
- A instituição definiu se cada pendência impede o uso real ou pode ser tratada depois.

## Registro das decisões

Copie uma linha por assunto decidido. Não transformar uma hipótese da equipe em regra institucional sem confirmação.

| Assunto | Decisão confirmada | Confirmado por | Data | Pendência / responsável / prazo |
| --- | --- | --- | --- | --- |
| Exemplo: acesso às famílias |  |  |  |  |
| Exemplo: unidades e saldo inicial |  |  |  |  |
| Exemplo: visitas no MVP |  |  |  |  |
| Exemplo: anexos de movimentação |  |  |  |  |
