<?php
/**
 * ==============================================================================
 * INTERIOR AUTOMATE — CENTRAL CONFIGURATION & SECURE ENVIRONMENT LOADER
 * Operated by Saniya Impex Solutions | Developed by FeSan InfoTech
 * ==============================================================================
 * Never commit secrets, passwords, API keys or PINs to this file or git.
 * All credentials are read strictly from .env located outside the public web root.
 */

// 1. Production Error Settings (Prevents stack trace / information disclosure)
error_reporting(0);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// 2. Locate and Parse .env File
function loadEnvFile() {
    $customPrivateDir = getenv('IA_PRIVATE_DIR') ?: (isset($_ENV['IA_PRIVATE_DIR']) ? $_ENV['IA_PRIVATE_DIR'] : null);
    
    $searchPaths = [
        $customPrivateDir ? rtrim($customPrivateDir, '/') . '/.env' : null,
        dirname(__DIR__) . '/interior-private/.env',
        dirname(__DIR__) . '/.env',
        __DIR__ . '/.env'
    ];

    $loadedPath = null;
    foreach ($searchPaths as $path) {
        if ($path && file_exists($path) && is_readable($path)) {
            $loadedPath = $path;
            break;
        }
    }

    if (!$loadedPath) {
        return;
    }

    $lines = file($loadedPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) {
            continue;
        }
        if (strpos($line, '=') !== false) {
            list($key, $val) = explode('=', $line, 2);
            $key = trim($key);
            $val = trim($val, " \t\n\r\0\x0B\"\'");
            if (!getenv($key)) {
                putenv("$key=$val");
                $_ENV[$key] = $val;
                $_SERVER[$key] = $val;
            }
        }
    }
}

loadEnvFile();

// 3. Configuration Access Helpers
function getEnvVar($key, $default = null) {
    $val = getenv($key);
    if ($val !== false && $val !== '') {
        return $val;
    }
    if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
        return $_ENV[$key];
    }
    if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') {
        return $_SERVER[$key];
    }
    return $default;
}

function requireEnvVar($key) {
    $val = getEnvVar($key);
    if ($val === null || $val === '') {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'status' => 'error',
            'message' => "Server Configuration Error: Missing required environment variable '$key'."
        ]);
        exit;
    }
    return $val;
}

// Set Application Default Timezone (Configurable via APP_TIMEZONE)
date_default_timezone_set(getEnvVar('APP_TIMEZONE', 'Asia/Kolkata'));

// 4. Cloudflare IP Ranges & Proxy Validation Helpers (https://www.cloudflare.com/ips/)
$CLOUDFLARE_IPV4_RANGES = [
    '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
    '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
    '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
    '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22'
];

$CLOUDFLARE_IPV6_RANGES = [
    '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
    '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32'
];

function ipMatchesCIDR($ip, $cidr) {
    if (strpos($cidr, '/') === false) {
        return $ip === $cidr;
    }
    list($subnet, $bits) = explode('/', $cidr, 2);
    $bits = (int)$bits;

    // IPv4
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
        if (!filter_var($subnet, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) return false;
        $ipLong = ip2long($ip);
        $subLong = ip2long($subnet);
        if ($ipLong === false || $subLong === false) return false;
        $mask = -1 << (32 - $bits);
        return ($ipLong & $mask) === ($subLong & $mask);
    }

    // IPv6
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
        if (!filter_var($subnet, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) return false;
        $ipBin = inet_pton($ip);
        $subBin = inet_pton($subnet);
        if ($ipBin === false || $subBin === false) return false;
        $bytes = (int)($bits / 8);
        $remainder = $bits % 8;
        if (substr($ipBin, 0, $bytes) !== substr($subBin, 0, $bytes)) return false;
        if ($remainder > 0) {
            $mask = chr((0xFF << (8 - $remainder)) & 0xFF);
            return (ord($ipBin[$bytes]) & ord($mask)) === (ord($subBin[$bytes]) & ord($mask));
        }
        return true;
    }
    return false;
}

function isCloudflareIP($ip) {
    global $CLOUDFLARE_IPV4_RANGES, $CLOUDFLARE_IPV6_RANGES;
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
        foreach ($CLOUDFLARE_IPV4_RANGES as $range) {
            if (ipMatchesCIDR($ip, $range)) return true;
        }
    } elseif (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
        foreach ($CLOUDFLARE_IPV6_RANGES as $range) {
            if (ipMatchesCIDR($ip, $range)) return true;
        }
    }
    return false;
}

