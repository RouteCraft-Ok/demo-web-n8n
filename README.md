# 🚀 Business Automation Suite (Next.js 15 + n8n + AI)

Un ecosistema SaaS **End-to-End** que simula la operativa digital de una PyME o E-commerce en tiempo real. Integra un frontend reactivo con **Next.js**, diseño responsivo con **Tailwind CSS**, y una arquitectura de automatización de backoffice potenciada por **n8n**, **Agentes de IA** y **Telegram Bot**.

🔗 **Repositorio:** [github.com/RouteCraft-Ok/demo-web-n8n](https://github.com/RouteCraft-Ok/demo-web-n8n.git)

---

## 🌟 Arquitectura y Funcionalidades

### 🛒 1. E-Commerce & Checkout Omnicanal
* **Gestión de Inventario Dinámico:** Carga de productos, actualización de stock en tiempo real y persistencia local.
* **Procesamiento de Órdenes:** Captura compras mediante Webhook.
* **Notificaciones Instantáneas:** Alerta automática al vendedor vía **Telegram Bot** con los detalles de la orden y actualización de stock restante, mientras el comprador recibe su comprobante por correo.

### 👩‍💼 2. Secretaria Virtual con Agente de IA
* **Atención 24/7:** Chat interactivo impulsado por n8n AI Agents.
* **Lógica de Negocio:** Responde consultas frecuentes, horarios, políticas de devolución y agendamiento de citas.
* **Aislamiento de Sesiones:** Manejo de `sessionId` único para contexto de conversación independiente por usuario.

### 📊 3. Panel Operativo & Auditoría Ejecutiva
* **Tablero de KPIs:** Monitoreo visual de stock crítico, cuentas por pagar, cobros pendientes y balance proyectado.
* **Informes en Markdown:** Generación de diagnósticos operativos en formato rico desde n8n.
* **Dispatch de Reportes:** Envío del informe ejecutivo formateado directamente al email corporativo.

---

## 🛠️ Tech Stack

* **Frontend:** Next.js 15 (App Router), React, TypeScript.
* **Estilos:** Tailwind CSS (Dark/Light mode nativo, mobile-first design).
* **Motor de Automatización:** n8n (Self-hosted / Cloud).
* **Integraciones:** Telegram Bot API, SMTP/Email Service, OpenAI / LangChain (n8n Nodes).

---

## ⚙️ Variables de Entorno

Creá un archivo `.env.local` en la raíz con las siguientes variables:

```env
N8N_RECOMMEND_WEBHOOK_URL=http://localhost:5678/webhook/recomendador-ia
N8N_OPERATIONS_WEBHOOK_URL=http://localhost:5678/webhook/operaciones-auditoria
``` 

🚀 Instalación y Ejecución Local
Clonar el repositorio:

Bash
git clone [https://github.com/RouteCraft-Ok/demo-web-n8n.git](https://github.com/RouteCraft-Ok/demo-web-n8n.git)
cd demo-web-n8n
Instalar dependencias:

Bash
npm install
Iniciar servidor de desarrollo:

Bash
npm run dev
Abrir en el navegador: http://localhost:3000

🛰️ Eventos de Webhooks (n8n Routing)
Los endpoints de la aplicación envían cargas JSON estructuradas con la clave event para enrutamiento interno mediante nodos Switch en n8n:

NUEVA_COMPRA: Dispara alerta en Telegram y comprobante.

CHAT_SECRETARIA: Consulta enviada al agente de IA.

AUDITORIA_SOLICITADA: Ejecuta la generación del reporte en Markdown.

ENVIAR_EMAIL: Despacha el informe ejecutivo por correo.