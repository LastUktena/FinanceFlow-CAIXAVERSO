# FinanceFlow CAIXAVERSO

FinanceFlow CAIXAVERSO é um aplicativo financeiro desenvolvido em Angular 21 para gerenciar lançamentos, monitorar metas e visualizar projeções de gastos.

## Visão geral

A aplicação é composta por páginas roteadas e separadas:

- `/dashboard` — painel com indicadores e previsão de gastos
- `/lancamentos` — extrato de lançamentos e formulário de cadastro
- `/metas` — metas financeiras e perfil de investimento

O projeto utiliza:

- Angular 21 com componentes standalone
- `@angular/router` com `provideRouter(routes)`
- `localStorage` para persistência de dados via `PersistenciaService`
- serviços com RxJS para estado reativo e cálculos financeiros

## Estrutura do projeto

- `src/app/app.ts` — componente raiz e shell da aplicação
- `src/app/app.routes.ts` — configuração de rotas
- `src/app/pages/` — páginas principais (`dashboard`, `lancamentos`, `metas`)
- `src/app/services/` — serviços de persistência, lançamentos e cálculo de metas
- `src/app/components/` — componentes reutilizáveis de interface
- `src/app/models/` — modelos de dados para lançamentos

## Como executar localmente

Clone o repositório:

```bash
git clone https://github.com/LastUktena/FinanceFlow-CAIXAVERSO.git
cd FinanceFlow-CAIXAVERSO/financeflow-angular
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

Abra o navegador em:

```text
http://localhost:4200/
```

## Comandos úteis

- `npm start` — inicia o servidor de desenvolvimento
- `npm run build` — gera o build de produção em `dist/`
- `npm test` — executa os testes configurados pelo Angular CLI

## Conexão rápida para outros desenvolvedores

1. Certifique-se de ter Node.js e npm instalados.
2. Rode `npm install` para baixar dependências.
3. Use `npm start` para iniciar o app localmente.
4. Abra `http://localhost:4200/` no navegador.
5. Para alterar rotas, edite `src/app/app.routes.ts`.
6. Para adicionar novas páginas, crie arquivos em `src/app/pages/` e adicione as rotas correspondentes.

## Boas práticas para contribuição

- Não comite `node_modules` ou `dist/`.
- Edite estilos em `src/styles.css` e `src/app/app.css`.
- Mantenha a lógica de persistência em `src/app/services/persistencia.service.ts`.
- Reutilize `perfil$` e os serviços de lançamentos/metas em vez de duplicar estado.

## Observações

- O `.gitignore` já está configurado para ignorar dependências e arquivos temporários.
- A estrutura atual já suporta navegação entre páginas e persistência de dados no navegador.