// 5. Data Directory Resolver (Private internal data storage)
// Note: For production security, DATA_DIR should be set outside the public_html webroot.
function resolveDataDir() {
    $customDataDir = getEnvVar('DATA_DIR');
    if ($customDataDir) {
        $dir = rtrim($customDataDir, '/');
    } else {
        $privateDir = dirname(__DIR__) . '/interior-private/data';
        if (is_dir($privateDir) && is_writable($privateDir)) {
            $dir = $privateDir;
        } else {
            $dir = __DIR__ . '/data';
        }
    }

    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }

    // Protect directory if it is inside the public webroot — only create if missing
    if (strpos($dir, __DIR__) === 0) {
        $htPath = $dir . '/.htaccess';
        if (!file_exists($htPath)) {
            $htContent = "# Deny all direct web access to data directory\n" .
                         "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n" .
                         "<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n";
            @file_put_contents($htPath, $htContent);
        }

        $indexPath = $dir . '/index.php';
        if (!file_exists($indexPath)) {
            $indexContent = "<?php\nhttp_response_code(403);\nheader('Content-Type: application/json; charset=utf-8');\n" .
                            "echo json_encode(['status' => 'error', 'message' => 'Direct data access forbidden.'], JSON_UNESCAPED_SLASHES);\nexit;\n";
            @file_put_contents($indexPath, $indexContent);
        }
    }

    return $dir;
}

// 6. Global App Settings & Secrets (Loaded dynamically from .env)
$APP_CONFIG = [
    'RAZORPAY_KEY_ID'          => getEnvVar('RAZORPAY_KEY_ID', ''),
    'RAZORPAY_KEY_SECRET'      => getEnvVar('RAZORPAY_KEY_SECRET', ''),
    'RAZORPAY_WEBHOOK_SECRET'  => getEnvVar('RAZORPAY_WEBHOOK_SECRET', ''),
    'APP_JWT_SECRET'           => getEnvVar('APP_JWT_SECRET', ''),
    'ADMIN_EMAIL'              => strtolower(trim(getEnvVar('ADMIN_EMAIL', ''))),
    'ADMIN_PASSWORD_HASH'      => getEnvVar('ADMIN_PASSWORD_HASH', ''),
    'ADMIN_PIN_HASH'           => getEnvVar('ADMIN_PIN_HASH', ''),
    'ALLOWED_ORIGINS'          => array_filter(array_map('trim', explode(',', getEnvVar('ALLOWED_ORIGINS', 'https://interiorautomate.com,https://www.interiorautomate.com')))),
    'TRUSTED_PROXY'            => strtolower(trim(getEnvVar('TRUSTED_PROXY', 'none'))),
    'DATA_DIR'                 => resolveDataDir(),
    'DB_HOST'                  => getEnvVar('DB_HOST', '127.0.0.1'),
    'DB_PORT'                  => getEnvVar('DB_PORT', '3306'),
    'DB_NAME'                  => getEnvVar('DB_NAME', ''),
    'DB_USER'                  => getEnvVar('DB_USER', ''),
    'DB_PASS'                  => getEnvVar('DB_PASS', ''),
    'TURNSTILE_SITE_KEY'       => getEnvVar('TURNSTILE_SITE_KEY', ''),
    'TURNSTILE_SECRET_KEY'     => getEnvVar('TURNSTILE_SECRET_KEY', ''),
    'MAIL_FROM'                => getEnvVar('MAIL_FROM', 'support@interiorautomate.com'),
    'APP_ENV'                  => getEnvVar('APP_ENV', 'production'),
    'IS_PRODUCTION'            => (getEnvVar('APP_ENV', 'production') === 'production')
];

// 7. Enterprise MySQL PDO Connection Factory
function getDatabaseConnection() {
    static $pdoInstance = null;
    if ($pdoInstance !== null) {
        return $pdoInstance;
    }

    global $APP_CONFIG;
    $dbHost = $APP_CONFIG['DB_HOST'];
    $dbPort = $APP_CONFIG['DB_PORT'];
    $dbName = $APP_CONFIG['DB_NAME'];
    $dbUser = $APP_CONFIG['DB_USER'];
    $dbPass = $APP_CONFIG['DB_PASS'];

    if (empty($dbName) || empty($dbUser)) {
        return null; // Database not configured
    }

    $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci, time_zone = '+05:30'"
    ];

    try {
        $pdoInstance = new PDO($dsn, $dbUser, $dbPass, $options);
        return $pdoInstance;
    } catch (PDOException $e) {
        error_log("Database Connection Error: " . $e->getMessage());
        return null;
    }
}
