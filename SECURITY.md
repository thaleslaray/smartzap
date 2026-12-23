# Segurança

## Como avisar de uma falha

**Não abra issue pública.** Use o botão **Report a vulnerability**, na aba [Security](https://github.com/thaleslaray/smartzap/security) deste repositório. A mensagem chega só para o mantenedor.

Diga o que acontece, como reproduzir e qual versão você usa. **Nunca mande senha, chave ou dado de outra pessoa.**

## O que conta como falha

- Abrir o painel ou a API sem login e sem chave.
- Fazer o SmartZap aceitar um evento ou um disparo que não veio da Meta, do QStash ou de você.
- Ver contatos, conversas, tokens ou chaves sem permissão.

## O que não conta

- Falha que exige já ter a senha, a chave de API ou acesso à sua conta na Vercel ou no Supabase.
- Webhook sem App Secret: o SmartZap avisa na tela e o [README](README.md#limites-conhecidos) explica.

## Versões cobertas

Só o código mais recente da branch `main`.
