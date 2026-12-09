# SmartPipa — Módulo de Combustível (Sandbox)

Repositório isolado para desenvolvimento e validação do módulo de controle, rendimento (`km/L`, `R$/km`) e análise de abastecimentos da frota antes da integração ao ambiente principal do SmartPipa.

O ambiente roda **100% local com dados fictícios (`mock`)**, sem dependência de banco de produção ou serviços externos.

---

## Stack

- **React 19 + TypeScript** (`strict: true`)
- **Vite 8**
- **Tailwind CSS v4** (tokens visuais compatíveis com o painel SmartPipa)

---

## Como rodar localmente

Requer **Node.js 20+**.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5174`.

### Validações obrigatórias antes de abrir PR

```bash
npm run lint
npm run build
```

---

## Estrutura do projeto

```text
src/
├── contracts/
│   └── fuel.ts                 # Contrato oficial de tipos e interface do repositório
├── mocks/
│   └── fuelMockRepository.ts   # Dados fictícios iniciais e persistência local (localStorage)
├── modules/
│   └── fuel/
│       ├── calculations.ts     # Regras puras de cálculo (km rodado, km/L, R$/km, consolidação)
│       └── FuelModulePage.tsx  # Tela principal do módulo (KPIs, resumo por caminhão, histórico e cadastro)
├── components/
│   ├── KpiCard.tsx             # Card padrão de indicadores do SmartPipa
│   └── SandboxShell.tsx        # Moldura visual (sidebar/header + toggle tema claro/escuro)
├── lib/
│   └── formatters.ts           # Formatação pt-BR (moeda, números e datas em America/Sao_Paulo)
└── styles/
    └── index.css               # Design tokens oficiais do SmartPipa (Light e Dark)
```

---

## Onde implementar suas regras

1. **Cálculos e regras de negócio:** concentre em `src/modules/fuel/calculations.ts` mantendo funções puras e tipadas (facilita revisão, testes e migração futura para o backend principal).
2. **Interface do usuário:** edite `src/modules/fuel/FuelModulePage.tsx` (e componentes filhos dentro de `src/modules/fuel/`) usando os tokens semânticos definidos em `src/styles/index.css` (`bg-surface-container-lowest`, `text-on-surface`, `border-outline-variant`, `text-primary`, etc.) para garantir consistência nos modos claro e escuro e boa visualização no celular.
3. **Contrato de dados (`src/contracts/fuel.ts`):** descreve o formato exato esperado pelo núcleo do sistema (incluindo `toFinancialExpensePayload`, que converte o abastecimento para lançamento financeiro na categoria `fuel`). Alterações nesse contrato devem ser combinadas diretamente no PR.

---

## Fluxo de contribuição

1. Crie uma branch a partir da `main`:
   ```bash
   git checkout -b feat/nome-da-melhoria
   ```
2. Faça commits objetivos e rode `npm run lint` e `npm run build`.
3. Envie sua branch e abra um **Pull Request** para revisão antes do merge na `main`.
