import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Radio } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Sensor {
  id: number;
  name: string;
  location: string;
  status: "online" | "offline";
}

const Sensores = () => {
  const [sensors, setSensors] = useState<Sensor[]>([
    { id: 1, name: "Arduino 1", location: "Setor A", status: "online" },
    { id: 2, name: "Arduino 2", location: "Setor B", status: "online" },
    { id: 3, name: "Arduino 3", location: "Setor C", status: "offline" },
    { id: 4, name: "Arduino 4", location: "Setor D", status: "online" },
    { id: 5, name: "Arduino 5", location: "Setor E", status: "online" },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSensorName, setNewSensorName] = useState("");
  const [newSensorLocation, setNewSensorLocation] = useState("");

  const handleAddSensor = () => {
    if (newSensorName && newSensorLocation) {
      const newSensor: Sensor = {
        id: sensors.length + 1,
        name: newSensorName,
        location: newSensorLocation,
        status: "online",
      };
      setSensors([...sensors, newSensor]);
      setNewSensorName("");
      setNewSensorLocation("");
      setIsDialogOpen(false);
    }
  };

  const handleDeleteSensor = (id: number) => {
    setSensors(sensors.filter((s) => s.id !== id));
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Topbar />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Sensores</h1>
              <p className="text-muted-foreground mt-1">Gerencie seus dispositivos conectados</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 hover:glow-md transition-all">
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Sensor
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Novo Sensor</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Adicione um novo Arduino ao sistema
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground">Nome do Sensor</Label>
                    <Input
                      id="name"
                      placeholder="Ex: Arduino 6"
                      value={newSensorName}
                      onChange={(e) => setNewSensorName(e.target.value)}
                      className="bg-input border-border/50 focus:border-primary focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-foreground">Localização</Label>
                    <Input
                      id="location"
                      placeholder="Ex: Setor F"
                      value={newSensorLocation}
                      onChange={(e) => setNewSensorLocation(e.target.value)}
                      className="bg-input border-border/50 focus:border-primary focus:ring-primary"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAddSensor}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Adicionar
                </Button>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sensors.map((sensor) => (
              <Card key={sensor.id} className="border-border bg-card hover:border-primary/50 transition-all hover:glow-sm">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Radio className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-foreground">{sensor.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{sensor.location}</p>
                      </div>
                    </div>
                    <div
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        sensor.status === "online"
                          ? "bg-status-normal/10 text-status-normal"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {sensor.status === "online" ? "Online" : "Offline"}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-border hover:border-primary hover:text-primary transition-all"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-border hover:border-destructive hover:text-destructive transition-all"
                      onClick={() => handleDeleteSensor(sensor.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remover
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Sensores;
