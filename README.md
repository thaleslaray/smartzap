<div align="center">

# SmartZap

**Campanhas e atendimento no WhatsApp, com agentes de IA, rodando na sua própria conta.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000)](https://nextjs.org)
[![Node](https://img.shields.io/badge/node-%E2%89%A520.9-339933)](https://nodejs.org)
[![WhatsApp Cloud API](https://img.shields.io/badge/WhatsApp-Cloud%20API-25D366)](https://developers.facebook.com/docs/whatsapp/cloud-api)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green)](LICENSE)

<img src="docs/fluxo.svg" alt="Você usa o painel do SmartZap; ele guarda os dados no Supabase, põe os envios na fila do QStash e fala com o contato pela API oficial do WhatsApp" width="760">

</div>

<details>
<summary>Sumário</summary>

- [Por que usar](#por-que-usar)
- [Aviso de risco](#aviso-de-risco)
- [Instalação](#instalação)
- [Uso](#uso)
- [Segurança: quem entra onde](#segurança-quem-entra-onde)
- [Como é testado](#como-é-testado)
- [Problemas comuns](#problemas-comuns)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Limites conhecidos](#limites-conhecidos)
- [Contribuindo](#contribuindo)

</details>

## Por que usar

O SmartZap junta em um só painel o envio de campanhas, a caixa de entrada e os agentes de IA do seu WhatsApp. O banco, a fila e a hospedagem ficam em contas suas.

- **Campanhas com conferência antes do envio**: escolha o template aprovado, rode o Precheck e acompanhe enviados, entregues e lidos.
- **Inbox com IA**: responda à mão ou deixe um agente responder, com memória opcional pelo Mem0.
- **Instalação por assistente na tela**: você faz o fork, publica na Vercel e o assistente cria o banco e as variáveis.

Também há gestão de contatos (importação por CSV, campos próprios, bloqueio de quem não quer receber), criação e sincronização de templates, formulários de captação por link público e notificações no celular (PWA).

## Aviso de risco

> [!WARNING]
> Quem tem a senha mestra ou a chave de API manda mensagens em nome do seu número e vê seus contatos. Disparos fora das regras da Meta podem bloquear a conta do WhatsApp. Configure o **App Secret** da Meta: sem ele, o SmartZap não tem como confirmar que uma mensagem recebida veio mesmo da Meta.

## Instalação

> [!NOTE]
> Precisa de contas no [GitHub](https://github.com/), [Vercel](https://vercel.com/), [Supabase](https://supabase.com/), [Upstash](https://upstash.com/) (QStash e Redis) e, depois, na [Meta Business](https://business.facebook.com/) para a API do WhatsApp. Reserve de 15 a 20 minutos.

### Passo 1: Fork no GitHub

1. Acesse o repositório do SmartZap
2. Clique no botão **Fork** (canto superior direito)
3. Escolha sua conta pessoal ou organização
4. Aguarde o fork ser criado

> **Pronto quando**: Você ver o repositório `smartzap` na sua conta do GitHub

### Passo 2: Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com/) e faça login
2. Clique em **Add New Project**
3. Conecte sua conta do GitHub (se ainda não conectou)
4. Selecione **smartzap** (seu fork)
5. Clique em **Deploy**

> **Aguarde**: O deploy leva cerca de 2-3 minutos

6. Quando terminar, copie a URL do seu projeto (ex: `https://smartzap-abc123.vercel.app`)

> **Pronto quando**: Você tiver uma URL funcionando

### Passo 3: Rodar o Wizard de Instalação

1. **Acesse o wizard**
   - Abra: `https://SEU-PROJETO.vercel.app/install`

2. **O wizard tem 5 etapas:**

   **Etapa 1 - Seus dados:**
   - Nome completo
   - Email
   - Senha (será usada para login)

   **Etapa 2 - Vercel:**
   - Vá em [vercel.com/account/tokens](https://vercel.com/account/tokens)
   - Clique em **Create Token**
   - Dê um nome (ex: "SmartZap Installer")
   - Cole o token no wizard e selecione o projeto

   **Etapa 3 - Supabase:**
   - Vá em [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)
   - Clique em **Generate new token**
   - Nome: **smartzap**
   - Cole o token no wizard
   - 💡 O projeto será criado automaticamente!

   **Etapa 4 - QStash:**
   - Crie uma conta no [console.upstash.com](https://console.upstash.com)
   - Clique em **QStash** no menu lateral
   - Na aba **Details**, copie o **QSTASH_TOKEN**
   - Cole no wizard

   **Etapa 5 - Redis:**
   - No [console.upstash.com/redis](https://console.upstash.com/redis), clique em **Create Database**
   - Nome: **smartzap** • Região: **São Paulo** (ou mais próxima)
   - Após criar, vá na aba **REST API**
   - Copie **UPSTASH_REDIS_REST_URL** e **UPSTASH_REDIS_REST_TOKEN**
   - Cole ambos no wizard

3. **Confirme e execute**

   Após preencher tudo, o wizard vai:
   - Criar projeto Supabase automaticamente
   - Configurar variáveis de ambiente na Vercel
   - Aplicar migrations no banco
   - Criar usuário administrador
   - Fazer redeploy automático

   **Tempo**: 3-5 minutos

4. **Pronto!**

   Você será redirecionado para fazer login com a senha que criou.

> **Pronto quando**: Você conseguir fazer login!

### Instalação manual (na sua máquina)

1. Faça o clone do seu fork e rode `npm ci` (Node 20.9 ou mais novo).
2. Crie o arquivo `.env.local` com `MASTER_PASSWORD`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` e `QSTASH_TOKEN`.
3. Rode `npm run dev`.

## Uso

### 1. Fazer login

Acesse o sistema e faça login com a **senha** que você configurou no wizard.

### 2. Configurar WhatsApp

1. Vá em **Configurações**
2. Na seção **WhatsApp**, preencha:
   - Phone Number ID
   - Business Account ID
   - Access Token
   - App Secret do app da Meta (é o que permite conferir se as mensagens vêm mesmo da Meta)
3. Configure o **Webhook** no Meta Business Suite:
   - URL: `https://smartzap.example.com/api/webhook`
   - Verify Token: o mesmo que você configurou

### 3. Sincronizar templates

1. Vá em **Templates**
2. Clique em **Sincronizar**
3. Seus templates aprovados aparecerão na lista

### 4. Importar contatos

1. Vá em **Contatos**
2. Clique em **Importar CSV**
3. Mapeie as colunas (nome, telefone, etc.)
4. Importe!

### 5. Criar sua primeira campanha

1. Vá em **Campanhas** → **Nova Campanha**
2. Escolha um template
3. Selecione os contatos
4. Rode o **Precheck** para validar
5. Dispare!

### 6. Testar o Inbox

1. Vá em **Inbox**
2. Peça para alguém enviar uma mensagem para seu número
3. A mensagem aparecerá em tempo real!

### Pedidos por um assistente (MCP)

O SmartZap também atende pelo protocolo MCP, em `https://smartzap.example.com/api/mcp`, com a chave de API. Com o assistente conectado, dá para pedir:

```text
Liste minhas campanhas do SmartZap e diga quantas mensagens foram entregues na última.
```

```text
Procure no SmartZap o contato +55 11 90000-0000 e mostre os dados dele.
```

### WhatsApp

Você precisa de uma conta no Meta Business Suite com acesso à Cloud API.

**O que configurar:**
- **Phone Number ID**: ID do número de telefone
- **Business Account ID**: ID da conta business
- **Access Token**: Token de acesso (permanente recomendado)
- **Verify Token**: Token para verificação do webhook
- **App Secret**: segredo do app da Meta, usado para conferir a assinatura das mensagens recebidas

### Inteligência Artificial

Para usar AI Agents, configure uma chave de API:

| Provedor | Onde conseguir |
|----------|----------------|
| **Google Gemini** | [Google AI Studio](https://makersuite.google.com/app/apikey) |
| **OpenAI** | [platform.openai.com](https://platform.openai.com/api-keys) |
| **Anthropic** | [console.anthropic.com](https://console.anthropic.com/) |

Depois:
1. Vá em **Configurações → IA**
2. Cole a chave de API
3. Escolha o modelo
4. Salve

### Upstash (QStash + Redis)

O SmartZap usa dois serviços do Upstash:

**QStash** - Fila para processar campanhas em lote:
- Vá em [upstash.com](https://upstash.com/) → QStash
- Copie o `QSTASH_TOKEN`

**Redis** - Cache e dados de sessão:
- Vá em [upstash.com](https://upstash.com/) → Redis → Create Database
- Copie `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`

> Ambos são configurados automaticamente pelo wizard.

## Segurança: quem entra onde

| Caminho | O que o SmartZap exige |
|---|---|
| Painel e API | sessão válida (login) ou chave de API |
| `/api/webhook` | token de verificação e assinatura da Meta |
| `/api/flows/endpoint` | conteúdo criptografado e, com App Secret, assinatura da Meta |
| `/api/campaign/dispatch` | assinatura do QStash, sessão ou chave de API |
| `/api/campaign/workflow` | assinatura do QStash |
| `/api/public/...` (formulários) e telas de login | nada: são públicos de propósito |
| `/api/installer/...` | aberto só antes da instalação; depois, login ou chave de administrador |

As chaves de assinatura do QStash são buscadas com o seu `QSTASH_TOKEN`. Não é preciso configurar nada.

## Como é testado

| Conferência | O que prova |
|---|---|
| `npm test -- --run` (Vitest) | regras de negócio, telas principais e a recusa de acesso sem sessão ou assinatura |
| `npx tsc --noEmit` | os tipos fecham |
| [Workflow de testes](.github/workflows/test.yml) | os dois itens acima a cada pull request para a `main` |

## Problemas comuns

<details>
<summary>Ver problemas e soluções</summary>

### Não consigo fazer login

**Possíveis causas:**
- Senha incorreta
- Wizard não foi completado

**Solução:**
- Verifique se completou a instalação via wizard
- Confirme a senha que você configurou
- Veja a seção **Como resetar minha senha?**, no fim desta lista

### Mensagens não estão sendo enviadas

**Possíveis causas:**
- Credenciais do WhatsApp incorretas
- Token expirado
- Template não aprovado

**Solução:**
1. Verifique as credenciais em **Configurações**
2. Confirme que o template está aprovado no Meta
3. Veja os logs da campanha para erros específicos

### Webhook não recebe mensagens

**Possíveis causas:**
- URL do webhook incorreta
- Verify token não confere
- Webhook não configurado no Meta

**Solução:**
1. Verifique se a URL está correta: `https://smartzap.example.com/api/webhook`
2. Confirme o verify token nas duas pontas
3. Se a Meta entrega e o SmartZap recusa (erro 401), confira o App Secret salvo
4. Teste com: `curl "https://smartzap.example.com/api/webhook?hub.verify_token=SEU_TOKEN&hub.challenge=test&hub.mode=subscribe"`

### AI Agent não responde

**Possíveis causas:**
- Chave de API não configurada
- Agente não está ativo
- Créditos da API esgotados

**Solução:**
1. Vá em **Configurações → IA**
2. Verifique se a chave está preenchida
3. Confirme que o agente está ativo
4. Verifique os logs do agente

### Campanha travou

**Possíveis causas:**
- Problema no QStash
- Erro no template

**Solução:**
1. Veja o status em **Campanhas**
2. Clique na campanha para ver detalhes
3. Se necessário, pause e retome

### Push notifications não funcionam

**Possíveis causas:**
- PWA não instalado
- Permissões negadas

**Solução:**
1. Instale o app como PWA (adicionar à tela inicial)
2. Aceite as permissões de notificação
3. Em iOS, precisa adicionar à tela inicial primeiro


### Como resetar minha senha?

A senha do SmartZap é a variável `MASTER_PASSWORD` no seu projeto Vercel.

**Passo a passo:**

1. Acesse [vercel.com](https://vercel.com) e abra seu projeto SmartZap
2. Vá em **Settings → Environment Variables**
3. Encontre `MASTER_PASSWORD`, clique nos 3 pontinhos → **Edit**
4. Apague o valor atual e digite sua nova senha em texto simples (ex: `MinhaSenha123`)
5. Clique em **Save**
6. Vá em **Deployments**, clique nos 3 pontinhos do deploy mais recente → **Redeploy**
7. Aguarde ~1 minuto e faça login com a nova senha.

> **Importante:** coloque apenas texto simples no campo — sem aspas, sem hash, sem espaços extras.

</details>

## Estrutura do repositório

```text
app/          páginas e rotas da API (Next.js)
components/   telas e componentes
hooks/        hooks do React
lib/          regras, integrações e autenticação
services/     acesso à API pelo navegador
supabase/     migrations do banco
proxy.ts      quem pode entrar em cada caminho
```

Stack: Next.js 16, React 19, Tailwind CSS v4, Supabase, Upstash QStash e Redis, Vercel AI SDK v6, Meta Cloud API v24. Mais detalhes para quem desenvolve em [CLAUDE.md](CLAUDE.md).

## Limites conhecidos

- Sem App Secret, o webhook aceita eventos que tragam o ID da sua conta de WhatsApp Business, sem conferir assinatura. A tela de Ajustes avisa.
- A tela de atendimento por link (`/atendimento?token=...`) só abre as conversas para quem também está logado.
- As notificações do Google Agenda (`/api/integrations/google-calendar/webhook`) são recusadas, porque a rota exige login.
- `npm run lint` acusa hoje um erro de configuração em `hooks/useRealtimeQuery.ts`.
- No Node 26, parte dos testes que usam `localStorage` falha. No Node 22 todos passam.

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md). As mudanças estão no [CHANGELOG.md](CHANGELOG.md). Para avisar de uma falha de segurança, veja [SECURITY.md](SECURITY.md).

## Licença

[MIT](LICENSE), Thales Laray.
