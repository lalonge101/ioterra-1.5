<?php

function dbGetEnv(string $key, $default = null) {
    $val = getenv($key);
    if ($val === false) {
        if (isset($_ENV[$key])) return $_ENV[$key];
        return $default;
    }
    return $val;
}

function dbConnect(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    $host = dbGetEnv('DB_HOST', 'localhost');
    $name = dbGetEnv('DB_NAME', 'Ioterra');
    $user = dbGetEnv('DB_USER', 'admin');
    $pass = dbGetEnv('DB_PASS', 'admin123');
    $charset = dbGetEnv('DB_CHARSET', 'utf8mb4');

    $dsn = "mysql:host={$host};dbname={$name};charset={$charset}";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
        return $pdo;
    } catch (PDOException $e) {
    
        throw new Exception('Falha na conexão com o banco de dados.');
    }
}
