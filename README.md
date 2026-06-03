# NexusBoard 💻

Sistema de gestión integrado que unifica el control de inventario y la contabilidad en un solo dashboard interactivo.

## Inicio rápido

### Requisitos previos
* Node.js (versión 18 o superior)
* Instalar dependencias:
  ```bash
  npm install
  ```

### Ejecución en desarrollo
```bash
npm run dev
```
Abrir: [http://localhost:3000](http://localhost:3000)

---

## Credenciales Demo


| Usuario | Contraseña |
| :--- | :--- |
| `admin` | `admin123` |

---

## Stack Tecnológico


| Tecnología | Versión / Tipo |
| :--- | :--- |
| **Node.js** | v20.19.0 (LTS) |
| **Next.js** | 15 (App Router) |
| **React** | 19 |
| **TypeScript** | Integrado |
| **Tailwind CSS** | Estilos |
| **Vercel** | Deployment |

---

## Estructura del Proyecto

```text
src/
├── app/           # Páginas, rutas y layouts del sistema
├── components/    # Componentes UI de la interfaz (Dashboard, Secciones)
├── lib/           # Clientes API y lógica de peticiones (`api.ts`)
└── types/         # Definiciones y tipos de TypeScript (`index.ts`)
```

---

## Conectividad de APIs (Ecosistema)

El dashboard consume e integra datos en tiempo real de los siguientes servicios externos:

### 📦 Inventory API
API REST para control de inventario con validación de stock en tiempo real.

* **Endpoints consumidos:**
  * `GET /api/products` (Listar todos)
  * `GET /api/products/{id}` (Buscar por ID)
  * `POST /api/products` (Crear producto)
  * `POST /api/movements` (Registrar movimiento)
  * `GET /api/movements/product/{id}` (Historial por producto)
* 🔗 **Swagger UI:** [https://inventory-api-znoz.onrender.com/swagger-ui/index.html](https://inventory-api-znoz.onrender.com/swagger-ui/index.html)

### 💼 Sistema Contable API
API REST para gestión contable con regla de partida doble automatizada.

* **Endpoints consumidos:**
  * `GET /api/cuentas` (Listar cuentas y saldos)
  * `GET /api/asientos` (Historial de asientos contables)
  * `POST /api/asientos` (Registrar asiento con validación de partida doble)
* 🔗 **Swagger UI:** [https://contabilidad-api-5hi2.onrender.com/swagger-ui/index.html](https://contabilidad-api-5hi2.onrender.com/swagger-ui/index.html)

> 💡 *Nota sobre el despliegue: Las APIs están alojadas en Render (free tier). El primer request puede tardar aproximadamente 50 segundos en responder debido al encendido del servidor.*

---

## Autor

[asaldanadev](https://github.com/asaldanadev)
 