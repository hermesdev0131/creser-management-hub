# 🚀 Guía de Instalación Rápida - CRECER

## Paso 1: Configurar Supabase

### 1.1 Crear Proyecto
1. Ir a [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. Guardar la URL y las claves

### 1.2 Ejecutar Schema SQL
1. En Supabase, ir a SQL Editor
2. Abrir el archivo `/supabase/schema.sql`
3. Copiar todo el contenido
4. Pegar en el SQL Editor de Supabase
5. Ejecutar (Run)
6. Esperar confirmación de éxito

Esto creará:
- ✅ Todas las tablas
- ✅ Índices optimizados  
- ✅ Políticas RLS (seguridad)
- ✅ Funciones RPC (cálculos)
- ✅ Triggers automáticos
- ✅ Configuración de intereses inicial

## Paso 2: Crear Usuario Administrador

### 2.1 Crear Usuario en Supabase Auth
1. En Supabase, ir a Authentication → Users
2. Click "Add user" → "Create new user"
3. Email: `admin@crecer.com` (o el que prefieras)
4. Password: crear una contraseña segura
5. Click "Create user"
6. **Copiar el UUID del usuario creado**

### 2.2 Crear Perfil de Administrador
En SQL Editor de Supabase, ejecutar:

```sql
-- Reemplazar 'UUID-AQUI' con el UUID del paso anterior
INSERT INTO profiles (id, full_name, role, active)
VALUES ('UUID-AQUI', 'Administrador Principal', 'admin', true);
```

## Paso 3: Configurar el Proyecto Local

### 3.1 Instalar Dependencias
```bash
cd CreserCenter
npm install
```

### 3.2 Configurar Variables de Entorno
1. Copiar `.env.example` a `.env.local`:
```bash
cp .env.example .env.local
```

2. Editar `.env.local`:
```env
# Obtener de: Supabase → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon-aqui
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3.3 Iniciar Servidor
```bash
npm run dev
```

Abrir: [http://localhost:3000](http://localhost:3000)

## Paso 4: Primer Login

1. Ir a `http://localhost:3000/login`
2. Ingresar credenciales del administrador creado
3. Serás redirigido al Dashboard de Admin

## Paso 5: Configuración Inicial del Sistema

### 5.1 Crear Terapias
1. Ir a **Admin → Terapias**
2. Crear terapias, por ejemplo:
   - **Psicología** (mode: percentage, 25%)
   - **Fonoaudiología** (mode: percentage, 25%)
   - **DAI** (mode: fixed, $50000/mes)

### 5.2 Crear Valores de Sesión
Para cada terapia:
1. Click en la terapia
2. Agregar valor de sesión:
   - Valor: precio por sesión (ej: $10000)
   - Válido desde: fecha de inicio (ej: 2025-01-01)

### 5.3 Configurar Intereses
1. Ir a **Admin → Configuración → Intereses**
2. Ajustar:
   - Porcentaje de interés (default: 3%)
   - Días de plazo (default: 60 días)

### 5.4 Crear Pacientes
1. Ir a **Admin → Pacientes** (o como asistente)
2. Agregar pacientes:
   - Nombre completo
   - Tipo: CUD o Particular

### 5.5 Crear Profesionales
1. **Primero**: Crear usuario en Supabase Auth (igual que con admin)
2. **Segundo**: Crear perfil con role='professional'
3. **Tercero**: En Admin UI, crear registro de profesional
4. **Cuarto**: Asignar terapias al profesional

SQL para crear profesional:
```sql
-- 1. Crear usuario en Supabase Auth (UI)
-- 2. Crear perfil
INSERT INTO profiles (id, full_name, role, active)
VALUES ('UUID-DEL-USUARIO', 'Nombre del Profesional', 'professional', true);

-- 3. Crear registro de profesional
INSERT INTO professionals (user_id)
VALUES ('UUID-DEL-USUARIO');

-- 4. Asignar terapia (hacer esto desde Admin UI o SQL)
INSERT INTO professional_therapies (professional_id, therapy_id)
VALUES (
  (SELECT id FROM professionals WHERE user_id = 'UUID-DEL-USUARIO'),
  (SELECT id FROM therapies WHERE name = 'Psicología')
);
```

## Paso 6: Probar el Sistema

### Como Admin:
- ✅ Ver dashboard con estadísticas
- ✅ Crear/editar terapias
- ✅ Asignar terapias a profesionales
- ✅ Ver reportes

### Como Profesional:
- ✅ Agregar sesiones (mes actual/futuro)
- ✅ Registrar pagos
- ✅ Ver deuda propia

### Como Asistente:
- ✅ Crear pacientes
- ✅ Cargar datos históricos
- ✅ Corregir registros

## 🔧 Troubleshooting

### Error: "No autenticado"
- Verificar que las variables de entorno estén correctas
- Verificar que el usuario existe en Supabase Auth
- Verificar que existe el perfil en la tabla `profiles`

### Error: "Permisos insuficientes"
- Verificar el role del perfil
- Verificar que `active = true` en el perfil

### Error: "Professional does not practice this therapy"
- Verificar que existe el registro en `professional_therapies`
- Usar Admin UI para asignar la terapia

### Error al crear sesión: "No pricing configured"
- Crear al menos un `session_value` para la terapia
- Verificar que `valid_from` sea anterior a la fecha de la sesión

## 📱 Instalar como PWA (Móvil)

### Android (Chrome):
1. Abrir la app en Chrome
2. Menú → "Agregar a pantalla de inicio"
3. Confirmar

### iOS (Safari):
1. Abrir la app en Safari
2. Botón "Compartir"
3. "Agregar a pantalla de inicio"
4. Confirmar

## 🚀 Desplegar a Producción

### Opción 1: Vercel (Más fácil)
1. Push del código a GitHub
2. Importar en Vercel
3. Configurar variables de entorno
4. Deploy automático

### Opción 2: Otro hosting
Ver README.md para opciones alternativas

## 📊 Datos de Prueba

Para testing, puedes ejecutar este SQL para crear datos de ejemplo:

```sql
-- Crear paciente de prueba
INSERT INTO patients (full_name, type) 
VALUES ('Juan Pérez', 'cud');

-- Crear sesión de prueba (reemplazar IDs)
INSERT INTO sessions (professional_id, patient_id, therapy_id, session_date, month, year, created_by)
VALUES (
  'ID-PROFESIONAL',
  (SELECT id FROM patients WHERE full_name = 'Juan Pérez'),
  'ID-TERAPIA',
  CURRENT_DATE,
  EXTRACT(MONTH FROM CURRENT_DATE),
  EXTRACT(YEAR FROM CURRENT_DATE),
  'ID-USUARIO'
);
```

## ✅ Checklist de Implementación

- [ ] Supabase proyecto creado
- [ ] Schema SQL ejecutado
- [ ] Usuario admin creado
- [ ] Perfil admin creado  
- [ ] Variables de entorno configuradas
- [ ] Proyecto corriendo en localhost
- [ ] Login exitoso
- [ ] Terapias creadas
- [ ] Valores de sesión configurados
- [ ] Al menos 1 paciente creado
- [ ] Al menos 1 profesional creado
- [ ] Terapia asignada al profesional
- [ ] Sesión de prueba creada
- [ ] Pago de prueba registrado
- [ ] Dashboard mostrando datos

## 🆘 Soporte

Si encuentras problemas:
1. Revisar logs de la consola del navegador
2. Revisar logs de Supabase (Logs & Insights)
3. Verificar políticas RLS en Supabase
4. Contactar al administrador del sistema

---

**¡Sistema listo para usar! 🎉**

