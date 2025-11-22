import { Droplet, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface SensorCardProps {
  id: number;
  name: string;
  humidity: number;
  status: "normal" | "warning" | "critical";
}

const SensorCard = ({ id, name, humidity, status }: SensorCardProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case "critical":
        return {
          icon: XCircle,
          color: "text-status-critical",
          bgColor: "bg-status-critical/10",
          borderColor: "border-status-critical/30",
          label: "Crítico",
        };
      case "warning":
        return {
          icon: AlertTriangle,
          color: "text-status-warning",
          bgColor: "bg-status-warning/10",
          borderColor: "border-status-warning/30",
          label: "Aviso",
        };
      default:
        return {
          icon: CheckCircle,
          color: "text-status-normal",
          bgColor: "bg-status-normal/10",
          borderColor: "border-status-normal/30",
          label: "Normal",
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  return (
    <Card className="border-border/40 bg-card/30 backdrop-blur-xl hover:bg-card/50 hover:border-primary/60 transition-all duration-500 hover:glow-md cursor-pointer group relative overflow-hidden">
      {/* Animated background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${
        status === "critical" ? "from-status-critical/10" :
        status === "warning" ? "from-status-warning/10" :
        "from-status-normal/10"
      } to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      
      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-shimmer" />
      
      <CardContent className="p-6 space-y-5 relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-2xl ${config.bgColor} border ${config.borderColor} group-hover:scale-110 transition-transform duration-500 relative`}>
              <Droplet className={`w-6 h-6 ${config.color} drop-shadow-[0_0_8px_currentColor]`} />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{name}</h3>
              <p className="text-xs text-muted-foreground font-mono">ID: #{id.toString().padStart(2, '0')}</p>
            </div>
          </div>
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full ${config.bgColor} border ${config.borderColor} group-hover:scale-105 transition-transform duration-300`}>
            <StatusIcon className={`w-4 h-4 ${config.color} drop-shadow-[0_0_6px_currentColor]`} />
            <span className={`text-xs font-bold ${config.color} uppercase tracking-wide`}>
              {config.label}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span className={`text-5xl font-black ${
              status === "critical" ? "text-status-critical" :
              status === "warning" ? "text-status-warning" :
              "text-status-normal"
            } drop-shadow-[0_0_20px_currentColor] group-hover:scale-110 transition-transform duration-300 inline-block`}>
              {humidity}%
            </span>
            <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Umidade</span>
          </div>
          <div className="relative">
            <Progress 
              value={humidity} 
              className="h-3 bg-muted/50 backdrop-blur-sm border border-border/30 rounded-full overflow-hidden"
              indicatorClassName={`${
                status === "critical" 
                  ? "bg-gradient-to-r from-status-critical to-status-critical/60" 
                  : status === "warning" 
                  ? "bg-gradient-to-r from-status-warning to-status-warning/60" 
                  : "bg-gradient-to-r from-status-normal to-status-normal/60"
              } shadow-[0_0_15px_currentColor] transition-all duration-500`}
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          </div>
        </div>

        <div className="pt-3 border-t border-border/30 flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-medium">
            Atualizado há <span className="text-primary font-bold">{Math.floor(Math.random() * 5) + 1}m</span>
          </p>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${
              status === "critical" ? "bg-status-critical" :
              status === "warning" ? "bg-status-warning" :
              "bg-status-normal"
            } animate-pulse-glow`} />
            <span className="text-xs text-muted-foreground font-semibold">Online</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SensorCard;
