import { User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const Topbar = () => {
  return (
    <header className="h-20 border-b border-border/30 bg-card/20 backdrop-blur-xl sticky top-0 z-20 shadow-[0_0_30px_rgba(0,255,127,0.1)]">
      <div className="h-full px-8 flex items-center justify-between relative">
        {/* Top gradient line */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
        
        <div className="flex-1" />
        
        <div className="flex items-center space-x-6">
          <div className="text-right space-y-1">
            <p className="text-base font-bold text-foreground">Administrador</p>
            <p className="text-xs text-primary font-semibold tracking-wide">admin@ioterra.com</p>
          </div>
          <Avatar className="w-12 h-12 border-2 border-primary/40 hover:border-primary hover:glow-sm transition-all duration-300 cursor-pointer group relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/10 text-primary border border-primary/20">
              <User className="w-6 h-6 drop-shadow-[0_0_8px_currentColor]" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
