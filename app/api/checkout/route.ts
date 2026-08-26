import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // ⚠️ Asegurate de usar la URL de Producción si el flujo en n8n está Activo
    const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook/simulador-compra';

    const n8nRes = await fetch(N8N_WEBHOOK_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json', // Sin la llave extra al final
  },
  body: JSON.stringify(body),
});

    if (!n8nRes.ok) {
      const errorText = await n8nRes.text();
      console.error('Error desde n8n:', n8nRes.status, errorText);
      return NextResponse.json(
        { error: `n8n respondió con código ${n8nRes.status}` },
        { status: n8nRes.status }
      );
    }

    const data = await n8nRes.json().catch(() => ({ message: 'OK' }));
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('Error enviando petición a n8n:', error);
    return NextResponse.json(
      { error: 'No se pudo contactar con el servidor n8n' },
      { status: 500 }
    );
  }
}