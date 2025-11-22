<#
Start-All.ps1

Abre 3 janelas PowerShell separadas e inicia: backend PHP dev server, gateway Node.js e frontend Vite.
Edite as variáveis abaixo conforme seu ambiente antes de executar.

Uso: execute este script no PowerShell (sem elevação):
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
    .\start-all.ps1

Nota: este script foi pensado para desenvolvimento local. Em produção use serviços gerenciados (systemd, PM2, Docker, etc.).
#>

## --- Configurações (edite conforme necessário) ---
$backendPath = "E:\IOTERRA\IoTerra\Backend"
$gatewayPath = "E:\IOTERRA\IoTerra\gateway"
$sitePath = "E:\IOTERRA\IoTerra\Site"

# Ajuste portas/hosts
$phpHost = "localhost"
$phpPort = 8080

# Gateway env
$serialPath = "COM3"    # ajustar
$serialBaud = "115200"
$phpApiUrl = "http://localhost:8080/ioterra_api_arduino.php"
$phpApiKey = ""          # opcional
$gatewayApiKey = ""      # opcional
$allowedOrigins = "http://localhost:5173"

function Start-Window([string]$title, [string]$command) {
    Start-Process -FilePath pwsh -ArgumentList "-NoExit","-Command","Write-Host 'Starting: $title'; $command" -WindowStyle Normal
}

Write-Host "Starting backend, gateway and frontend in separate PowerShell windows..."

# Backend (PHP built-in server for dev)
$phpCommand = "Set-Location -Path '$backendPath'; php -S $phpHost`:$phpPort"
Start-Window -title 'PHP Backend' -command $phpCommand

# Gateway
$gatewayCommand = "Set-Location -Path '$gatewayPath'; `$env:SERIAL_PATH='$serialPath'; `$env:SERIAL_BAUD='$serialBaud'; `$env:PHP_API_URL='$phpApiUrl'; `$env:PHP_API_KEY='$phpApiKey'; `$env:GATEWAY_API_KEY='$gatewayApiKey'; `$env:ALLOWED_ORIGINS='$allowedOrigins'; npm start"
Start-Window -title 'Gateway' -command $gatewayCommand

# Frontend (Vite)
$siteCommand = "Set-Location -Path '$sitePath'; npm run dev"
Start-Window -title 'Frontend' -command $siteCommand

Write-Host "All windows launched. Check each window for logs/errors."
