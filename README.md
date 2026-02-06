# Kanban Demo

Um quadro Kanban no estilo Trello, desenvolvido com **React + TypeScript**.  
Não possui backend — utiliza **dados mockados** apenas para fins de demonstração.

Este projeto tem como objetivo demonstrar boas práticas de arquitetura frontend aplicadas a um Kanban moderno, com foco em integridade de dados, performance e consistência de estado.

---

## Funcionalidades

- **Quadro Kanban** — Colunas com cartões e suporte a drag-and-drop
- **Tarefas** — Criar, editar, atribuir, definir prioridade e data de vencimento
- **Colunas** — Criar, editar, excluir e reordenar
- **Filtros** — Alternar visibilidade de colunas, modo compacto e layout em 2 linhas
- **Modo escuro** — Baseado na preferência do sistema

---

## Stack Tecnológica

- React 18 + TypeScript
- Vite
- Tailwind CSS
- @hello-pangea/dnd (drag-and-drop)
- Lucide React (ícones)

---

## Como executar o projeto

```bash
npm install
npm run dev
```

Acesse: [http://localhost:5173](http://localhost:5173)

---

## Scripts disponíveis

- `npm run dev` — Inicia o servidor de desenvolvimento
- `npm run build` — Gera o build de produção
- `npm run preview` — Visualiza o build de produção

---

## Integridade de Dados, Performance e Consistência

### Integridade de Dados

- Estrutura de dados normalizada: **Board → Colunas → Tarefas**.  
  Cada tarefa pertence a **uma única coluna**.
- Os identificadores são gerados no momento da criação e permanecem **estáveis** durante todo o ciclo de vida da tarefa.
- A função `moveTask` remove a tarefa da coluna de origem e a insere na coluna de destino em **uma única atualização de estado**, evitando duplicações.
- A ordenação das colunas é controlada por um campo `position`.  
  A ordenação das tarefas é definida pelo índice no array.

---

### Performance

- **useCallback** é utilizado em handlers de mutação repassados a componentes filhos memoizados, reduzindo re-renderizações desnecessárias.
- **useMemo** é aplicado para computar listas derivadas, como colunas visíveis, sendo recalculadas apenas quando suas dependências mudam.
- Atualizações de estado são feitas de forma **imutável e superficial**, criando novos arrays apenas para colunas ou tarefas afetadas.
- As chaves de renderização utilizam identificadores estáveis (`col.id`, `task.id`).
- O cartão em arraste é renderizado via `createPortal` para `document.body`, evitando problemas de recorte visual e contexto de empilhamento.

---

### Consistência

- Existe uma **única fonte de verdade**: o estado `board`, centralizado em um hook de controle (ex.: `useDashboardState`).
- Todas as mutações utilizam `setBoard((prev) => ...)`, garantindo que cada operação trabalhe sempre sobre o estado mais recente.
- O handler `handleDragEnd` valida o destino do drop, ignora operações sem efeito (mesma coluna e índice) e resolve corretamente o `taskId` antes de executar movimentações ou reordenações.
- Todas as operações são **atômicas**, produzindo snapshots previsíveis e consistentes do estado do quadro.

> Este demo funciona totalmente em memória e de forma síncrona, portanto não há concorrência ou condições de corrida.  
> Em um cenário com backend, esta arquitetura pode ser estendida para:
> - Atualizações otimistas
> - Resolução de conflitos baseada em versão (`version`, `updatedAt`)
> - Persistência de dados
> - Auditoria e histórico de alterações

Para mais detalhes técnicos, consulte [ARCHITECTURE.md](./ARCHITECTURE.md). Para um guia de como evoluir este demo para produção (Optimistic UI, WebSocket, position em float), consulte [docs/do-demo-para-producao.md](./docs/do-demo-para-producao.md).

---

## Licença

MIT
