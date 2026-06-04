# 💬 EstruLlamo
> Aplicación de Mensajería Distribuida en Tiempo Real con Interfaz "Liquid Glass"

![Banner o Screenshot del Proyecto](https://via.placeholder.com/800x400?text=EstruLlamo+Chat+App)

## 📖 Descripción del Proyecto
**EstruLlamo** es una plataforma de mensajería robusta y rápida diseñada como parte del curso de Aplicaciones Distribuidas. Desarrollada con un stack tecnológico moderno, la aplicación combina la velocidad y reactividad de **React** en el frontend con un backend sólido construido en **Python (Flask)**. Destaca visualmente por su espectacular diseño *Liquid Glass* (Glassmorfismo), ofreciendo una experiencia premium a nivel visual y de usabilidad (UX/UI).

## 🚀 Características Principales

*   🔒 **Autenticación JWT:** Sistema seguro de inicio de sesión y registro de usuarios.
*   ⚡ **Tiempo Real (WebSockets):** Comunicación instantánea impulsada por `Socket.IO`. Cero retrasos al recibir mensajes.
*   👥 **Gestión Avanzada de Grupos:**
    *   Creación de grupos multi-usuario.
    *   Visualización de participantes en tiempo real.
    *   Agregar nuevos participantes "al vuelo" a grupos existentes.
    *   Abandonar grupos (eliminación automática si el grupo queda vacío).
*   🎨 **Experiencia "Liquid Glass":** Transparencias translúcidas, desenfoques de fondo (backdrop-filter) y animaciones fluidas (@keyframes).
*   🟢 **Presencia Dinámica:** Indicadores de usuario "En línea", "Desconectado" y notificación en vivo de "Escribiendo...".
*   ⚙️ **Personalización y Privacidad:** Opción para silenciar notificaciones y vaciar el historial de chat a nivel local.
*   😀 **Soporte de Emojis:** Selector de emojis integrado en la barra de escritura.

---

## 🛠️ Arquitectura y Stack Tecnológico

El proyecto está dividido en dos partes principales totalmente desacopladas (Arquitectura Cliente-Servidor).

### Frontend (Cliente)
*   **Framework:** React 18 con Vite (para máxima velocidad de construcción).
*   **Estilos:** CSS Vanilla (App.css) implementando el sistema de diseño Liquid Glass.
*   **Comunicaciones:** `axios` para peticiones RESTful, `socket.io-client` para conexiones persistentes bi-direccionales.
*   **Iconografía:** `lucide-react`.

### Backend (Servidor)
*   **Framework:** Python Flask.
*   **Base de Datos:** SQLite con ORM `Flask-SQLAlchemy`.
*   **Autenticación:** `Flask-JWT-Extended` (Tokens de acceso JSON Web Token).
*   **Tiempo Real:** `Flask-SocketIO` usando el driver asíncrono `Eventlet`.
*   **CORS:** Configurado para aceptar conexiones seguras desde el cliente React.

---

## 📁 Archivos y Rutas Más Importantes

Para navegar el proyecto, estos son los archivos clave y la justificación de su existencia:

### Backend
*   **`backend/app.py`:** Punto de entrada del servidor. Configura la base de datos, los controladores, el CORS y los eventos de WebSockets (Socket.IO).
*   **`backend/models.py`:** Define el esquema de la base de datos. Usamos una arquitectura de 4 tablas (`User`, `Conversation`, `Message`, `ConversationParticipant`) para soportar tanto chats 1 a 1 como grupos grandes.
*   **`backend/routes/chat.py`:** Define la API RESTful de la mensajería. Incluye lógica crítica para obtener mensajes y gestionar a los usuarios dentro de los grupos (añadir y expulsar).

### Frontend
*   **`frontend/src/contexts/SocketContext.jsx`:** (Patrón Context) Mantiene una única conexión de Socket persistente para todo el sistema. Evita reconexiones innecesarias.
*   **`frontend/src/components/ChatWindow.jsx`:** El corazón de la comunicación. Escucha los eventos de red para recibir mensajes en tiempo real y mostrar el estado de "escribiendo".
*   **`frontend/src/components/ChatDetails.jsx`:** Gestiona las opciones laterales de un chat o grupo (ver quiénes están, invitar nuevos usuarios, y salir del grupo).
*   **`frontend/src/App.css`:** Contiene todas las variables CSS y el diseño "Glassmorfismo" global.

---

## 💻 Instalación y Ejecución

### Requisitos
*   Node.js (v16+)
*   Python (3.8+)

### 1. Iniciar el Backend (Servidor)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
*(El backend correrá en `http://localhost:5000`)*

### 2. Iniciar el Frontend (Cliente)
```bash
cd frontend
npm install
npm run dev
```
*(El frontend correrá típicamente en `http://localhost:5173`)*

---

## 🔑 Usuarios de Prueba

Para probar rápidamente la aplicación sin tener que registrarte (aunque puedes hacerlo), la base de datos ya cuenta con usuarios pre-creados con los que puedes interactuar. 

Puedes abrir dos pestañas de incógnito y probar la mensajería en tiempo real usando estos correos (la contraseña para todos es **`password123`**):

1. **Usuario Bob:** `bob@example.com`
2. **Usuario Alice:** `alice@example.com`
4. **Usuario Charlie:** `charlie@example.com`

*Cualquier usuario nuevo que se registre será añadido automáticamente al Grupo General para comenzar a chatear al instante.*

---
*Desarrollado con ❤️ para la clase de Aplicaciones Distribuidas.*
