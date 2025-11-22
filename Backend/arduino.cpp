// Sketch consolidado e corrigido para ESP32
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <WebSocketsClient.h>

// ----- CONFIGURAÇÕES (ajuste conforme seu ambiente) -----
const char* ssid = "Galaxy S9e03a";
const char* password = "jujuamo21";

// Endpoint HTTP para salvar leituras no backend PHP
const char* serverURL = "http://seu-servidor.com/ioterra_api.php?acao=salvar_umidade";

// WebSocket servidor (opcional) para enviar leituras em tempo real
const char* WS_HOST = "seu-servidor.com"; // sem http
const uint16_t WS_PORT = 8080;
const char* WS_PATH = "/";

const char* idDispositivo = "ESP32_UMIDADE";

// Pinos
const int sensorPin = 34; // ADC1_CH6
const int ledPin = 2;     // LED embutido do ESP32

// Limites do sensor (Ajuste conforme calibracao)
const int VALOR_MUITO_UMIDO = 1650;
const int VALOR_UMIDO = 2000;
const int VALOR_RAZOAVEL = 2700;
const int VALOR_SECO = 3600;
const int VALOR_MAXIMO_SENSOR = 4095;

WebServer server(80);
WebSocketsClient webSocket;

// ----- Funções utilitárias -----
float calcularPorcentagemUmidade(int valor) {
  float porcentagem;
  if (valor <= VALOR_MUITO_UMIDO) {
    porcentagem = 100.0 - ((float)valor / VALOR_MUITO_UMIDO) * 20.0;
  } else if (valor <= VALOR_UMIDO) {
    porcentagem = 80.0 - ((float)(valor - VALOR_MUITO_UMIDO) / (VALOR_UMIDO - VALOR_MUITO_UMIDO)) * 20.0;
  } else if (valor <= VALOR_RAZOAVEL) {
    porcentagem = 60.0 - ((float)(valor - VALOR_UMIDO) / (VALOR_RAZOAVEL - VALOR_UMIDO)) * 20.0;
  } else if (valor <= VALOR_SECO) {
    porcentagem = 40.0 - ((float)(valor - VALOR_RAZOAVEL) / (VALOR_SECO - VALOR_RAZOAVEL)) * 20.0;
  } else {
    porcentagem = 20.0 - ((float)(valor - VALOR_SECO) / (VALOR_MAXIMO_SENSOR - VALOR_SECO)) * 20.0;
  }
  if (porcentagem < 0) porcentagem = 0;
  if (porcentagem > 100) porcentagem = 100;
  return porcentagem;
}

String classificarUmidade(float porcentagem) {
  if (porcentagem >= 80) return "Muito umido";
  if (porcentagem >= 60) return "Umido";
  if (porcentagem >= 40) return "Razoavel";
  if (porcentagem >= 20) return "Seco";
  return "Muito seco";
}

// ----- Envio de dados -----
void enviarParaBancoDados(int valor, float porcentagem, const String &categoria) {
  // Enviar via HTTP
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    DynamicJsonDocument doc(256);
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    String jsonString;
    serializeJson(doc, jsonString);

    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");
    int code = http.POST(jsonString);
    if (code > 0) {
      String resp = http.getString();
      Serial.printf("HTTP %d -> %s\n", code, resp.c_str());
    } else {
      Serial.printf("HTTP error: %d\n", code);
    }
    http.end();
  }

  // Enviar via WebSocket se conectado
  if (webSocket.connected()) {
    DynamicJsonDocument doc(256);
    doc["acao"] = "leitura_tempo_real";
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    String s;
    serializeJson(doc, s);
    webSocket.sendTXT(s);
  }
}

// ----- Web server handlers -----
void handleRoot() {
  String html = "<html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>IoTerra</title></head><body>";
  html += "<h1>IoTerra - Dispositivo: " + String(idDispositivo) + "</h1>";
  html += "<p>IP: " + WiFi.localIP().toString() + "</p>";
  html += "<p><a href='/umidade'>/umidade (JSON)</a></p>";
  html += "</body></html>";
  server.send(200, "text/html", html);
}

void handleUmidade() {
  int valor = analogRead(sensorPin);
  float porcentagem = calcularPorcentagemUmidade(valor);
  String categoria = classificarUmidade(porcentagem);
  enviarParaBancoDados(valor, porcentagem, categoria);

  DynamicJsonDocument doc(256);
  doc["valor"] = valor;
  doc["porcentagem"] = porcentagem;
  doc["categoria"] = categoria;
  String out;
  serializeJson(doc, out);
  server.send(200, "application/json", out);
}

// ----- WebSocket handlers -----
void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch (type) {
    case WStype_DISCONNECTED:
      Serial.println("WebSocket desconectado");
      break;
    case WStype_CONNECTED:
      Serial.println("WebSocket conectado");
      break;
    case WStype_TEXT:
      Serial.printf("WS mensagem: %s\n", payload);
      break;
    default:
      break;
  }
}

void setupWebSocket() {
  webSocket.begin(WS_HOST, WS_PORT, WS_PATH);
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
}

// ----- Setup e loop -----
String incoming = "";

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);

  Serial.println("Iniciando IoTerra...");
  WiFi.begin(ssid, password);
  Serial.print("Conectando WiFi");
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(500);
    Serial.print('.');
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi conectado");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nFalha ao conectar WiFi");
  }

  server.on("/", handleRoot);
  server.on("/umidade", handleUmidade);
  server.begin();

  setupWebSocket();

  Serial.println("Servidor HTTP iniciado");
}

unsigned long ultimoEnvio = 0;

void processSerialCommands() {
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (incoming.length() > 0) {
        // tenta interpretar JSON
        DynamicJsonDocument doc(256);
        DeserializationError err = deserializeJson(doc, incoming);
        if (!err) {
          const char* cmd = doc["cmd"];
          if (cmd && strcmp(cmd, "led") == 0) {
            int v = doc["value"] | 0;
            digitalWrite(ledPin, v ? HIGH : LOW);
            Serial.printf("LED set to %d\n", v);
          }
        } else {
          Serial.println("JSON inválido na serial: " + incoming);
        }
      }
      incoming = "";
    } else {
      incoming += c;
      if (incoming.length() > 512) incoming = ""; // proteção
    }
  }
}

void loop() {
  server.handleClient();
  webSocket.loop();
  processSerialCommands();

  if (millis() - ultimoEnvio >= 30000) {
    int valor = analogRead(sensorPin);
    float porcentagem = calcularPorcentagemUmidade(valor);
    String categoria = classificarUmidade(porcentagem);
    enviarParaBancoDados(valor, porcentagem, categoria);
    Serial.printf("Envio automático - valor: %d | pct: %.1f | %s\n", valor, porcentagem, categoria.c_str());
    ultimoEnvio = millis();
  }
}