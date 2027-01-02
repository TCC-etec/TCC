# Desativação, limites de requisição e cache

## Desativação

`POST /api/auth/users/:id/deactivate` exige token de administrador. Desativa uma conta USER, registra auditoria na mesma transação e preserva o cadastro institucional. Tokens anteriores deixam de ser aceitos pelo middleware. A própria conta e contas ADMIN não podem ser desativadas por esta rota. A recuperação ou substituição dos administradores deve seguir procedimento institucional.

## Limites

### Proxy reverso

O Express aceita `TRUST_PROXY` com o número de saltos confiáveis. O padrão é 0, que ignora cabeçalhos encaminhados. Use 1 apenas se houver exatamente um proxy confiável entre o cliente e a API, com acesso direto à API bloqueado e cabeçalhos saneados pelo proxy. Em topologias variáveis, configure uma função ou lista de redes confiáveis após definir a hospedagem. A configuração não cria infraestrutura de proxy ou termina TLS.

O `express-rate-limit` aplica 200 requisições por minuto por IP em /api. O login admite 10 tentativas malsucedidas em 15 minutos por IP; respostas de sucesso não contam nesse limite. Ao exceder o limite, a API responde 429. Os contadores são locais ao processo e reiniciam com ele. Em múltiplas instâncias, avaliar armazenamento compartilhado e configuração de proxy antes de publicar.

## Cache

O `lru-cache` mantém até 12 relatórios mensais anuais por 15 segundos em memória. Entradas, saídas, reconciliações, estornos e distribuições invalidam o cache após a transação concluída. O cache é local ao processo; alterações em outra instância podem aparecer após o prazo de expiração. Não há dados pessoais no relatório. A consulta continua autenticada.

## Verificação

- Testes automatizados cobrem resposta 429, reutilização e invalidação do cache.
- Pass informado no Postman para desativação de conta USER e resposta 401 ao reutilizar seu token.
- Pass informado para 403 de conta comum tentando desativar outra.
- Proteção de contas ADMIN — Pass informado. O código prevê 409; registrar resposta HTTP e estado preservado na evidência.
