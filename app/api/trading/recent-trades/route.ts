import { NextResponse } from 'next/server'

export async function GET(){
  return NextResponse.json({
    trades:[
      { id: 't1', time: '2026-02-19T22:40:00Z', market: 'BTC', side: 'BUY', size: 10, result: 'win' },
      { id: 't2', time: '2026-02-19T22:38:00Z', market: 'ETH', side: 'SELL', size: 5, result: 'loss' },
      { id: 't3', time: '2026-02-19T22:36:00Z', market: 'SOL', side: 'BUY', size: 2, result: 'win' },
    ]
  })
}
