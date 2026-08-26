import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Reemplazá este link con la URL real de tu Webhook en n8n
    const n8nRes = await fetch('http://localhost:5678/webhook/recomendador-ia', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({
        event: body.event || 'CHAT_SECRETARIA',
        mensaje_usuario: body.mensaje_usuario,
        sessionId: body.sessionId || 'sesion_default',
        fecha: new Date().toISOString(),
      }),
    });

    if (!n8nRes.ok) {
      throw new Error(`n8n respondió con estado: ${n8nRes.status}`);
    }

    const rawText = await n8nRes.text();
    let parsedData: any = {};

    try {
      parsedData = JSON.parse(rawText);
    } catch {
      parsedData = { output: rawText };
    }

    const finalOutput = 
      parsedData.output || 
      parsedData.text || 
      parsedData.respuesta || 
      (typeof parsedData === 'string' ? parsedData : 'Sin respuesta del agente');

    return NextResponse.json({ output: finalOutput });

  } catch (error: any) {
    console.error('❌ Error en Next.js pasamanos:', error.message);
    return NextResponse.json(
      { 
        error: 'Error interno en el servidor de Next.js', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}