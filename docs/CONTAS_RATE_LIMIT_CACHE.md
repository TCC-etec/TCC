# Desativação, limites de requisição e cache

## Desativação

`POST /api/auth/users/:id/deactivate` exige token de administrador. Desativa uma conta USER, registra auditoria na mesma transação e preserva o cadastro institucional. Tokens anteriores deixam de ser aceitos pelo middleware. A própria conta e contas ADMIN não podem ser desativadas por esta rota. A recuperação ou substituição dos administradores deve seguir procedimento institucional.

## Limites

O `express-rate-limit` aplica 200 requisições por minuto por IP em /api. O login admite 10 tentativas malsucedidas em 15 minutos por IP; respostas de sucesso não contam nesse limite. Ao exceder o limite, a API responde 429. Os contadores são locais ao processo e reiniciam com ele. Em múltiplas instâncias, avaliar armazenamento compartilhado e configuração de proxy antes de publicar.

## Cache

O `lru-cache` mantém até 12 relatórios mensais anuais por 15 segundos em memória. Entradas, saídas, reconciliações, estornos e distribuições invalidam o cache após a transação concluída. O cache é local ao processo; alterações em outra instância podem aparecer após o prazo de expiração. Não há dados pessoais no relatório. A consulta continua autenticada.

## Verificação

- Testes automatizados cobrem resposta 429, reutilização e invalidação do cache.
- Testar a desativação no Postman com uma conta USER fictícia e confirmar 401 ao reutilizar seu token.
- Verificar 403 para uma conta comum tentando desativar outra e 409 para conta administrativa.
