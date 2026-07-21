# Atualização Operações 01

Adiciona o endpoint autenticado:

`GET /api/v2/operations/orders?date=YYYY-MM-DD&empresas=1,3`

## Instalação no servidor

1. Pare apenas o ERP API V2.
2. Faça backup da pasta atual.
3. Copie a pasta `src` deste pacote sobre a pasta `src` instalada.
4. Não substitua o arquivo `.env`.
5. Execute `npm start`.

Não há dependências novas e não é necessário executar `npm install` novamente.

## Teste

Use o gerador de assinatura incluindo toda a rota com query string, por exemplo:

`node generate-signature.js GET "/api/v2/operations/orders?date=2026-07-21&empresas=1,3"`

Depois envie os quatro cabeçalhos gerados na requisição GET.
