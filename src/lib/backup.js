import { supabase } from './supabaseClient'

// Tudo o que é dado do grupo. Tabela nova no schema entra aqui também.
export const TABELAS = [
  'temporadas', 'etapas', 'players', 'pagamentos', 'autorizados', 'solicitacoes',
]

// Lê as linhas cruas (não as convertidas do app), para o arquivo servir de
// restauração. Diferente das leituras de db.js, aqui nenhum erro vira lista
// vazia: um backup incompleto que parece completo é pior que nenhum.
export async function gerarBackup() {
  const partes = await Promise.all(TABELAS.map(async (tabela) => {
    const { data, error, count } = await supabase
      .from(tabela)
      .select('*', { count: 'exact' })
    if (error) throw new Error(`${tabela}: ${error.message}`)
    // A API corta respostas longas sem avisar; a contagem denuncia o corte.
    if (!data || data.length !== count) {
      throw new Error(`${tabela}: vieram ${data?.length ?? 0} de ${count} linhas`)
    }
    return [tabela, data]
  }))
  const dados = Object.fromEntries(partes)

  // Sem permissão o RLS devolve vazio, sem erro.
  if (!dados.etapas.length || !dados.autorizados.length) {
    throw new Error('o banco devolveu tabelas vazias; saia e entre de novo')
  }

  const linhas = Object.fromEntries(partes.map(([t, d]) => [t, d.length]))
  return { gerado_em: new Date().toISOString(), linhas, ...dados }
}

export async function baixarBackup() {
  const backup = await gerarBackup()
  const agora = new Date()
  const p = (n) => String(n).padStart(2, '0')
  const carimbo = `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`
    + `-${p(agora.getHours())}${p(agora.getMinutes())}`

  const url = URL.createObjectURL(
    new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `ficha-no-pano-backup-${carimbo}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  // Revogar na hora cancela o download em alguns navegadores.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return backup.linhas
}
