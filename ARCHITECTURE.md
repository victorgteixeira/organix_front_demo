# Architecture Overview

Este documento descreve as decisões de arquitetura adotadas no **Kanban Demo**, com foco em **integridade de dados**, **performance** e **consistência**, mesmo em um cenário sem backend e com dados totalmente mockados.

O objetivo é demonstrar como um Kanban pode ser estruturado de forma robusta no frontend, refletindo padrões utilizados em aplicações reais.

---

## Visão Geral

O Kanban Demo é uma aplicação frontend construída com **React + TypeScript**, utilizando estado local e dados em memória.

Não há persistência nem comunicação com backend. Ainda assim, a arquitetura foi pensada para ser:
- previsível
- consistente
- fácil de evoluir para um cenário com backend real

---

## Modelo de Dados

A estrutura segue um modelo normalizado:

Board
 ├─ Columns[]
 │   ├─ id
 │   ├─ title
 │   ├─ position
 │   └─ Tasks[]
 │       ├─ id
 │       ├─ title
 │       ├─ priority
 │       ├─ dueDate
 │       └─ metadata

### Princípios adotados

- Cada **tarefa pertence a uma única coluna**
- Identificadores são gerados no momento da criação e **não mudam**
- A ordem das colunas é controlada pelo campo `position`
- A ordem das tarefas é determinada pelo índice no array

Essa abordagem garante simplicidade, previsibilidade e compatibilidade com drag-and-drop.

---

## Integridade de Dados

A integridade do estado é garantida por algumas regras fundamentais:

### Atualizações Atômicas

Operações como mover tarefas entre colunas são realizadas em **uma única atualização de estado**.

Isso evita:
- duplicação de tarefas
- estados intermediários inválidos
- inconsistências visuais durante interações rápidas

### IDs Estáveis

- IDs são criados apenas uma vez
- Nunca são recalculados durante renderizações
- Garantem estabilidade para reconciliação do React e drag-and-drop

---

## Consistência de Estado

### Fonte Única de Verdade

Todo o Kanban é controlado por um único estado central (`board`), gerenciado por um hook dedicado.

### Atualizações Baseadas no Estado Anterior

Todas as mutações utilizam `setBoard((prev) => ...)`, garantindo consistência mesmo em interações rápidas.

### Validação de Drag-and-Drop

Eventos de drag-and-drop são validados antes da mutação, ignorando operações sem efeito.

---

## Performance

- Uso criterioso de `useCallback` e `useMemo`
- Atualizações imutáveis e superficiais
- Renderização do item arrastado via `createPortal`

---

## Limitações Conhecidas

- Sem persistência
- Sem concorrência
- Estado reiniciado ao recarregar

---

## Evolução para Backend

A arquitetura permite evolução para:
- Atualizações otimistas
- Persistência
- Controle de versão
- Auditoria

Para um guia passo a passo de como estender este demo para produção (Optimistic UI, position em float, WebSocket, schema de banco), consulte [docs/do-demo-para-producao.md](docs/do-demo-para-producao.md).

---

## Conclusão

Mesmo sendo um demo, o projeto aplica princípios usados em aplicações reais.
