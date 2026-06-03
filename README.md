# Minipro - Node.js Automation & Monitoring CLI Tool

Este es un proyecto simple y autocontenido en Node.js que cubre 5 puntos de automatización, monitoreo e interacción con APIs.

## Puntos cubiertos

1. **Gestión de paquetes y dependencias**: Proyecto configurado con dependencias administradas en `package.json` utilizando módulos modernos ES (`type: "module"`).
2. **Herramientas de línea de comandos (CLI)**: Ejecutable CLI (`bin/cli.js`) con soporte interactivo (menú en consola) y soporte para comandos directos por argumentos.
3. **Automatización de tareas**: 
   - Creación de copias de seguridad (comprime la carpeta `src/` en archivos `.zip` dentro de `backups/`).
   - Simulación y limpieza de registros antiguos (elimina archivos de log temporales que superen el límite de tiempo establecido).
4. **Monitoreo y recopilación de datos**: Obtiene métricas de hardware del sistema (CPU, Memoria, Sistema Operativo, Uptime) y las registra en un historial rotativo dentro de `logs/system-metrics.json`.
5. **Interacción con APIs y servicios web**: Descarga alertas o tareas de una API pública (`jsonplaceholder`) y guarda los reportes en `reports/api-data.json`.

---

## Cómo Ejecutar el Proyecto

Dado que tu sistema utiliza la instalación de Node.js provista por Visual Studio 2022 (la cual no está en las variables de entorno globales), puedes ejecutar las tareas de las siguientes formas en PowerShell:

### Ejecutar todas las tareas en secuencia
```powershell
& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js all
```

### Iniciar el Menú Interactivo
```powershell
& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js
```

### Ejecutar un Comando Específico
Puedes pasar un argumento para ejecutar una tarea directa:
- **Copia de seguridad (Backup)**:
  ```powershell
  & "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js backup
  ```
- **Limpieza de registros**:
  ```powershell
  & "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js clean
  ```
- **Monitoreo de sistema**:
  ```powershell
  & "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js monitor
  ```
- **Descargar datos API**:
  ```powershell
  & "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" bin/cli.js fetch-api
  ```

---

## Estructura del Proyecto

- `package.json`: Configura las dependencias (`chalk`, `archiver`).
- `config.js`: Contiene todas las rutas de carpetas y el endpoint de la API.
- `bin/cli.js`: Punto de entrada CLI con el menú interactivo y parseador de argumentos.
- `src/automation.js`: Módulo con la lógica para compresión y depuración de logs.
- `src/monitoring.js`: Módulo con la recolección de estadísticas del sistema.
- `src/api.js`: Módulo con el consumo de la API REST externa.
