import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 👈 Se corrige el nombre exacto de la variable definida en .env.local
    const N8N_WEBHOOK_URL =
      process.env.N8N_OPERATIONS_WEBHOOK_URL ||
      "http://localhost:5678/webhook/operaciones-auditoria";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error devuelto por n8n:", errorText);
      return NextResponse.json(
        { error: "Error en la respuesta de n8n", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error en /api/operations:", error);

    if (error.name === "AbortError") {
      return NextResponse.json(
        { error: "Tiempo de espera agotado al conectar con n8n (Timeout 60s)" },
        { status: 540 }
      );
    }

    return NextResponse.json(
      { error: "Error interno del servidor", details: error.message },
      { status: 500 }
    );
  }
}