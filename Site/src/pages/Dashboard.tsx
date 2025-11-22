import { useEffect, useState } from "react";
import { useArduino } from "@/hooks/use-arduino";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import SensorCard from "@/components/SensorCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface SensorData {
  id: number;
  name: string;
  humidity: number;
  status: "normal" | "warning" | "critical";
}

const Dashboard = () => {
  const [sensors, setSensors] = useState<SensorData[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const { data: arduinoData, connected: arduinoConnected, sendCommand } = useArduino();

  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [realtimeData, setRealtimeData] = useState<{ time: string; value: number }[]>([]);
  const [ledOn, setLedOn] = useState(false);

  // Generate initial sensor data
  useEffect(() => {
    const initialSensors: SensorData[] = Array.from({ length: 10 }, (_, i) => {
      const humidity = Math.floor(Math.random() * 100);
      return {
        id: i + 1,
        name: `Arduino ${i + 1}`,
        humidity,
        status: humidity < 30 ? "critical" : humidity < 60 ? "warning" : "normal",
      };
    });
    setSensors(initialSensors);

    // Generate initial chart data
    const times = Array.from({ length: 20 }, (_, i) => {
      const date = new Date();
      date.setMinutes(date.getMinutes() - (20 - i) * 5);
      return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    });

    const initialChartData = times.map((time) => ({ time, value: Math.floor(Math.random() * 40) + 50 }));
    setChartData(initialChartData);
    setRealtimeData(initialChartData);
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors((prev) =>
        prev.map((sensor) => {
          const humidity = Math.max(0, Math.min(100, sensor.humidity + (Math.random() - 0.5) * 10));
          return {
            ...sensor,
            humidity: Math.floor(humidity),
            status: humidity < 30 ? "critical" : humidity < 60 ? "warning" : "normal",
          };
        })
      );

      // fallback chart update
      setChartData((prev) => {
        const newData = [...prev.slice(1)];
        const time = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        newData.push({ time, value: Math.floor(Math.random() * 40) + 50 });
        return newData;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Atualizar gráfico em tempo real quando dados do Arduino chegarem
  useEffect(() => {
    if (!arduinoData) return;
    try {
      const payload: any = arduinoData;
      const device = (payload.id_dispositivo || payload.device || payload.deviceId || '').toString();
      // Determinar valor em porcentagem
      let value = 0;
      if (payload.porcentagem_umidade !== undefined) value = Number(payload.porcentagem_umidade);
      else if (payload.valor_umidade !== undefined) value = Math.max(0, Math.min(100, 100 - (payload.valor_umidade / 4095) * 100));
      else if (payload.value !== undefined) value = Number(payload.value);
      else if (payload.temp !== undefined) value = Number(payload.temp);

      const time = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

      setRealtimeData((prev) => {
        const next = [...prev];
        next.push({ time, value: Number(value) });
        if (next.length > 20) next.shift();
        return next;
      });

      // se selectedDeviceId vazio, preencha com o primeiro device que chegar
      if (!selectedDeviceId && device) setSelectedDeviceId(device);
    } catch (err) {
      console.warn('Erro processando arduinoData no Dashboard', err);
    }
  }, [arduinoData]);

  const criticalCount = sensors.filter((s) => s.status === "critical").length;
  const warningCount = sensors.filter((s) => s.status === "warning").length;
  const normalCount = sensors.filter((s) => s.status === "normal").length;

  return (
    <div className="flex min-h-screen w-full bg-background particle-bg relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float opacity-50" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float opacity-50" style={{ animationDelay: '1s' }} />
      
      <Sidebar />
      <div className="flex-1 lg:ml-64 relative z-10">
        <Topbar />
        <main className="p-6 space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-in">
            <Card className="border-status-normal/40 bg-card/40 backdrop-blur-xl hover:glow-md transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-status-normal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Normal</p>
                    <p className="text-5xl font-black text-status-normal drop-shadow-[0_0_15px_rgba(0,255,127,0.5)]">{normalCount}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-status-normal/20 flex items-center justify-center border border-status-normal/30 group-hover:scale-110 transition-transform duration-500">
                    <div className="w-4 h-4 rounded-full bg-status-normal animate-pulse-glow shadow-[0_0_20px_rgba(0,255,127,0.8)]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-status-warning/40 bg-card/40 backdrop-blur-xl hover:glow-md transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-status-warning/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Aviso</p>
                    <p className="text-5xl font-black text-status-warning drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">{warningCount}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-status-warning/20 flex items-center justify-center border border-status-warning/30 group-hover:scale-110 transition-transform duration-500">
                    <div className="w-4 h-4 rounded-full bg-status-warning animate-pulse-glow shadow-[0_0_20px_rgba(255,215,0,0.8)]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-status-critical/40 bg-card/40 backdrop-blur-xl hover:glow-md transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-status-critical/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Crítico</p>
                    <p className="text-5xl font-black text-status-critical drop-shadow-[0_0_15px_rgba(255,50,50,0.5)]">{criticalCount}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-status-critical/20 flex items-center justify-center border border-status-critical/30 group-hover:scale-110 transition-transform duration-500">
                    <div className="w-4 h-4 rounded-full bg-status-critical animate-pulse-glow shadow-[0_0_20px_rgba(255,50,50,0.8)]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="border-border/40 bg-card/40 backdrop-blur-xl glow-sm overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-50" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary animate-shimmer" />
            <CardHeader className="relative z-10">
              <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-primary to-accent rounded-full glow-sm" />
                Histórico de Umidade
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              {/* Control panel: connection status and basic command */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${arduinoConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                  <div className="text-sm text-muted-foreground">Gateway: {arduinoConnected ? 'Conectado' : 'Desconectado'}</div>
                </div>
                <div className="flex items-center gap-2">
                  <input value={selectedDeviceId} onChange={(e) => setSelectedDeviceId(e.target.value)} placeholder="device id (ex: arduino-1)" className="px-3 py-1 rounded border" />
                  <button onClick={async () => {
                    if (!selectedDeviceId) return;
                    const cmd = { cmd: 'led', value: ledOn ? 0 : 1, device: selectedDeviceId };
                    const res = await sendCommand(cmd);
                    if (res && res.ok) setLedOn(!ledOn);
                  }} className="px-3 py-1 rounded bg-blue-600 text-white">
                    Toggle LED
                  </button>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={realtimeData.length ? realtimeData : chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px', fontWeight: '500' }} />
                  <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px', fontWeight: '500' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} fillOpacity={0.2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sensor Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black text-foreground flex items-center gap-3">
                <div className="w-2 h-10 bg-gradient-to-b from-primary to-accent rounded-full glow-sm" />
                Sensores Conectados
              </h2>
              <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary font-semibold text-sm glow-sm">
                {sensors.length} Ativos
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sensors.map((sensor, index) => (
                <div key={sensor.id} className="animate-slide-in" style={{ animationDelay: `${index * 50}ms` }}>
                  <SensorCard {...sensor} />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
