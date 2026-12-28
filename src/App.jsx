import { useEffect, useState } from 'react'
import { usePokerState } from './hooks/usePokerState'
import { TEMPORADAS } from './data/seed'
import TabEtapa from './components/TabEtapa'
import TabRanking from './components/TabRanking'
import TabHistorico from './components/TabHistorico'
import TabCalendario from './components/TabCalendario'
import TabAcerto from './components/TabAcerto'
import TabMesaFinal from './components/TabMesaFinal'
import AdminBar from './components/AdminBar'
import Login from './components/Login'
import TabAcessos from './components/TabAcessos'

const rotulo = (t) => `${t.num}ª Temporada · ${t.ano}`

// Sem `onTrocar` (carregando ou na tela de login) mostra só o nome.
function Topo({ temporada, onTrocar }) {
  return (
    <header className="topo">
      <div className="brand">
        <span className="suit">♠</span>
        <div>
          <h1>Ficha no Pano</h1>
          {onTrocar ? (
            <select
              className="temporada-select"
              aria-label="Temporada"
              value={temporada.num}
              onChange={(e) => onTrocar(Number(e.target.value))}
            >
              {TEMPORADAS.map((t) => (
                <option key={t.num} value={t.num}>
                  {rotulo(t)}{t.encerrada ? ' 🔒' : ''}
                </option>
              ))}
            </select>
          ) : (
            <p>{rotulo(temporada)}</p>
          )}
        </div>
        <span className="suit red">♥</span>
      </div>
    </header>
  )
}

export default function App() {
  const {
    temporada, setTemporadaNum,
    etapas, players, ranking, proximoNum, pagamentos,
    addEtapa, deleteEtapa, addPlayer,
    setPagamento, aplicarPagamentos,
    solicitacoes, autorizados, minhaSolicitacao,
    aprovar, recusar, revogar, solicitar,
    session, me, autorizado, isAdmin, carregando, erroRede, entrar, sair,
  } = usePokerState()
  const [tab, setTab] = useState('ranking')
  const [editandoNum, setEditandoNum] = useState(null)

  const calendario = temporada.calendario
  const podeEditar = isAdmin && !temporada.encerrada

  function trocarTemporada(num) {
    setTemporadaNum(num)
    setEditandoNum(null)
    if (tab === 'etapa') setTab('ranking')
  }

  const etapaEdit = etapas.find((e) => e.num === editandoNum) ?? null
  const pendentes = solicitacoes.filter((s) => s.status === 'pendente').length

  const tabs = [
    { id: 'ranking', label: 'Ranking' },
    { id: 'calendario', label: 'Calendário' },
    { id: 'mesafinal', label: 'Mesa Final' },
    ...(podeEditar ? [{ id: 'etapa', label: 'Nova Etapa' }] : []),
    ...(isAdmin ? [
      { id: 'acerto', label: 'Acerto' },
      { id: 'acessos', label: pendentes ? `Acessos (${pendentes})` : 'Acessos' },
    ] : []),
    { id: 'historico', label: 'Histórico' },
  ]

  // se o admin sair enquanto está numa aba restrita, volta para o ranking
  const ABAS_ADMIN = ['etapa', 'acerto', 'acessos']
  useEffect(() => {
    if (ABAS_ADMIN.includes(tab) && !isAdmin) setTab('ranking')
  }, [tab, isAdmin])

  if (carregando) {
    return (
      <div className="app">
        <Topo temporada={temporada} />
        <p className="portao-carregando">Carregando…</p>
      </div>
    )
  }

  // Portão: sem sessão, ou logado sem estar na lista de autorizados,
  // nada do grupo é renderizado.
  if (!session || !autorizado) {
    return (
      <div className="app">
        <Topo temporada={temporada} />
        <Login
          entrar={entrar}
          sair={sair}
          solicitar={solicitar}
          semAcesso={!!session && !autorizado}
          email={session?.user?.email}
          minhaSolicitacao={minhaSolicitacao}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <Topo temporada={temporada} onTrocar={trocarTemporada} />

      <AdminBar
        isAdmin={isAdmin}
        me={me}
        session={session}
        erroRede={erroRede}
        sair={sair}
      />

      <nav className="tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'tab on' : 'tab'}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {temporada.encerrada && (
          <p className="temporada-encerrada">
            🔒 {rotulo(temporada)} encerrada. Somente consulta.
          </p>
        )}
        {tab === 'ranking' && (
          <TabRanking
            ranking={ranking}
            totalEtapas={etapas.filter((e) => e.num !== 'MF').length}
            fundoTemporada={etapas
              .filter((e) => e.num !== 'MF')
              .reduce((s, e) => s + (e.fundoFT || 0), 0)}
          />
        )}
        {tab === 'calendario' && (
          <TabCalendario calendario={calendario} etapas={etapas} />
        )}
        {tab === 'mesafinal' && (
          <TabMesaFinal etapas={etapas} calendario={calendario} />
        )}
        {tab === 'etapa' && podeEditar && (
          <TabEtapa
            key={`${temporada.num}-${etapaEdit ? etapaEdit.num : 'nova'}`}
            players={players}
            proximoNum={proximoNum}
            calendario={calendario}
            etapas={etapas}
            etapaEdit={etapaEdit}
            onCancelarEdicao={() => { setEditandoNum(null); setTab('historico') }}
            onSalvar={(e) => {
              addEtapa(e)
              setEditandoNum(null)
              setTab('historico')
            }}
            onAddPlayer={addPlayer}
          />
        )}
        {tab === 'acerto' && isAdmin && (
          <TabAcerto
            key={temporada.num}
            somenteLeitura={temporada.encerrada}
            inicio={calendario[0].data}
            etapas={etapas}
            players={players}
            pagamentos={pagamentos}
            setPagamento={setPagamento}
            aplicarPagamentos={aplicarPagamentos}
          />
        )}
        {tab === 'acessos' && isAdmin && (
          <TabAcessos
            solicitacoes={solicitacoes}
            autorizados={autorizados}
            aprovar={aprovar}
            recusar={recusar}
            revogar={revogar}
            meuEmail={me?.email}
          />
        )}
        {tab === 'historico' && (
          <TabHistorico
            etapas={etapas}
            onExcluir={deleteEtapa}
            onEditar={(n) => { setEditandoNum(n); setTab('etapa') }}
            isAdmin={isAdmin}
            canEdit={podeEditar}
            pix={me?.pix}
          />
        )}
      </main>
    </div>
  )
}
