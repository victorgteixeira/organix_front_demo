# Do Demo para Produção

Este guia explica como estender o **Kanban Demo** (frontend-only, dados em memória) para um cenário de produção com backend, persistência e sincronização em tempo real.

O demo atual resolve os problemas básicos: integridade de dados, performance e consistência no frontend. Em produção, você precisará adicionar camadas para persistência, concorrência e tempo real.

---

## O que o demo faz hoje

- **Estado em memória**: Um único `board` em `useDashboardState`
- **moveTask**: Remove da coluna de origem e insere na destino em uma chamada `setBoard`
- **Ordenação**: Colunas usam `position` (integer); tarefas usam índice no array
- **Drag-and-drop**: `@hello-pangea/dnd` com validação em `handleDragEnd`
- **Sem backend**: Nenhuma chamada de API ou persistência

---

## 1. Position em Float (em vez de Integer)

**Problema com integer:**
Para inserir uma tarefa entre A (position=1) e B (position=2), você precisa atualizar todas as tarefas depois de A:

```sql
UPDATE Task SET position = position + 1 WHERE position >= 2;
INSERT Task (position = 2);
```

**Solução com float (estilo Trello):**
Tarefa A: position = 1.0  
Tarefa B: position = 2.0  
Inserir entre elas: position = (1.0 + 2.0) / 2 = **1.5** — sem atualizar outras tarefas.

**Vantagens:** Um único `UPDATE` por movimentação; escala bem com muitas tarefas.

**Como aplicar:** No backend, armazene `position` como `Float`. No endpoint de move, receba `beforeTaskId` e `afterTaskId`, busque as positions e calcule a média. Para início ou fim da lista, use `position ± 1`.

---

## 2. Optimistic UI

**Problema:** Usuário move o card e espera 200–500ms pela API. A UI fica travada.

**Solução:** Atualizar a UI imediatamente e chamar a API em background. Se der erro, reverter.

```tsx
const handleDragEnd = async (result: DropResult) => {
  const previousBoard = board;
  const newBoard = computeNewBoard(result); // lógica do demo

  // 1. Atualizar UI imediatamente
  setBoard(newBoard);

  try {
    // 2. Chamar API em background
    await api.moveTask(taskId, targetColumnId, targetIndex);
  } catch (error) {
    // 3. Reverter em caso de erro
    setBoard(previousBoard);
    toast.error("Falha ao mover tarefa");
  }
};
```

**Proteção:** Use um `ref` para evitar que o `useEffect` que sincroniza com o servidor sobrescreva o estado durante o arraste.

---

## 3. Tempo real (WebSocket)

Com múltiplos usuários, as alterações precisam ser propagadas em tempo real.

**Fluxo:**
1. Usuário move tarefa → Optimistic update local → API confirma
2. Backend emite evento WebSocket para o board
3. Outros clientes recebem o evento e atualizam o estado (ou fazem refetch)

**Cuidados:**
- Evitar loop: não aplicar evento que veio da própria ação do usuário (use `clientId` ou similar)
- Debounce/merge de eventos se muitos usuários editarem ao mesmo tempo
- Fallback: refetch periódico (ex.: a cada 30s) para recuperar de eventos perdidos

---

## 4. Schema de banco (referência)

Estrutura típica para um Kanban em produção:

```
Board
  ├─ id, name, description
  └─ Lists (colunas)
       ├─ id, boardId, name, position, color
       └─ Tasks
            ├─ id, listId, title, description, position (Float)
            ├─ priority, dueDate, assigneeId
            └─ createdAt, updatedAt (para conflitos)
```

**Reordenação de colunas:** O índice único `(boardId, position)` pode causar conflito ao reordenar. Uma abordagem é usar positions temporárias negativas dentro de uma transação: primeiro mover todas para valores negativos, depois aplicar as positions finais.

---

## 5. Resolução de conflitos

- **version** ou **updatedAt** por entidade: o cliente envia a versão ao editar; o backend rejeita se a versão estiver desatualizada
- **Last-write-wins**: mais simples, mas pode descartar alterações
- **Operational Transformation (OT)** ou **CRDTs**: para colaboração em tempo real (mais complexo)

---

## 6. Próximos passos

1. Adicionar API REST para CRUD de board, colunas e tarefas
2. Implementar Optimistic UI com rollback nos handlers de drag-and-drop
3. Substituir `position` integer por float no backend
4. Integrar WebSocket para broadcast de mudanças
5. Adicionar loading/error states e tratamento de falhas de rede
6. Opcional: auditoria (log de create/move/delete no servidor)

---

Para mais detalhes sobre a arquitetura atual do demo, consulte [ARCHITECTURE.md](../ARCHITECTURE.md).
