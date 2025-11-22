import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";('@serialport/parser-readline');
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { useEffect, useState } from "react";const app = express();
import { io, Socket } from "socket.io-client";
app.use(express.json());
const queryClient = new QueryClient();

let socket: Socket;(server, { cors: { origin: '*' } });

export function useArduino(serverUrl = "http://localhost:3001") {cess.env.PORT || 3001;
  const [data, setData] = useState<any>(null);rocess.env.SERIAL_PATH || 'COM3'; // ajustar COMx ou /dev/ttyUSB0
D = parseInt(process.env.SERIAL_BAUD || '115200', 10);
  useEffect(() => {
    socket = io(serverUrl, { transports: ["websocket"] });

    socket.on("connect", () => console.log("connected to gateway", socket.id));
    socket.on("arduino:data", (payload) => setData(payload));alPort({ path: SERIAL_PATH, baudRate: SERIAL_BAUD });
    socket.on("arduino:raw", (r) => console.log("arduino raw:", r));pipe(new ReadlineParser({ delimiter: '\n' }));

    return () => {e) => {
      socket.disconnect();  line = line.trim();
    };    try {
  }, [serverUrl]); = JSON.parse(line);
      io.emit('arduino:data', payload); // evento principal em tempo real


































export default App;);  </QueryClientProvider>    </TooltipProvider>      </BrowserRouter>        </Routes>          <Route path="*" element={<NotFound />} />          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}          <Route path="/dashboard" element={<Dashboard />} />          <Route path="/" element={<Login />} />        <Routes>      <BrowserRouter>      <Sonner />      <Toaster />    <TooltipProvider>  <QueryClientProvider client={queryClient}>const App = () => (}  return { data, sendCommand };  };    }      });        body: JSON.stringify(cmd),        headers: { "Content-Type": "application/json" },        method: "POST",      fetch(`${serverUrl}/send`, {      // fallback: call REST endpoint    else {    if (socket && socket.connected) socket.emit("command", cmd);  const sendCommand = (cmd: any) => {    } catch (err) {
      // se não for JSON, transmitir como raw
      io.emit('arduino:raw', line);
    }
  });

  port.on('error', (err) => {
    console.error('Serial error:', err.message);
  });

} catch (err) {
  console.error('Failed to open serial port:', err.message);
}

// Socket.IO: clients conectados
io.on('connection', (socket) => {
  console.log('client connected', socket.id);

  socket.on('command', (cmd) => {
    // cmd pode ser string ou objeto; escrever na serial
    if (port && port.writable) {
      const out = typeof cmd === 'string' ? cmd : JSON.stringify(cmd);
      port.write(out + '\n', (err) => {
        if (err) console.error('Write error:', err.message);
      });
    }
  });

  socket.on('disconnect', () => console.log('client disconnected', socket.id));
});

// REST: permitir que outros backends (ex: PHP) enviem comandos
app.post('/send', (req, res) => {
  const cmd = req.body;
  if (!port || !port.writable) return res.status(500).json({ ok: false, error: 'Serial port not open' });
  const out = JSON.stringify(cmd);
  port.write(out + '\n', (err) => {
    if (err) return res.status(500).json({ ok: false, error: err.message });
    res.json({ ok: true });
  });
});

server.listen(PORT, () => console.log(`Gateway running on :${PORT}, serial ${SERIAL_PATH}@${SERIAL_BAUD}`));