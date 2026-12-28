import { useState } from 'react'
import {
  calcularAcerto, indicePremio, labelPosicao, posicaoDoResultado, premioDoJogador,
} from '../lib/scoring'

const fmt = (n) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const fmtData = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

const medalha = (idx) =>
  idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : ''

const MEDALHAS = ['🥇', '🥈', '🥉']

// Monta o texto do acerto para colar no WhatsApp.
function montarTextoWhatsapp(e, pix) {
  const ehMF = e.num === 'MF'
  const L = []
  L.push(ehMF
    ? `🏆 *Mesa Final* · ${fmtData(e.data)}`
    : `🃏 *Ficha no Pano* — Etapa ${e.num} · ${fmtData(e.data)}`)
  if (e.sede) L.push(`🏠 Sede: ${e.sede}`)

  const podio = e.resultados
    .filter((r) => indicePremio(r.pts) >= 0)
    .sort((a, b) => b.pts - a.pts)
  if (podio.length) {
    L.push('')
    L.push('🏆 *Premiação*')
    for (const r of podio) {
      const idx = indicePremio(r.pts)
      L.push(`${MEDALHAS[idx]} ${r.name} — ${fmt(premioDoJogador(r, e.prizes))}${typeof r.premio === 'number' ? ' (acordo)' : ''}`)
    }
  }

  const acerto = calcularAcerto(e).sort((a, b) => a.saldo - b.saldo)
  L.push('')
  L.push('💸 *Acerto*')
  if (pix) L.push(`🔑 Pix: ${pix}`)
  for (const a of acerto) {
    if (a.saldo < 0) L.push(`• ${a.name}: paga ${fmt(-a.saldo)}`)
    else if (a.saldo > 0) L.push(`• ${a.name}: recebe ${fmt(a.saldo)}`)
    else L.push(`• ${a.name}: quitado`)
  }

  if (!ehMF && e.fundoFT) {
    L.push('')
    L.push(`🏁 Fundo da Mesa Final desta etapa: ${fmt(e.fundoFT)}`)
  }
  return L.join('\n')
}

// isAdmin vê o acerto e copia para o WhatsApp; canEdit também altera (falso em
// temporada encerrada).
function EtapaItem({ e, onExcluir, onEditar, isAdmin, canEdit, pix }) {
  const [verAcerto, setVerAcerto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const ehMF = e.num === 'MF'

  async function copiarWhatsapp() {
    try {
      await navigator.clipboard.writeText(montarTextoWhatsapp(e, pix))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      alert('Não consegui copiar automaticamente. Tente de novo.')
    }
  }
  const ordenados = [...e.resultados].sort((a, b) => {
    const pa = posicaoDoResultado(a) || Infinity
    const pb = posicaoDoResultado(b) || Infinity
    return pa - pb
  })
  // colocados aparecem na lista; sem colocação (etapas antigas) vão no rodapé
  const pontuaram = ordenados.filter((r) => posicaoDoResultado(r) > 0)
  const demais = ordenados.filter((r) => posicaoDoResultado(r) === 0)
  const acerto = e.detalhado ? calcularAcerto(e) : null
  const titulo = ehMF ? '🏆 Mesa Final' : `Etapa #${e.num}`

  return (
    <div className={`etapa-item ${ehMF ? 'mf' : ''}`}>
      <div className="etapa-head">
        <div>
          <strong>{titulo}</strong>
          <span className="etapa-data">{fmtData(e.data)}</span>
        </div>
        <div className="etapa-total">{fmt(ehMF ? e.poolEtapa : e.total)}</div>
        {isAdmin && (
          <button
            className={`btn-copy ${copiado ? 'on' : ''}`}
            title="Copiar acerto para o WhatsApp"
            onClick={copiarWhatsapp}
          >
            {copiado ? '✓ Copiado!' : '📋 WhatsApp'}
          </button>
        )}
        {canEdit && (
          <button
            className="btn-edit"
            title="Editar posicoes, rebuys e acordo"
            onClick={() => onEditar(e.num)}
          >
            Editar
          </button>
        )}
        {canEdit && (
          <button
            className="btn-del"
            title="Excluir"
            onClick={() => {
              if (confirm(`Excluir ${ehMF ? 'a Mesa Final' : `a etapa #${e.num}`}?`)) onExcluir(e.num)
            }}
          >
            Excluir
          </button>
        )}
      </div>

      <div className="etapa-meta">
        {e.sede && <>🏠 {e.sede} · </>}
        {ehMF ? (
          <>💰 {fmt(e.acumulado || 0)} acumulados distribuídos</>
        ) : (
          <>
            {e.buyins} buy-ins ({fmt(e.buyin)}) · {e.rebuys} rebuys ({fmt(e.rebuy)})
            {e.fundoFT != null && <> · 🏁 Mesa Final {fmt(e.fundoFT)}</>}
          </>
        )}
      </div>

      <ol className="resultados">
        {pontuaram.map((r) => {
          const idx = indicePremio(r.pts)
          return (
            <li key={r.name}>
              <span className={`medal ${medalha(idx)}`}>
                {labelPosicao(posicaoDoResultado(r))}
              </span>
              {r.name}
              <span className="pts-tag">{r.pts} pts</span>
              {idx >= 0 && (
                <span className="premio-tag">{fmt(premioDoJogador(r, e.prizes))}</span>
              )}
            </li>
          )
        })}
      </ol>
      {demais.length > 0 && (
        <div className="demais">
          Também jogaram: {demais.map((r) => r.name).join(', ')}
        </div>
      )}

      {acerto && isAdmin && (
        <>
          <button className="link-acerto" onClick={() => setVerAcerto((v) => !v)}>
            {verAcerto ? '▾ ocultar acerto de contas' : '▸ ver acerto de contas'}
          </button>
          {verAcerto && (
            <div className="tabela-wrap">
              <table className="tabela compacta">
                <thead>
                  <tr>
                    <th className="left">Jogador</th>
                    <th>Rebuys</th>
                    <th>Pagou</th>
                    <th>Recebeu</th>
                    <th>Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {acerto.map((a) => (
                    <tr key={a.name}>
                      <td className="left nome">{a.name}</td>
                      <td>{a.rebuys}</td>
                      <td>{fmt(a.pagou)}</td>
                      <td>{a.recebeu ? fmt(a.recebeu) : '—'}</td>
                      <td className={a.saldo >= 0 ? 'pos' : 'neg'}>{fmt(a.saldo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function TabHistorico({ etapas, onExcluir, onEditar, isAdmin, canEdit, pix }) {
  if (!etapas.length) {
    return (
      <div className="card">
        <h2>Histórico</h2>
        <p className="hint">Nenhuma etapa registrada ainda.</p>
      </div>
    )
  }

  const sortKey = (n) => (n === 'MF' ? Infinity : n)
  const ordenadas = [...etapas].sort((a, b) => sortKey(b.num) - sortKey(a.num))

  return (
    <div className="card">
      <h2>Histórico de Etapas</h2>
      {ordenadas.map((e) => (
        <EtapaItem key={e.num} e={e} onExcluir={onExcluir} onEditar={onEditar} isAdmin={isAdmin} canEdit={canEdit} pix={pix} />
      ))}
    </div>
  )
}
