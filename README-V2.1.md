# ERP API V2 — v2.1.0

## Instalação da atualização

1. Pare somente o Node V2.
2. Faça backup de `C:\ERP-API-V2`.
3. Copie os arquivos desta versão sobre a pasta existente.
4. Preserve o seu `.env`.
5. No `.env`, durante os testes locais, use:

```env
NODE_ENV=development
DEV_BYPASS_AUTH=true
```

6. Inicie com:

```bat
cd /d C:\ERP-API-V2
npm start
```

## Teste local sem HMAC

Abra no navegador do servidor:

```text
http://127.0.0.1:3052/api/v2/operations/orders?date=2026-07-21&empresas=1,3
```

## Produção

Antes de expor a API, altere para:

```env
NODE_ENV=production
DEV_BYPASS_AUTH=false
```

Em produção, a autenticação HMAC é obrigatória.
