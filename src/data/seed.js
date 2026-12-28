// Temporadas e calendários — "Ficha no Pano"
//
// Este arquivo é compilado para dentro do JS que o navegador baixa, então
// NÃO coloque aqui nada financeiro (valores, premiação, pagamentos) nem
// resultados por jogador. Esses dados vivem só no Supabase, protegidos por
// RLS. Os dados históricos das etapas já estão no banco.
//
// Regras da temporada (para referência):
//   Buy-in R$80 | Rebuy R$70
//   De cada buy-in, R$60 vão para o bolão da etapa e R$20 para a Mesa Final.
//   De cada rebuy,  R$60 vão para o bolão da etapa e R$10 para a Mesa Final.
//   Premiação da etapa: 60% / 30% / 10% sobre o bolão.
//   Pontuação: 1º=10, 2º=8, 3º=6, 4º=5, 5º=4, 6º=3, 7º=2, demais=1.

export const BUYIN = 80
export const REBUY = 70

// Da mais recente para a mais antiga; o app abre na primeira.
//
// `encerrada` só esconde os botões de edição. Quem impede a gravação é o
// banco, pela tabela `temporadas` (ver supabase/2026-12-28-temporadas.sql).
// Para encerrar ou criar uma temporada é preciso mexer nos dois lugares.
//
// Em `calendario`, a Mesa Final é a linha 'MF'; sede vazia = a definir.
// As etapas são sempre na quinta-feira; `nota` é um aviso opcional exibido na etapa.
export const TEMPORADAS = [
  {
    num: 31,
    ano: 2027,
    encerrada: false,
    calendario: [
      { num: 1, data: '2027-01-28', sede: 'Glauber' },
      { num: 2, data: '2027-02-25', sede: '' },
      { num: 3, data: '2027-03-18', sede: '', nota: 'Etapa Antecipada - Feriado' },
      { num: 4, data: '2027-04-29', sede: '' },
      { num: 5, data: '2027-05-20', sede: '', nota: 'Etapa Antecipada - Feriado' },
      { num: 6, data: '2027-06-24', sede: '' },
      { num: 7, data: '2027-07-29', sede: '' },
      { num: 8, data: '2027-08-26', sede: '' },
      { num: 9, data: '2027-09-30', sede: '' },
      { num: 10, data: '2027-10-28', sede: '' },
      { num: 'MF', label: 'Mesa Final', data: '2027-11-25', sede: '' },
    ],
  },
  {
    num: 30,
    ano: 2026,
    encerrada: true,
    calendario: [
      { num: 1, data: '2026-02-26', sede: 'Glauber' },
      { num: 2, data: '2026-03-26', sede: 'Davi' },
      { num: 3, data: '2026-04-23', sede: 'Rui' },
      { num: 4, data: '2026-05-28', sede: 'Cícero' },
      { num: 5, data: '2026-06-25', sede: 'Luiz' },
      { num: 6, data: '2026-07-30', sede: 'Jorginho' },
      { num: 7, data: '2026-08-27', sede: 'Maicon' },
      { num: 8, data: '2026-09-24', sede: 'Bruno' },
      { num: 9, data: '2026-10-29', sede: 'Rafael' },
      { num: 'MF', label: 'Mesa Final', data: '2026-11-26', sede: 'Márcio' },
    ],
  },
]
