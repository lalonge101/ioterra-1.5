import { NavLink } from "@/components/NavLink";
import { 
  LayoutDashboard, 
  Radio, 
  User, 
  Settings, 
  Bell, 
  LogOut,
  Leaf,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Radio, label: "Sensores", path: "/sensores" },
    { icon: User, label: "Perfil", path: "/perfil" },
    { icon: Settings, label: "Configurações", path: "/configuracoes" },
    { icon: Bell, label: "Notificações", path: "/notificacoes" },
  ];

  const handleLogout = () => {
    // No logout functionality needed since we removed login
  };

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden bg-card border border-border text-primary hover:bg-card-hover hover:text-primary"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border/50 z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          shadow-[0_0_50px_rgba(0,255,127,0.1)]
        `}
      >
        <div className="flex flex-col h-full relative">
          {/* Glow effect */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
          
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border/50 relative z-10">
            <div className="flex items-center space-x-3 group cursor-pointer">
              <div className="relative">
                <Leaf className="w-10 h-10 text-primary animate-pulse-glow drop-shadow-[0_0_20px_rgba(0,255,127,0.8)]" />
                <div className="absolute inset-0 animate-rotate-glow">
                  <Leaf className="w-10 h-10 text-primary opacity-30" />
                </div>
              </div>
              <span className="text-3xl font-black bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(0,255,127,0.5)]">
                IoTerra
              </span>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 p-4 space-y-2 relative z-10">
            {menuItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex items-center space-x-4 px-4 py-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-primary transition-all group relative overflow-hidden backdrop-blur-sm"
                activeClassName="bg-gradient-to-r from-primary/20 to-accent/10 text-primary border-l-4 border-primary shadow-[0_0_20px_rgba(0,255,127,0.3)]"
                onClick={() => setIsOpen(false)}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <item.icon className="w-6 h-6 group-hover:text-primary group-hover:drop-shadow-[0_0_8px_currentColor] transition-all relative z-10" />
                <span className="font-semibold text-base relative z-10">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border/50 relative z-10">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-4 w-full px-4 py-4 rounded-xl text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-all group relative overflow-hidden backdrop-blur-sm"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-destructive/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <LogOut className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_currentColor] transition-all relative z-10" />
              <span className="font-semibold text-base relative z-10">Sair</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
