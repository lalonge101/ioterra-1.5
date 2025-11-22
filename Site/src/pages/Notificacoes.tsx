import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, XCircle, Clock } from "lucide-react";

interface Notification {
  id: number;
  type: "critical" | "warning" | "info";
  title: string;
  message: string;
  time: string;
  sensor?: string;
}

const Notificacoes = () => {
  const notifications: Notification[] = [
    {
      id: 1,
      type: "critical",
      title: "Umidade Crítica",
      message: "Umidade abaixo de 20% detectada",
      time: "há 5 minutos",
      sensor: "Arduino 4",
    },
    {
      id: 2,
      type: "warning",
      title: "Sensor Desconectado",
      message: "Perda de conexão detectada",
      time: "há 15 minutos",
      sensor: "Arduino 3",
    },
    {
      id: 3,
      type: "warning",
      title: "Umidade Baixa",
      message: "Umidade entre 30-40%",
      time: "há 1 hora",
      sensor: "Arduino 7",
    },
    {
      id: 4,
      type: "info",
      title: "Sistema Atualizado",
      message: "Nova versão do firmware instalada",
      time: "há 2 horas",
    },
    {
      id: 5,
      type: "critical",
      title: "Falha de Comunicação",
      message: "Não foi possível conectar ao servidor",
      time: "há 3 horas",
    },
    {
      id: 6,
      type: "info",
      title: "Manutenção Agendada",
      message: "Sistema será atualizado às 02:00",
      time: "há 4 horas",
    },
  ];

  const getNotificationConfig = (type: Notification["type"]) => {
    switch (type) {
      case "critical":
        return {
          icon: XCircle,
          color: "text-status-critical",
          bgColor: "bg-status-critical/10",
          borderColor: "border-status-critical/30",
          badgeVariant: "destructive" as const,
          label: "Crítico",
        };
      case "warning":
        return {
          icon: AlertTriangle,
          color: "text-status-warning",
          bgColor: "bg-status-warning/10",
          borderColor: "border-status-warning/30",
          badgeVariant: "default" as const,
          label: "Aviso",
        };
      default:
        return {
          icon: Info,
          color: "text-primary",
          bgColor: "bg-primary/10",
          borderColor: "border-primary/30",
          badgeVariant: "secondary" as const,
          label: "Info",
        };
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Topbar />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Notificações</h1>
            <p className="text-muted-foreground mt-1">Histórico de alertas e eventos do sistema</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-status-critical/30 bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Críticos</p>
                    <p className="text-2xl font-bold text-status-critical">
                      {notifications.filter((n) => n.type === "critical").length}
                    </p>
                  </div>
                  <XCircle className="w-8 h-8 text-status-critical" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-status-warning/30 bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avisos</p>
                    <p className="text-2xl font-bold text-status-warning">
                      {notifications.filter((n) => n.type === "warning").length}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-status-warning" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/30 bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Informações</p>
                    <p className="text-2xl font-bold text-primary">
                      {notifications.filter((n) => n.type === "info").length}
                    </p>
                  </div>
                  <Info className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications List */}
          <div className="space-y-3">
            {notifications.map((notification) => {
              const config = getNotificationConfig(notification.type);
              const Icon = config.icon;

              return (
                <Card
                  key={notification.id}
                  className={`border ${config.borderColor} bg-card hover:bg-card-hover transition-all hover:glow-sm cursor-pointer`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-4">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <Icon className={`w-5 h-5 ${config.color}`} />
                      </div>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-foreground">{notification.title}</h3>
                            <p className="text-sm text-muted-foreground">{notification.message}</p>
                          </div>
                          <Badge
                            variant={config.badgeVariant}
                            className={`${config.bgColor} ${config.color} border ${config.borderColor}`}
                          >
                            {config.label}
                          </Badge>
                        </div>

                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          {notification.sensor && (
                            <span className="flex items-center">
                              📡 {notification.sensor}
                            </span>
                          )}
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {notification.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Notificacoes;
