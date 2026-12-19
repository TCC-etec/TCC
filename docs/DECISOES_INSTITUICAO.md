# Decisões e respostas da instituição

Consulte [Acompanhamento](ACOMPANHAMENTO.md) para o estado das entregas e testes.

Consolidação das respostas registradas no roteiro de entrevista e das confirmações recebidas em 16/12/2026. Quando houver diferença em relação ao roteiro original, esta decisão mais recente prevalece. Questões ainda sem resposta estão listadas ao final e não devem ser convertidas em regra irreversível de banco antes da validação.

## Escopo confirmado

- O sistema atenderá a unidade Jardim Paulista. O frontend será desenvolvido primeiro como app Expo e exportado para web com React Native Web, compartilhando funcionalidades e consumindo a mesma API.
- Não existe data de entrega definida. A equipe desenvolverá até cumprir os critérios de qualidade e operação; a instituição receberá o software pronto para uso.
- Testes e homologação são responsabilidade da equipe do projeto. Joaquim Inocêncio Coelho, Regina e Maura conduzirão o treinamento.
- Upload e anexos digitais foram retirados do MVP. Não armazenar arquivos nesta fase.
- Visitas a famílias fazem parte do MVP. Registrar família atendida, data, descrição, autor e horário do registro.

## Pessoas, famílias e acesso

- O Conselho Particular é único no contexto atual. Cada membro pertence a uma conferência; participação no Conselho e função institucional são vínculos separados.
- O software inteiro (Website e app mobile) é restrito a pessoas cadastradas. Ações protegidas exigem autorização dos três responsáveis iniciais. Não exigem aprovação prévia: movimentações rotineiras de estoque, cadastro de famílias, registro de visitas familiares, cadastro de membros da conferência e registro da quantidade de membros que irão a um evento.
- Dados essenciais de membro: CPF, e-mail, telefone, endereço e data de nascimento. A data de nascimento será usada pelo backend para validar a idade mínima de 18 anos nas operações de estoque.
- A família é vinculada à conferência responsável. O cadastro familiar informado inclui nomes dos integrantes do domicílio, idade e data de nascimento, renda bruta, situação de aluguel e valor, custos de água e energia e benefícios governamentais.
- A verificação de renda/residência será representada somente por um estado booleano (verificado/não verificado), sem anexar documentos.
- O presidente da conferência é responsável institucional pelo tratamento dos dados. A secretaria do Conselho revisará os registros iniciais.
- O período de acompanhamento é negociado com cada família e deve ser um campo preenchido no registro familiar. A própria conferência revisa a situação e decide o arquivamento. Foram citados como motivos aumento de renda por benefício governamental, falta de contato responsável após até quatro visitas e família acomodada à situação.
- Todos os campos definidos para o cadastro familiar são indispensáveis e devem ser preenchidos no cadastro: nomes dos integrantes, idade e data de nascimento de cada um, renda bruta, situação de aluguel e valor, custos de água e energia, benefícios governamentais, período de acompanhamento negociado e estado de verificação de renda/residência.

## Eventos

- Dados informados: nome, data, local, tema, palestrante e quantidade de participantes por conferência.
- Inclusão ou alteração do evento no calendário exige aprovação dos responsáveis iniciais. Registrar solicitante, data/hora do pedido, detalhes do evento, decisão, responsável pela decisão e data/hora da decisão. Registro da quantidade de membros participantes não exige aprovação.
- O sistema deve apresentar três calendários para consulta: Vicentinos, Metropolitano e Central. A instituição verifica conflitos externamente quando um evento vicentino colide com um metropolitano; não há bloqueio automático. Inclusões/alterações dependem da aprovação definida acima.

## Estoque e distribuição

