# Brev.ly - Encurtador de Links

Sistema fullstack de encurtamento de URLs.

## 🚀 Pré-requisitos

- Node.js 20+
- npm ou pnpm

## 📦 Instalação

### Opção 1: Setup Automático (Recomendado)
```bash
# Instalar todas dependências + criar banco
npm run setup

# Rodar projeto completo
npm run dev
```

Acesse:
- **Frontend:** http://localhost:5173
- **API:** http://localhost:3000

### Opção 2: Manual
```bash
# API
cd apps/api
npm install
npm run db:migrate
npm run dev

# Web (outro terminal)
cd apps/web
npm install
npm run dev
```

## 🛠️ Comandos Disponíveis
```bash
npm run setup        # Instalar tudo + criar banco
npm run dev          # Rodar API + Web juntos
npm run dev:api      # Rodar apenas API
npm run dev:web      # Rodar apenas Web
npm run install:all  # Instalar dependências
npm run db:setup     # Criar banco de dados
```

## 📁 Estrutura
```
brev-ly/
├── apps/
│   ├── api/          # Backend (Node.js + Express)
│   └── web/          # Frontend (React + Vite)
└── package.json      # Scripts principais
```

## 🎓 Desenvolvido para

[Nome da Disciplina] - [Nome da Faculdade]

**Alunos:**
- [Seu Nome]

**Professor:**
- [Nome do Professor]