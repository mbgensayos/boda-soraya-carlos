# Boda de Soraya y Carlos

Web de la boda (18 de septiembre de 2027, Burgos). Página estática: `index.html`, `img/` y `fuentes/`.

## Respuestas del cuestionario

Se guardan en una hoja de Google, que además avisa por correo:

1. Crea una hoja de cálculo en Google Drive.
2. **Extensiones → Apps Script**: borra lo que haya, pega `google/Code.gs` y guarda.
3. Ejecuta la función `probar` una vez y autoriza los permisos.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Acceso: **Cualquier usuario**.
5. Copia la URL que termina en `/exec` en `const ENVIO=''`, dentro de `index.html`.

Mientras `ENVIO` esté vacío, el cuestionario avisa de que no envía nada.

## Publicar

**Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
