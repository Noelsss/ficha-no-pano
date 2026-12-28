import { useState } from 'react'
import { baixarBackup } from '../lib/backup'

// Só o admin vê. O RLS é quem garante: para os outros, pagamentos viria vazio.
function BotaoBackup() {
  const [baixando, setBaixando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const baixar = async () => {
    setBaixando(true)
    setAviso(null)
    try {
      const n = await baixarBackup()
      setAviso({ texto: `Backup gerado: ${n.etapas} etapas, ${n.players} jogadores, ${n.pagamentos} pagamentos` })
    } catch (e) {
      console.error(e)
      setAviso({ erro: true, texto: `Backup não gerado — ${e.message}` })
    } finally {
      setBaixando(false)
    }
  }

  return (
    <>
      <button className="admin-link" onClick={baixar} disabled={baixando}>
        {baixando ? 'Gerando…' : 'Baixar backup'}
      </button>
      {aviso && (
        <span role="status" className={aviso.erro ? 'admin-aviso admin-erro' : 'admin-aviso'}>
          {aviso.texto}
        </span>
      )}
    </>
  )
}

// Barra de sessão: quem está logado, o backup (admin) e o botão de sair.
// O formulário de entrada virou a tela `Login`, que agora é um portão.
export default function AdminBar({ isAdmin, me, session, erroRede, sair }) {
  return (
    <div className="admin-bar">
      <span className={isAdmin ? 'admin-ok' : 'admin-ro'}>
        {isAdmin ? '✓ Admin' : '👤'} · {me?.nome || session?.user?.email}
      </span>
      {erroRede && <span className="admin-erro">⚠️ Sem conexão com o servidor</span>}
      {isAdmin && <BotaoBackup />}
      <button className="admin-link" onClick={sair}>Sair</button>
    </div>
  )
}
