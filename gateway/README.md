# IoTerra Gateway

Gateway que faz ponte entre porta serial (Arduino via USB) e WebSocket (Socket.IO). Também expõe um endpoint REST `/send` para enviar comandos ao dispositivo.

Instalação:

```powershell
Set-Location -Path 'E:\IOTERRA\IoTerra\gateway'
npm install

# Ajuste as variáveis de ambiente e execute
node index.js
```

API:
- Socket.IO: eventos `arduino:data` (JSON) e `arduino:raw` (linha bruta).
- Socket.IO: cliente pode emitir `command` com payload (object|string) que será enviado pela serial.
- REST: `POST /send` com corpo JSON para enviar comando ao Arduino.

Segurança:
- Não exponha este serviço diretamente à Internet sem TLS/autenticação.
