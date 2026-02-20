import { NextResponse } from 'next/server'

export async function POST(req: Request){
  try{
    const body = await req.json();
    const id = body.id;
    return NextResponse.json({ ok: true, message: `flagged ${id}` })
  }catch(e){
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
