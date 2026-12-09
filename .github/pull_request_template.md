## O que foi alterado
Descreva de forma objetiva o que este PR implementa ou corrige.

## Regras de cálculo / validações
- Quais fórmulas ou regras de consumo/custo foram alteradas em `src/modules/fuel/calculations.ts`?
- Existe algum cenário de borda tratado (ex.: hodômetro menor que o anterior, tanque parcial, Arla 32)?

## Como testar
1. Rode `npm run dev`
2. Passos para reproduzir na tela

## Checklist
- [ ] `npm run lint` passou sem erros ou avisos
- [ ] `npm run build` passou sem erros de TypeScript
- [ ] Validado em viewport Desktop e Mobile
- [ ] Contratos em `src/contracts/fuel.ts` preservados (ou mudança justificada acima)
