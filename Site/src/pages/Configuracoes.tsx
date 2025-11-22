import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Settings as SettingsIcon, Wifi, Bell, Palette, Clock } from "lucide-react";

const Configuracoes = () => {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Topbar />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
            <p className="text-muted-foreground mt-1">Personalize seu sistema IoTerra</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* IoT Settings */}
            <Card className="border-border bg-card hover:border-primary/50 transition-all">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center">
                  <Wifi className="w-5 h-5 mr-2 text-primary" />
                  Configurações de IoT
                </CardTitle>
                <CardDescription>
                  Gerencie conexões e dispositivos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Conexão Automática</Label>
                    <p className="text-sm text-muted-foreground">
                      Reconectar dispositivos automaticamente
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Modo Alta Performance</Label>
                    <p className="text-sm text-muted-foreground">
                      Atualização mais rápida dos dados
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-foreground">Intervalo de Atualização</Label>
                    <span className="text-sm font-medium text-primary">5s</span>
                  </div>
                  <Slider defaultValue={[5]} max={60} step={5} className="w-full" />
                  <p className="text-xs text-muted-foreground">
                    Frequência de atualização dos sensores
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="border-border bg-card hover:border-primary/50 transition-all">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-primary" />
                  Notificações
                </CardTitle>
                <CardDescription>
                  Configure alertas e avisos do sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Alertas Críticos</Label>
                    <p className="text-sm text-muted-foreground">
                      Notificar quando umidade crítica
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Avisos</Label>
                    <p className="text-sm text-muted-foreground">
                      Notificar quando umidade baixa
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Dispositivo Offline</Label>
                    <p className="text-sm text-muted-foreground">
                      Alertar quando sensor desconectar
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Display Settings */}
            <Card className="border-border bg-card hover:border-primary/50 transition-all">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center">
                  <Palette className="w-5 h-5 mr-2 text-primary" />
                  Aparência
                </CardTitle>
                <CardDescription>
                  Personalize a interface
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Tema Escuro</Label>
                    <p className="text-sm text-muted-foreground">
                      Interface em preto profundo
                    </p>
                  </div>
                  <Switch defaultChecked disabled />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Animações</Label>
                    <p className="text-sm text-muted-foreground">
                      Transições e efeitos visuais
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Efeito Glow</Label>
                    <p className="text-sm text-muted-foreground">
                      Brilho verde neon nos elementos
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* System Settings */}
            <Card className="border-border bg-card hover:border-primary/50 transition-all">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center">
                  <SettingsIcon className="w-5 h-5 mr-2 text-primary" />
                  Sistema
                </CardTitle>
                <CardDescription>
                  Configurações gerais do sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Backup Automático</Label>
                    <p className="text-sm text-muted-foreground">
                      Salvar dados periodicamente
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
                    <div>
                      <Label className="text-foreground">Fuso Horário</Label>
                      <p className="text-sm text-muted-foreground">
                        GMT-3 (Brasília)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-foreground">Retenção de Dados</Label>
                    <span className="text-sm font-medium text-primary">30 dias</span>
                  </div>
                  <Slider defaultValue={[30]} max={90} step={15} className="w-full" />
                  <p className="text-xs text-muted-foreground">
                    Tempo de armazenamento do histórico
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Configuracoes;
