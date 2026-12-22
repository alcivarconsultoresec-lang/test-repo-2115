# THE CIRCLE Santiago

Aplicación de admisión separada del resto de proyectos del repositorio.

## Estructura
- `index.html`: landing y formulario público de nueve pasos.
- `admin.html`: panel privado.
- `schema.sql`: tablas y políticas RLS de Supabase.
- `supabase-config.js`: URL y clave pública (anon) del proyecto Supabase.

## Conexión de base de datos
1. Crear un proyecto Supabase y ejecutar `schema.sql` en SQL Editor.
2. Copiar Project URL y anon/public key en `supabase-config.js`.
3. En Supabase Auth, crear la cuenta del administrador.
4. Copiar el UUID de esa cuenta y ejecutar el INSERT comentado al final de `schema.sql`.
5. Confirmar que el usuario administrador tenga acceso al panel `/admin.html`.

La clave service_role nunca se coloca en el navegador ni en GitHub. Las políticas RLS permiten insertar solicitudes sin exponer la lectura pública. Solo los usuarios añadidos a `circle_admins` pueden consultar y actualizar admisiones.

## Pendiente antes de publicar
- Configurar URL y anon key de Supabase.
- Incorporar los textos originales aprobados de los cuatro consentimientos.
- Verificar que el rango de edad y las opciones del formulario coincidan con la versión original acordada.
- Configurar el proyecto de despliegue Vercel con raíz `the-circle` y dominio público único.