- Produtos aceitam kg, L e ml e quantidades fracionárias.
- A secretaria fará o inventário inicial. A conferência ocorre no segundo sábado de cada mês.
- Usuários cadastrados podem registrar entradas e saídas rotineiras diretamente, sem aprovação prévia. Registrar autor, instante, tipo, quantidade e os campos específicos de entrada/saída.
- Toda movimentação registra o usuário responsável, o tipo (entrada ou saída), a quantidade e o instante do registro. Saídas também exigem destino da doação; entradas exigem a forma de entrada (arrecadação ou doação).
- A data e hora são geradas no momento do registro, sem digitação retroativa: usar o relógio do sistema com `Date` no JavaScript e persistir um instante completo. A interface deve exibir data e hora corretamente no fuso da instituição, evitando deslocamento de dia por conversões UTC.
- **Saldo negativo é permitido** conforme orientação vigente. Quando ocorrer ou houver divergência entre estoque digital e físico, gerar alerta de manutenção. Um responsável verifica o estoque físico, corrige o registro digital para refletir a quantidade real (inclusive zero), encerra o alerta e comunica todos sobre a importância de registrar corretamente. Manter no histórico os movimentos, a correção, o responsável e os horários.
- Cancelar/estornar uma entrada ou saída é ação protegida e só pode ser feito pelos três responsáveis iniciais. Preservar o movimento original e auditar o cancelamento/estorno.
- Distribuições podem ser feitas a famílias ou outras organizações e combinar modelo de bolsa com itens avulsos.
- Toda entrada/doação e retirada deve registrar quantidade e destino/beneficiário, conforme aplicável. Como referência operacional para identificar uma doação grande: acima de 10 kg para alimentos medidos por peso e acima de 5 L para líquidos. Não há limite para doar; registrar local de origem e quem autorizou quando aplicável.
- A idade mínima de 18 anos para movimentar estoque, prevista no roteiro original, será verificada automaticamente pela data de nascimento do membro. A movimentação rotineira não exige aprovação prévia dos responsáveis.

## Operação e suporte

- A instituição solicitou backup trimestral acompanhado por Joaquim Inocêncio Coelho. A equipe deve avaliar e validar uma frequência adequada ao risco dos dados e testar restauração antes da produção.
- Joaquim, Regina e Maura poderão receber mensagens pelo próprio aplicativo. Joaquim Inocêncio Coelho notificará a equipe do projeto por e-mail quando necessário. DECOR é a função dele no Conselho.
- A equipe do projeto revisa os registros iniciais e executa todos os testes antes de entregar o sistema.

## Administração de contas

- As três contas iniciais serão criadas pela equipe no banco: Joaquim, Regina e Maura.
- Somente essas três contas iniciais terão acesso à administração de usuários, aprovação de ações protegidas e operações de manutenção/estorno de estoque. Elas cadastrarão usuários e atribuirão acesso ao sistema.
- Cadastro de um membro da conferência no registro institucional é uma operação direta sem aprovação; criar/ativar uma conta para acessar o software é administração de usuário e fica com os três responsáveis.
- Após o provisionamento inicial, a administração de novos membros e concessões fica sob responsabilidade deles, respeitando auditoria e permissões.

## Cargos do Conselho

Lista de cargos informada para modelagem e administração de funções:

- Presidente
- Vice-presidente
- 1º e 2º Tesoureiro
- 1º e 2º Secretário
- Responsável pela Comissão de Jovens
- Presidente da CCA (Conferências de Crianças e Adolescentes)
- Presidente da DECOM (Departamento de Comunicação)
- Responsável pela Escola de Capacitação Frederico Ozanam (eventos religiosos)
- Diretor de patrimônio (fiscal da sede)
- Diretor de eventos

O cadastro deve permitir atribuir os cargos a membros pelos três responsáveis iniciais. A autorização do sistema segue a matriz de ações protegidas descrita acima; não será inferida automaticamente apenas pelo título do cargo.

## Decisões necessárias antes de fechar o modelo de dados

Não há nova regra de autorização pendente para iniciar o modelo: os responsáveis ficam com ações protegidas; a lista de operações sem aprovação está explícita nesta consolidação. Prazos de retenção dos dados familiares podem ser definidos na etapa de política operacional, sem bloquear o schema inicial.

## Premissas provisórias para o planejamento

- Acesso ao sistema depende de cadastro e ativação por um dos três responsáveis iniciais. Sem aprovação prévia ficam somente os registros operacionais explicitamente listados; demais ações protegidas e cancelamentos/estornos de estoque ficam com os três responsáveis.
- Para evitar perda de histórico, arquivamento será preferido a exclusão e movimentos de estoque serão corrigidos por lançamento auditável, não apagados.
- Um responsável conduz a reconciliação do estoque físico e digital, corrige o saldo e encerra o alerta, mantendo o registro de auditoria.
- Não há aprovação para acrescentar bibliotecas ou integrações além da stack já planejada sem necessidade demonstrada.
