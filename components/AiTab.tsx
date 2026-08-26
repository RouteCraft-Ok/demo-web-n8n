'use client';

import { useState, useRef, useEffect } from 'react';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export default function AiTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: '¡Hola! Soy Sofía, tu secretaria virtual. ¿En qué te puedo ayudar hoy? Podés consultarme por devoluciones, horarios o agendar una cita (Atención: Lun a Vie de 9 a 18 hs).',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Genera un ID de sesión único al cargar la pantalla
    setSessionId(`user_${Math.random().toString(36).substring(2, 9)}`);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userText = inputMessage;
    const userMsg: ChatMessage = {
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'CHAT_SECRETARIA',
          mensaje_usuario: userText,
          sessionId: sessionId,
          fecha: new Date().toISOString(),
        }),
      });

      if (!response.ok) throw new Error('Error al conectar con el asistente.');
      const data = await response.json();

      const botMsg: ChatMessage = {
        sender: 'bot',
        text: data.output || data.respuesta || 'Recibí tu consulta. ¿En qué más puedo ayudarte?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: '⚠️ Tuve un problema para conectarme con el servidor. Revisá que el flujo de n8n esté activo.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 shadow-sm flex flex-col h-[650px]">
      {/* Encabezado del Chat */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center font-bold text-lg">
            👩‍💼
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-main)]">Secretaria Virtual (Sofía)</h3>
            <p className="text-xs text-[var(--text-muted)]">En línea • Atención Lun a Vie 9-18 hs</p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-green-500/10 text-green-500 border border-green-500/20 px-2.5 py-1 rounded-full font-bold">
          ● n8n AI Agent
        </span>
      </div>

      {/* Cuerpo de Mensajes */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-[var(--accent)] text-white rounded-br-none'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-color)] rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 px-1 font-mono">{msg.time}</span>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-mono animate-pulse">
            <span>👩‍💼 Sofía está escribiendo...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input de Entrada */}
      <form onSubmit={handleSendMessage} className="mt-4 pt-3 border-t border-[var(--border-color)] flex gap-2">
        <input
          type="text"
          placeholder="Escribí tu consulta aquí (ej: 'Agendar cita Lun a Vie de 9 a 18 hs' o 'Devolución')..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          className="flex-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !inputMessage.trim()}
          className="bg-[var(--accent)] hover:opacity-90 disabled:opacity-50 text-white font-bold px-5 py-3 rounded-xl text-xs transition cursor-pointer shadow-sm"
        >
          Enviar 🚀
        </button>
      </form>
    </div>
  );
}