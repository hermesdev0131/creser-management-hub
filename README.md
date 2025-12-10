# CRECER - Sistema de Gestión de Centro Terapéutico

Sistema administrativo completo para la gestión de profesionales, pacientes, sesiones, pagos y comisiones en un centro terapéutico.

## 🚀 Características Principales

- **Gestión Mult-terapia**: Los profesionales pueden trabajar con múltiples tipos de terapias
- **Cálculo Automático de Comisiones**: Tres modos (porcentaje, fijo, ninguno)
- **Precios Temporales**: Valores de sesión que cambian a lo largo del tiempo
- **Cálculo de Intereses**: Mora automática para pagos vencidos
- **Control de Acceso por Roles**: Admin, Asistente, Profesional
- **PWA**: Funciona como aplicación móvil
- **Datos Históricos**: Soporte completo para importación de datos históricos

## 🛠️ Tecnologías

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS, RPC Functions)
- **Validación**: Zod
- **Despliegue**: Vercel (recomendado)

## 📦 Instalación

### Prerequisitos

- Node.js 18.17.0 o superior
- Una cuenta de Supabase
- npm o yarn

### Pasos

1. **Clonar el repositorio**

```bash
cd CreserCenter
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar Supabase**

- Crear un nuevo proyecto en [Supabase](https://supabase.com)
- Ejecutar el script SQL de `/supabase/schema.sql` en el SQL Editor de Supabase
- Este script creará:
  - Todas las tablas
  - Índices optimizados
  - Políticas RLS (Row Level Security)
  - Funciones RPC para cálculos
  - Triggers automáticos

4. **Configurar variables de entorno**

Copiar `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. **Iniciar el servidor de desarrollo**

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🗄️ Estructura del Proyecto

```
CreserCenter/
├── app/                          # App Router de Next.js
│   ├── actions/                  # Server Actions
│   │   ├── admin/                # Acciones de administrador
│   │   ├── assistant/            # Acciones de asistente
│   │   └── professional/         # Acciones de profesional
│   ├── admin/                    # Rutas de administrador
│   ├── assistant/                # Rutas de asistente
│   ├── professional/             # Rutas de profesional
│   └── login/                    # Página de login
├── components/                   # Componentes React
│   ├── ui/                       # Componentes UI base
│   ├── forms/                    # Formularios
│   └── layout/                   # Layouts y navegación
├── lib/                          # Lógica de negocio
│   ├── data/                     # Capa de acceso a datos
│   │   ├── admin/
│   │   ├── assistant/
│   │   ├── professional/
│   │   └── common/
│   ├── supabase/                 # Clientes y utilidades de Supabase
│   ├── types/                    # Definiciones de tipos TypeScript
│   └── utils/                    # Funciones de utilidad
├── supabase/                     # Configuración de Supabase
│   └── schema.sql                # Schema completo de la base de datos
├── public/                       # Archivos estáticos
└── middleware.ts                 # Middleware de autenticación y roles
```

## 👥 Roles y Permisos

### Administrador
- Acceso completo al sistema
- Gestionar terapias y valores de sesión
- Asignar terapias a profesionales
- Activar/desactivar profesionales
- Ver reportes globales
- Configurar intereses y plazos

### Asistente
- Cargar datos históricos
- Corregir sesiones y pagos
- Gestionar pacientes
- **No puede** ver ingresos globales del centro

### Profesional
- Agregar sesiones (solo mes actual y futuros)
- Registrar pagos
- Ver su propia deuda
- **No puede** ver datos de otros profesionales
- **No puede** editar meses pasados

## 🔐 Seguridad

- **RLS (Row Level Security)**: Todas las tablas tienen políticas RLS habilitadas
- **Autenticación**: JWT basado en Supabase Auth
- **Roles**: Validación de roles en múltiples capas (middleware, server actions, RLS)
- **NUNCA** se expone la clave service_role
- **Activity Log**: Auditoría completa de todas las mutaciones

## 💰 Lógica de Comisiones

### Modo Porcentaje
```
Comisión = Suma(valor_sesión) × (porcentaje / 100)
Profesional debe pagar: Comisión
```

### Modo Fijo (DAI)
```
Profesional debe pagar: tarifa_fija_mensual
(Independiente del número de sesiones)
```

### Modo Ninguno
```
Profesional no debe nada
(Usado para voluntarios o empleados del centro)
```

## 📊 Cálculo de Intereses

```
Fecha de vencimiento = Último día del mes de servicio + días_plazo (default: 60)
Días vencidos = Fecha actual - Fecha de vencimiento

Si días_vencidos > 0:
  Interés = Saldo × (porcentaje_interés / 100) × (días_vencidos / 30)
```

## 🚀 Despliegue

### Vercel (Recomendado)

1. Crear cuenta en [Vercel](https://vercel.com)
2. Importar el proyecto desde GitHub
3. Configurar las variables de entorno
4. Desplegar

### Otras plataformas

El proyecto puede desplegarse en cualquier plataforma que soporte Next.js:
- Netlify
- Railway
- Render
- VPS (con PM2 o Docker)

## 🛠️ Scripts Disponibles

```bash
npm run dev          # Modo desarrollo
npm run build        # Compilar para producción
npm run start        # Iniciar servidor de producción
npm run lint         # Ejecutar linter
npm run type-check   # Verificar tipos TypeScript
```

## 📝 Datos Iniciales

Para comenzar a usar el sistema, necesitarás crear al menos:

1. **Usuario administrador** (crear directamente en Supabase Auth)
2. **Perfil de administrador** (insertar en tabla `profiles`)
3. **Terapias** (desde la interfaz de admin)
4. **Valores de sesión** (desde la interfaz de admin)
5. **Pacientes** (desde la interfaz de admin/asistente)
6. **Profesionales** (desde la interfaz de admin)
7. **Asignar terapias a profesionales** (desde la interfaz de admin)

### Script SQL para usuario inicial:

```sql
-- Después de crear usuario en Supabase Auth, insertar perfil
INSERT INTO profiles (id, full_name, role, active)
VALUES ('uuid-del-usuario-creado', 'Admin Principal', 'admin', true);
```

## 🤝 Contribuir

Este es un proyecto privado para CRECER. Contactar al administrador para contribuir.

## 📄 Licencia

Propietario: Centro Terapéutico CRECER  
Todos los derechos reservados.

## 💬 Soporte

Para soporte técnico, contactar al administrador del sistema.

---

**Desarrollado con ❤️ para CRECER**

