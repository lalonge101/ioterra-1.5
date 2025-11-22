import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Shield, Calendar } from "lucide-react";

const Perfil = () => {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Topbar />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Perfil</h1>
            <p className="text-muted-foreground mt-1">Gerencie suas informações pessoais</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <Card className="lg:col-span-1 border-border bg-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center space-y-4">
                  <Avatar className="w-32 h-32 border-4 border-primary/30">
                    <AvatarFallback className="bg-primary/10 text-primary text-3xl">
                      <User className="w-16 h-16" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-foreground">Administrador</h2>
                    <p className="text-muted-foreground">admin@ioterra.com</p>
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 hover:glow-md transition-all">
                    Editar Perfil
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-border bg-card hover:border-primary/50 transition-all">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center">
                    <User className="w-5 h-5 mr-2 text-primary" />
                    Informações Pessoais
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Nome Completo</p>
                      <p className="font-medium text-foreground">Administrador IoTerra</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Cargo</p>
                      <p className="font-medium text-foreground">Administrador do Sistema</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card hover:border-primary/50 transition-all">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center">
                    <Mail className="w-5 h-5 mr-2 text-primary" />
                    Contato
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium text-foreground">admin@ioterra.com</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Telefone</p>
                      <p className="font-medium text-foreground">+55 (11) 99999-9999</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card hover:border-primary/50 transition-all">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-primary" />
                    Conta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">ID da Conta</p>
                      <p className="font-medium text-foreground">#IOT-2024-001</p>
                    </div>
                    <div className="space-y-1 flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Membro desde</p>
                        <p className="font-medium text-foreground">Janeiro 2024</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Perfil;
