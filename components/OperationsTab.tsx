'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Metrics {
  stock_critico_cant: number;
  deudas_proveedores: number;
  cobros_pendientes: number;
  balance_estimado: number;
}

export default function OperationsTab() {
  const [loading, setLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [reporte, setReporte] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [emailDestino, setEmailDestino] = useState('');

  const ejecutarAuditoria = async () => {
    setLoading(true);
    setReporte(null);

    try {
      const res = await fetch('/api/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'AUDITORIA_SOLICITADA',
          fecha: new Date().toISOString(),
        }),
      });

      const responseData = await res.json();
      
      // 1. Desempaquetar la respuesta
      let data = responseData;
      if (typeof responseData === 'string') {
        try { data = JSON.parse(responseData); } catch (e) {}
      } else if (typeof responseData.output === 'string') {
        try { data = JSON.parse(responseData.output); } catch (e) {}
      }

      // 2. Extraer el informe en Markdown
      let textoMarkdown = data.informe || data.text || data.result;
      if (textoMarkdown && typeof textoMarkdown === 'string') {
        setReporte(textoMarkdown.replace(/\\n/g, '\n').replace(/^"|"$/g, ''));
      } else {
        setReporte('⚠️ La auditoría finalizó pero n8n no devolvió el texto del informe.');
      }

      // 3. Extraer métricas reales sin fallback hardcodeado
      const m = data.metrics || data;
      
      const stock = m.stock_critico_cant ?? m.stock_critico;
      const deudas = m.deudas_proveedores ?? m.deudas;
      const cobros = m.cobros_pendientes ?? m.cobros;
      const balance = m.balance_estimado ?? m.balance;

      if (stock !== undefined || deudas !== undefined || cobros !== undefined || balance !== undefined) {
        setMetrics({
          stock_critico_cant: Number(stock ?? 0),
          deudas_proveedores: Number(deudas ?? 0),
          cobros_pendientes: Number(cobros ?? 0),
          balance_estimado: Number(balance ?? 0),
        });
      } else {
        setMetrics(null);
      }
    } catch (err) {
      console.error(err);
      setReporte('⚠️ Error al generar el informe con n8n.');
    } finally {
      setLoading(false);
    }
  };

  const enviarEmail = async () => {
    if (!reporte) return;
    
    if (!emailDestino || !emailDestino.includes('@')) {
      alert('⚠️ Por favor ingresá un email válido.');
      return;
    }

    setSendingEmail(true);

    // Adjuntar resumen visual de KPIs al inicio del cuerpo del mail
    const resumenKPIs = metrics ? `
### 📊 RESUMEN DE KPIs OPERATIVOS
* **Stock Crítico:** ${metrics.stock_critico_cant} SKU(s)
* **Cuentas por Pagar:** $${metrics.deudas_proveedores.toLocaleString('es-AR')}
* **Cobros Pendientes:** $${metrics.cobros_pendientes.toLocaleString('es-AR')}
* **Balance de Caja:** $${metrics.balance_estimado.toLocaleString('es-AR')}

---

` : '';

    try {
      const res = await fetch('/api/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'ENVIAR_EMAIL',
          email: emailDestino,
          informe: resumenKPIs + reporte,
        }),
      });

      if (res.ok) {
        alert(`📧 ¡Informe enviado exitosamente a ${emailDestino}!`);
        setEmailDestino('');
      } else {
        alert('❌ Error al enviar el correo mediante n8n.');
      }
    } catch (err) {
      console.error(err);
      alert('⚠️ Hubo un fallo en la conexión al enviar el correo.');
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-6 shadow-sm">
        
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-main)]">📊 Panel Operativo & Auditoría General</h2>
            <p className="text-xs text-[var(--text-muted)]">Indicadores clave de rendimiento y análisis ejecutivo generado por n8n</p>
          </div>
          <button 
            onClick={ejecutarAuditoria}
            disabled={loading}
            className="bg-[var(--accent)] hover:opacity-90 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer shadow-sm"
          >
            {loading ? '🧠 Procesando...' : '🔄 Correr Auditoría'}
          </button>
        </div>

        {/* Tarjetas Dashboard (KPIs) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 rounded-2xl space-y-1">
            <span className="text-xs text-[var(--text-muted)] font-semibold uppercase font-mono">Stock Crítico</span>
            <p className="text-2xl font-extrabold text-red-500">
              {metrics ? `${metrics.stock_critico_cant} SKU${metrics.stock_critico_cant === 1 ? '' : 's'}` : '--'}
            </p>
            <span className="text-[10px] text-[var(--text-muted)]">Bajo mínimo reposición</span>
          </div>

          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 rounded-2xl space-y-1">
            <span className="text-xs text-[var(--text-muted)] font-semibold uppercase font-mono">Cuentas p/ Pagar</span>
            <p className="text-2xl font-extrabold text-amber-500">
              {metrics ? `$${metrics.deudas_proveedores.toLocaleString('es-AR')}` : '--'}
            </p>
            <span className="text-[10px] text-[var(--text-muted)]">Vencimientos a 30 días</span>
          </div>

          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 rounded-2xl space-y-1">
            <span className="text-xs text-[var(--text-muted)] font-semibold uppercase font-mono">Cobros Pendientes</span>
            <p className="text-2xl font-extrabold text-emerald-500">
              {metrics ? `$${metrics.cobros_pendientes.toLocaleString('es-AR')}` : '--'}
            </p>
            <span className="text-[10px] text-[var(--text-muted)]">Saldos a favor por cobrar</span>
          </div>

          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 rounded-2xl space-y-1">
            <span className="text-xs text-[var(--text-muted)] font-semibold uppercase font-mono">Balance Caja</span>
            <p className="text-2xl font-extrabold text-[var(--accent)]">
              {metrics ? `$${metrics.balance_estimado.toLocaleString('es-AR')}` : '--'}
            </p>
            <span className="text-[10px] text-[var(--text-muted)]">Flujo proyectado</span>
          </div>
        </div>

        {/* Reporte Extenso Formateado con Markdown */}
        {reporte && (
          <div className="mt-6 bg-[var(--bg-subtle)] border border-[var(--border-color)] p-6 rounded-2xl space-y-4">
            
            {/* Header del reporte + Formulario de envío */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[var(--border-color)] pb-3 gap-3">
              <h3 className="text-xs font-bold text-[var(--accent)] font-mono uppercase tracking-wider">
                📋 Informe Ejecutivo & Plan de Acción
              </h3>
              
              {/* Formulario dinámico */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input 
                  type="email" 
                  placeholder="ejemplo@correo.com"
                  value={emailDestino}
                  onChange={(e) => setEmailDestino(e.target.value)}
                  className="bg-[var(--bg-card)] border border-[var(--border-color)] text-xs text-[var(--text-main)] px-3 py-1.5 rounded-xl focus:outline-none focus:border-[var(--accent)] w-full sm:w-56"
                />
                <button
                  onClick={enviarEmail}
                  disabled={sendingEmail}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition cursor-pointer shadow-sm whitespace-nowrap"
                >
                  {sendingEmail ? '📤 Enviando...' : '📧 Enviar'}
                </button>
              </div>
            </div>
            
            <div className="text-xs text-[var(--text-main)] leading-relaxed font-sans space-y-3 overflow-x-auto">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  table: ({ ...props }) => (
                    <table className="w-full text-left border-collapse border border-[var(--border-color)] my-4 rounded-lg overflow-hidden" {...props} />
                  ),
                  thead: ({ ...props }) => (
                    <thead className="bg-[var(--bg-card)] border-b border-[var(--border-color)]" {...props} />
                  ),
                  th: ({ ...props }) => (
                    <th className="border border-[var(--border-color)] px-4 py-2 font-bold text-[var(--text-main)]" {...props} />
                  ),
                  td: ({ ...props }) => (
                    <td className="border border-[var(--border-color)] px-4 py-2 text-[var(--text-muted)]" {...props} />
                  ),
                  tr: ({ ...props }) => (
                    <tr className="hover:bg-[var(--bg-card)] transition-colors" {...props} />
                  ),
                }}
              >
                {reporte}
              </ReactMarkdown>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}