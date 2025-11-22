/*
  Exemplo de sketch Arduino (envia JSON por Serial e recebe comandos JSON)
  Conectar via USB e usar o gateway para ler as linhas JSON
*/

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  while (!Serial) { ; }
}

String incoming = "";

void loop() {
  // Exemplo de leitura simulada
  int sensorVal = analogRead(A0); // ajustar se necessário
  float voltage = sensorVal * (5.0 / 1023.0);
  String payload = "{\"device\":\"arduino-1\",\"valor_umidade\":" + String(sensorVal) + ",\"voltage\":" + String(voltage, 2) + "}";
  Serial.println(payload);

  // Ler comandos da serial
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n') {
      // processa a linha completa
      if (incoming.length() > 0) {
        // Exemplo simples: procurar comando de led
        if (incoming.indexOf("\"cmd\":\"led\"") >= 0) {
          if (incoming.indexOf("\"value\":1") >= 0) {
            digitalWrite(13, HIGH);
          } else {
            digitalWrite(13, LOW);
          }
        }
      }
      incoming = "";
    } else {
      incoming += c;
    }
  }

  delay(1000);
}
