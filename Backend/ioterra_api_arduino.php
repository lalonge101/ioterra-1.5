<?php
// HEADERS PRIMEIRO - ANTES DE QUALQUER SAÍDA
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-API-KEY');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// CONFIGURAÇÕES DO BANCO - ajuste conforme seu ambiente
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'Ioterra');
define('DB_USER', getenv('DB_USER') ?: 'admin');
define('DB_PASS', getenv('DB_PASS') ?: 'admin123');
define('DB_CHARSET', getenv('DB_CHARSET') ?: 'utf8mb4');

// URL do gateway (para enviar comandos ao Arduino)
define('GATEWAY_URL', getenv('GATEWAY_URL') ? getenv('GATEWAY_URL') : 'http://localhost:3001/send');
// Chave esperada quando gateway postar leituras
define('PHP_API_KEY', getenv('PHP_API_KEY') ?: null);

// Chave para encaminhar ao gateway quando PHP faz POST para /send (opcional)
define('GATEWAY_API_KEY', getenv('GATEWAY_API_KEY') ?: null);

function getHeader($name) {
    $name = str_replace('-', '_', strtoupper($name));
    if (isset($_SERVER['HTTP_' . $name])) return $_SERVER['HTTP_' . $name];
    return null;
}

// Usar helper de conexão centralizado (db.php)
require_once __DIR__ . '/db.php';

