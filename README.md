# IoTerra - Projeto

Este repositório contém o frontend (Site), gateway (Node.js) e backend (PHP) para o projeto IoTerra.

Resumo rápido:
- `Site/` - frontend em Vite + React + TypeScript
- `gateway/` - Node.js que faz ponte entre Serial (Arduino) e Socket.IO + REST
- `Backend/` - API em PHP que persiste leituras em MySQL

Requisitos (local):
- Node.js (>=18)
- npm
- PHP (para o servidor backend, `php -S` ou Apache)
- MySQL
- ESP32/Arduino (para rodar o sketch em `Backend/arduino.cpp`)

Configuração rápida (PowerShell):

1) Importar o schema MySQL (ajuste usuário/senha):

```powershell
mysql -u root -p < "E:\IOTERRA\IoTerra\Backend\ioterra_arduino.sql"
```

2) Ajustar variáveis de ambiente (exemplo):

```powershell
$env:DB_HOST='localhost'
$env:DB_NAME='Ioterra'
$env:DB_USER='admin'
$env:DB_PASS='admin123'
$env:PHP_API_KEY='sua_php_api_key_opcional'
$env:GATEWAY_API_KEY='gateway_key_opcional'
$env:PHP_API_URL='http://localhost:8080/ioterra_api_arduino.php'
$env:SERIAL_PATH='COM3'
$env:SERIAL_BAUD='115200'
```

3) Instalar e iniciar gateway:

```powershell
Set-Location -Path 'E:\IOTERRA\IoTerra\gateway'
npm install
node index.js
```

4) Iniciar backend PHP (dev):

```powershell
Set-Location -Path 'E:\IOTERRA\IoTerra\Backend'
php -S localhost:8080
```

5) Iniciar frontend:

```powershell
Set-Location -Path 'E:\IOTERRA\IoTerra\Site'
npm install
npm run dev
```

Testes:
- Acesse `http://localhost:3001/health` para verificar gateway
- Abra a aplicação frontend em `http://localhost:5173` (ou porta mostrada pelo Vite)
- Conecte seu ESP32 e carregue `Backend/arduino.cpp` no dispositivo; monitore o serial para logs.

Observações:
- Algumas dependências (ex.: `ArduinoJson`) devem ser instaladas no IDE/PlatformIO para compilar o sketch.
- O ambiente de análise estático (VS Code) pode mostrar erros de include para arquivos do Arduino; isso não impede upload para placa quando o core ESP32 estiver instalado.

Problemas comuns e como reportar:
- Se `npm install` falhar, cole o log aqui e eu ajudarei.
- Se a serial não abrir, verifique `SERIAL_PATH` e permissões.
# ioterra-1.4
# ioterra-1.5
