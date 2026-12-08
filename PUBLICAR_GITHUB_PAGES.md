# Cómo publicar la aplicación web en GitHub Pages (URL para el Aula Virtual)

El proyecto ya incluye el flujo automático de despliegue en `.github/workflows/deploy-pages.yml` y la aplicación compilable en `web/`.

## Pasos para obtener la URL pública gratuita

1. **Crea un repositorio nuevo en GitHub** (p. ej. `practica-8-dienes`, público para usar GitHub Pages gratuito) y sube esta carpeta del proyecto:
   > **Privacidad docente:** la carpeta `solucionario/` ya está incluida en `.gitignore`, así que al hacer `git add .` no subirás las soluciones al repositorio público del alumnado.

   ```powershell
   git init
   git add .
   git commit -m "Práctica 8 Bloques lógicos de Dienes"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/practica-8-dienes.git
   git push -u origin main
   ```

2. **Activa GitHub Pages con GitHub Actions**:
   - Entra en tu repositorio en GitHub → **Settings** → **Pages**.
   - En **Build and deployment → Source**, elige **GitHub Actions**.

3. **Obtén la URL para el Aula Virtual**:
   - En la pestaña **Actions** verás ejecutarse automáticamente *Desplegar Práctica 8 Dienes en GitHub Pages* (~1 minuto).
   - Al terminar en verde, GitHub Pages mostrará la URL pública definitiva, con formato:
     `https://TU_USUARIO.github.io/practica-8-dienes/`
   - Esa es la URL que puedes enlazar directamente en tu Aula Virtual.