// FUNÇÃO DE RESPOSTA
function enviarResposta($status, $message, $dados = null) {
    http_response_code($status === 'success' ? 200 : 400);
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'timestamp' => date('Y-m-d H:i:s'),
        'dados' => $dados
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function calcularPorcentagemUmidade($valor) {
    // Converte 0-4095 em porcentagem: 0 -> 100% (muito úmido), 4095 -> 0%
    $maxVal = 4095;
    $minVal = 0;
    $percentage = 100 - min(100, max(0, (($valor - $minVal) / ($maxVal - $minVal)) * 100));
    return round($percentage, 2);
}

try {
    $pdo = dbConnect();
    $acao = $_GET['acao'] ?? '';
    $metodo = $_SERVER['REQUEST_METHOD'];

    // REGISTRAR USUÁRIO (mantido)
    if ($acao === 'registrar' && $metodo === 'POST') {
        $json = file_get_contents('php://input');
        $dados = json_decode($json, true);
        if (!$dados) enviarResposta('error', 'JSON inválido');

        // validações simples
        $nome = trim($dados['nome'] ?? '');
        $email = trim($dados['email'] ?? '');
        $senha = $dados['senha'] ?? '';
        if (empty($nome) || empty($email) || empty($senha)) enviarResposta('error', 'Nome, email e senha são obrigatórios');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) enviarResposta('error', 'Email inválido');
        if (strlen($senha) < 6) enviarResposta('error', 'Senha deve ter pelo menos 6 caracteres');

        // verificar existente
        $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) enviarResposta('error', 'Email já cadastrado');

        $stmt = $pdo->prepare('INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, "usuario")');
        $stmt->execute([$nome, $email, password_hash($senha, PASSWORD_DEFAULT)]);
        $idUsuario = $pdo->lastInsertId();
        enviarResposta('success', 'Usuário registrado com sucesso', ['id' => $idUsuario, 'email' => $email]);
    }

    // LOGIN (mantido)
    if ($acao === 'login' && $metodo === 'POST') {
        $json = file_get_contents('php://input');
        $dados = json_decode($json, true);
        if (!$dados) enviarResposta('error', 'JSON inválido');
        $email = trim($dados['email'] ?? '');
        $senha = $dados['senha'] ?? '';
        $stmt = $pdo->prepare('SELECT id, nome, email, senha, perfil FROM usuarios WHERE email = ? AND ativo = TRUE');
        $stmt->execute([$email]);
        $usuario = $stmt->fetch();
        if ($usuario && password_verify($senha, $usuario['senha'])) {
            $pdo->prepare('UPDATE usuarios SET ultimo_login = NOW() WHERE id = ?')->execute([$usuario['id']]);
            unset($usuario['senha']);
            enviarResposta('success', 'Login realizado', $usuario);
        }
        enviarResposta('error', 'Email ou senha inválidos');
    }

    // SALVAR UMA LEITURA (recebe JSON POST)
    if ($acao === 'salvar_umidade' && $metodo === 'POST') {
        // Verificar API KEY se configurada
        if (PHP_API_KEY) {
            $incomingKey = getHeader('X-API-KEY');
            if (!$incomingKey || $incomingKey !== PHP_API_KEY) {
                enviarResposta('error', 'Unauthorized: missing or invalid API key');
            }
        }
        $json = file_get_contents('php://input');
        $dados = json_decode($json, true);
        if (!$dados) enviarResposta('error', 'JSON inválido');

        $id_dispositivo = trim($dados['id_dispositivo'] ?? ($dados['device'] ?? 'unknown'));
        $valor_umidade = isset($dados['valor_umidade']) ? intval($dados['valor_umidade']) : (isset($dados['valor']) ? intval($dados['valor']) : null);
        $categoria = trim($dados['categoria'] ?? ($dados['categoria'] ?? 'Razoável'));
        $data_leitura = $dados['data_leitura'] ?? date('Y-m-d H:i:s');
        $ip_origem = $_SERVER['REMOTE_ADDR'] ?? null;

        if ($valor_umidade === null) {
            enviarResposta('error', 'Campo valor_umidade obrigatório');
        }

        // Inserir leitura
        $stmt = $pdo->prepare('INSERT INTO leituras_umidade (id_dispositivo, valor_umidade, categoria, data_leitura, ip_origem) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$id_dispositivo, $valor_umidade, $categoria, $data_leitura, $ip_origem]);
        enviarResposta('success', 'Leitura salva', ['insertId' => $pdo->lastInsertId()]);
    }

    // ENVIAR COMANDO AO ARDUINO via gateway (o gateway deve expor /send)
    if ($acao === 'enviar_arduino' && $metodo === 'POST') {
        // Verificar API KEY local (opcional) para quem chama este endpoint
        if (PHP_API_KEY) {
            $incomingKey = getHeader('X-API-KEY');
            if (!$incomingKey || $incomingKey !== PHP_API_KEY) {
                enviarResposta('error', 'Unauthorized: missing or invalid API key');
            }
        }
        $json = file_get_contents('php://input');
        $dados = json_decode($json, true);
        if (!$dados) enviarResposta('error', 'JSON inválido');

        $gatewayUrl = defined('GATEWAY_URL') ? GATEWAY_URL : null;
        if (!$gatewayUrl) enviarResposta('error', 'Gateway não configurado');

        // Enviar usando cURL
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $gatewayUrl);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $headers = ['Content-Type: application/json'];
        if (GATEWAY_API_KEY) $headers[] = 'X-API-KEY: ' . GATEWAY_API_KEY;
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($dados));
        $resp = curl_exec($ch);
        $err = curl_error($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($err) enviarResposta('error', 'Erro ao contatar gateway: ' . $err);
        $decoded = json_decode($resp, true);
        enviarResposta('success', 'Comando enviado ao gateway', ['gateway_code' => $code, 'gateway_resp' => $decoded ?? $resp]);
    }

    // STREAMING DE DADOS (SSE) - tempo_real
    if ($acao === 'tempo_real' && $metodo === 'GET') {
        // Configurar para streaming
        header('Content-Type: text/event-stream');
        header('Cache-Control: no-cache');
        header('Connection: keep-alive');
        
        $idDispositivo = $_GET['dispositivo'] ?? 'ESP32_UMIDADE';
        $ultimoId = intval($_GET['ultimo_id'] ?? 0);
        
        while (true) {
            $stmt = $pdo->prepare("SELECT id, id_dispositivo, valor_umidade, categoria, data_leitura FROM leituras_umidade WHERE id_dispositivo = ? AND id > ? ORDER BY data_leitura DESC LIMIT 1");
            $stmt->execute([$idDispositivo, $ultimoId]);
            $leitura = $stmt->fetch();
            if ($leitura) {
                $leitura['porcentagem_umidade'] = calcularPorcentagemUmidade($leitura['valor_umidade']);
                $ultimoId = $leitura['id'];
                echo "data: " . json_encode($leitura) . "\n\n";
                ob_flush();
                flush();
            }
            sleep(2);
        }
    }

    // Caso nenhuma ação seja encontrada
    enviarResposta('error', 'Ação inválida ou não informada');

} catch(Exception $e) {
    enviarResposta('error', 'Erro: ' . $e->getMessage());
}
