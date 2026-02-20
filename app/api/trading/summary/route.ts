import { NextResponse } from 'next/server'

export async function GET(){
  // Phase 1 mock
  return NextResponse.json({
    pnl24h: 3.32,
    recentTrades: [
      { id: 't1', time: '2026-02-19T22:40:00Z', market: 'BTC', side: 'BUY', size: 10, result: 'win' },
      { id: 't2', time: '2026-02-19T22:38:00Z', market: 'ETH', side: 'SELL', size: 5, result: 'loss' },
    ]
  })
}
