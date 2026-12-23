export function WebhookSignatureWarning({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <p role="alert" className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-500">
      Sem o App Secret da Meta, o SmartZap não confere a assinatura do webhook: alguém que saiba o ID da sua conta consegue enviar mensagens falsas. Preencha o App Secret em Ajustes (credenciais da Meta) ou a variável META_APP_SECRET.
    </p>
  )
}
