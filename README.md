# AgendaZap

Micro-SaaS de agendamento online para pequenos negócios brasileiros. Focado em simplicidade, mobile-first e integração futura com WhatsApp (Evolution API).

## Stack

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (PostgreSQL + Auth)
- **Deploy:** Vercel

## Funcionalidades (MVP)

### Painel do profissional
- Dashboard com agendamentos do dia e estatísticas
- CRUD de serviços (nome, duração, preço, descrição)
- Configuração de horários semanais e bloqueios
- Lista de agendamentos com cancelar/concluir
- Lista de clientes (auto-cadastro no agendamento)
- Configurações (negócio, slug, WhatsApp, intervalo)

### Página pública (`/seu-slug`)
- Fluxo em 5 passos: serviço → data → horário → dados → confirmar
- Cálculo dinâmico de horários disponíveis
- Prevenção de conflitos (trigger no banco + validação)

### Futuro (estruturado)
- Lembretes e confirmações via WhatsApp (`src/lib/whatsapp/client.ts`)
- Google Calendar, pagamentos, multi-profissional, planos SaaS

## Setup

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o SQL em `supabase/migrations/001_initial_schema.sql` no SQL Editor
3. Em **Authentication → URL Configuration**, adicione:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/**`

### 2. Variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha com as chaves do Supabase (Settings → API).

### 3. Rodar localmente

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### 4. Deploy na Vercel

1. Importe o repositório na Vercel
2. Configure as variáveis de ambiente
3. Atualize as URLs no Supabase Auth para o domínio de produção

## Estrutura de pastas

```
src/
├── app/
│   ├── (auth)/          # Login e cadastro
│   ├── (dashboard)/     # Painel protegido
│   ├── [slug]/            # Página pública de agendamento
│   └── page.tsx           # Landing
├── components/
│   ├── ui/                # shadcn/ui
│   ├── dashboard/
│   ├── booking/
│   ├── auth/
│   └── shared/
├── lib/
│   ├── actions/           # Server Actions
│   ├── scheduling/        # Lógica de slots
│   ├── supabase/
│   └── whatsapp/          # Evolution API (futuro)
└── types/
supabase/migrations/       # Schema SQL
```

## Link público

Cada profissional recebe um slug automático no cadastro. A página fica em:

```
https://seu-dominio.com/nome-do-negocio
```

## WhatsApp (Evolution API)

Quando configurar as variáveis `EVOLUTION_API_*`, confirmações serão enviadas automaticamente após cada agendamento público.

## Licença

Projeto privado — uso comercial conforme sua estratégia de produto.
