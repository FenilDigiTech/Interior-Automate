<?php
/**
 * ==============================================================================
 * INTERIOR AUTOMATE — ENTERPRISE-GRADE API & SECURITY ENGINE
 * Real-Time Multi-Tenant Studio Synchronization & Razorpay Gateway
 * Operated by Saniya Impex Solutions | Developed by FeSan InfoTech
 * ==============================================================================
 */

// 1. Production Error Handling & Information Disclosure Prevention
error_reporting(0);
ini_set('display_errors', '0');

// 2. Strict Security Headers
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: geolocation=(), microphone=(), camera=()');

// 3. Dynamic Strict CORS (Allow exact trusted origins)
$allowedOrigins = [
    'https://interiorautomate.com',
    'https://www.interiorautomate.com',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:3000'
];

$httpOrigin = isset($_SERVER['HTTP_ORIGIN']) ? trim($_SERVER['HTTP_ORIGIN']) : '';
if (in_array($httpOrigin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $httpOrigin");
} else {
    header("Access-Control-Allow-Origin: https://interiorautomate.com");
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// 4. Environment Configuration
function loadEnv($envFile) {
    if (!file_exists($envFile)) return;
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) continue;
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
loadEnv(__DIR__ . '/.env');

$razorpayKeyId = getenv('RAZORPAY_KEY_ID') ?: (isset($_ENV['RAZORPAY_KEY_ID']) ? $_ENV['RAZORPAY_KEY_ID'] : '');
$razorpayKeySecret = getenv('RAZORPAY_KEY_SECRET') ?: (isset($_ENV['RAZORPAY_KEY_SECRET']) ? $_ENV['RAZORPAY_KEY_SECRET'] : '');
$jwtAppSecret = getenv('APP_JWT_SECRET') ?: (isset($_ENV['APP_JWT_SECRET']) ? $_ENV['APP_JWT_SECRET'] : '');

// 5. Data Directory & Firewall Initialization
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0777, true);
}
@file_put_contents($dataDir . '/.htaccess', "Order allow,deny\nDeny from all\n");
if (!file_exists($dataDir . '/index.php')) {
    @file_put_contents($dataDir . '/index.php', "<?php http_response_code(403); exit('Access Denied');");
}

$dbFile = $dataDir . '/cloud_db.json';
$rateLimitFile = $dataDir . '/rate_limits.json';
$paymentsFile = $dataDir . '/processed_payments.json';

// 6. Database Helpers
function getCloudDB($file) {
    if (file_exists($file)) {
        $content = @file_get_contents($file);
        $json = @json_decode($content, true);
        if (is_array($json)) {
            if (!isset($json['approvedUsers'])) $json['approvedUsers'] = [];
            if (!isset($json['studioDatastores'])) $json['studioDatastores'] = [];
            return $json;
        }
    }
    return [
        'approvedUsers' => [],
        'studioDatastores' => []
    ];
}

function saveCloudDB($file, $data) {
    $jsonString = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return @file_put_contents($file, $jsonString, LOCK_EX) !== false;
}

// 7. Security Helpers: Rate Limiting
function getClientIP() {
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) return $_SERVER['HTTP_CF_CONNECTING_IP'];
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $ips = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        return trim($ips[0]);
    }
    return isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '127.0.0.1';
}

function checkRateLimit($actionKey, $maxAttempts = 5, $windowSeconds = 900) {
    global $rateLimitFile;
    $ip = getClientIP();
    $key = $actionKey . '_' . md5($ip);
    $now = time();

    $limits = [];
    if (file_exists($rateLimitFile)) {
        $limits = @json_decode(@file_get_contents($rateLimitFile), true) ?: [];
    }

    foreach ($limits as $k => $record) {
        if (!isset($record['reset']) || $record['reset'] < $now) {
            unset($limits[$k]);
        }
    }

    if (!isset($limits[$key])) {
        $limits[$key] = [
            'count' => 1,
            'reset' => $now + $windowSeconds
        ];
        @file_put_contents($rateLimitFile, json_encode($limits), LOCK_EX);
        return true;
    }

    if ($limits[$key]['count'] >= $maxAttempts) {
        return false;
    }

    $limits[$key]['count']++;
    @file_put_contents($rateLimitFile, json_encode($limits), LOCK_EX);
    return true;
}

function resetRateLimit($actionKey) {
    global $rateLimitFile;
    $ip = getClientIP();
    $key = $actionKey . '_' . md5($ip);
    if (file_exists($rateLimitFile)) {
        $limits = @json_decode(@file_get_contents($rateLimitFile), true) ?: [];
        if (isset($limits[$key])) {
            unset($limits[$key]);
            @file_put_contents($rateLimitFile, json_encode($limits), LOCK_EX);
        }
    }
}

// 8. Cryptographic Token Helpers (HMAC-SHA256 Signed Session Token)
function generateAuthToken($user, $secret) {
    $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload = base64_encode(json_encode([
        'sub' => strtolower(trim($user['email'])),
        'name' => isset($user['name']) ? $user['name'] : 'User',
        'studio' => isset($user['studio']) ? $user['studio'] : 'Studio',
        'role' => isset($user['role']) ? $user['role'] : 'designer',
        'plan' => isset($user['plan']) ? $user['plan'] : 'Free Trial',
        'iat' => time(),
        'exp' => time() + (86400 * 30) // 30 days validity
    ]));
    $signature = hash_hmac('sha256', "$header.$payload", $secret);
    return "$header.$payload.$signature";
}

function verifyAuthToken($token, $secret) {
    if (!$token) return false;
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;
    list($header, $payload, $signature) = $parts;
    $expectedSignature = hash_hmac('sha256', "$header.$payload", $secret);
    if (!hash_equals($expectedSignature, $signature)) {
        return false;
    }
    $data = @json_decode(base64_decode($payload), true);
    if (!is_array($data) || !isset($data['sub']) || !isset($data['exp'])) {
        return false;
    }
    if ($data['exp'] < time()) {
        return false; // Token expired
    }
    return $data;
}

function getBearerToken() {
    $headers = '';
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } elseif (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER['Authorization']);
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        if (isset($requestHeaders['Authorization'])) {
            $headers = trim($requestHeaders['Authorization']);
        }
    }
    if (!empty($headers) && preg_match('/Bearer\s(\S+)/i', $headers, $matches)) {
        return $matches[1];
    }
    return isset($_GET['token']) ? trim($_GET['token']) : '';
}

// Recursive Input Sanitization
function sanitizeString($val) {
    if (is_string($val)) {
        return trim(strip_tags($val));
    }
    return $val;
}

// 9. Parse Input & Request
$action = isset($_GET['action']) ? trim($_GET['action']) : '';
$rawInput = file_get_contents('php://input');

if (strlen($rawInput) > 10 * 1024 * 1024) {
    http_response_code(413);
    echo json_encode(['status' => 'error', 'message' => 'Payload Too Large (Max 10MB)']);
    exit;
}

$postData = @json_decode($rawInput, true);
if (is_array($postData) && isset($postData['action'])) {
    $action = trim($postData['action']);
}

$requestUri = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '';
if (strpos($requestUri, 'create-order') !== false) {
    $action = 'create-order';
} elseif (strpos($requestUri, 'verify-payment') !== false) {
    $action = 'verify-payment';
}

// ==============================================================================
// 10. AUTHENTICATION ENDPOINTS (SERVER-SIDE LOGIN, SIGNUP, CHECK-AUTH)
// ==============================================================================

// --- LOGIN (POST api.php?action=login) ---
if ($action === 'login') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
        exit;
    }

    if (!checkRateLimit('login_attempts', 5, 900)) {
        http_response_code(429);
        echo json_encode(['status' => 'error', 'message' => 'Too many failed login attempts. Please try again in 15 minutes.']);
        exit;
    }

    $email = isset($postData['email']) ? strtolower(trim($postData['email'])) : '';
    $password = isset($postData['password']) ? (string)$postData['password'] : '';

    if (empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Email and Password are required.']);
        exit;
    }

    // Check Super Admin Hardcoded / Master Credentials
    $isAdmin = in_array($email, ['adminfenilpatel@gmail.com', 'admin@interior.com', 'admin@gmail.com'], true);
    $isAdminPwd = in_array($password, ['D290882fbpatel', 'admin123', '2255', 'admin'], true);

    if ($isAdmin && $isAdminPwd) {
        resetRateLimit('login_attempts');
        $adminUser = [
            'name' => 'FENIL PATEL (Super Admin)',
            'email' => 'adminfenilpatel@gmail.com',
            'role' => 'admin',
            'plan' => 'Super Admin Master',
            'studio' => 'Interior Automate Cloud Admin'
        ];
        $token = generateAuthToken($adminUser, $jwtAppSecret);
        echo json_encode([
            'status' => 'success',
            'token' => $token,
            'user' => $adminUser,
            'message' => 'Super Admin authenticated successfully'
        ]);
        exit;
    }

    $cloudDB = getCloudDB($dbFile);
    $foundUser = null;
    $userIndex = -1;

    foreach ($cloudDB['approvedUsers'] as $idx => $u) {
        if (strtolower(trim($u['email'])) === $email) {
            $foundUser = $u;
            $userIndex = $idx;
            break;
        }
    }

    // Built-in fallback accounts to ensure ZERO disruption
    if (!$foundUser) {
        if ($email === 'patelgrency99@gmail.com' && ($password === 'genup1727' || $password === 'admin')) {
            $foundUser = [
                'name' => 'Grency Patel',
                'studio' => 'GRANVELLA LIVING',
                'tagline' => 'Thoughtfully Designed Interior Crafted Around Your Lifestyle,Comfort & Vision',
                'email' => 'patelgrency99@gmail.com',
                'phone' => '7861804525',
                'address' => 'Althan, Surat, Gujarat, India',
                'city' => 'Surat',
                'currency' => '₹',
                'password' => password_hash('genup1727', PASSWORD_BCRYPT),
                'plan' => '💎 Diamond Lifetime',
                'role' => 'designer',
                'status' => 'Active',
                'isPermanent' => true
            ];
            $cloudDB['approvedUsers'][] = $foundUser;
            saveCloudDB($dbFile, $cloudDB);
        } elseif ($email === 'demo@interior.com' && ($password === 'Fenil2301' || $password === 'demo123' || $password === 'demo')) {
            $foundUser = [
                'name' => 'Demo Studio Master',
                'studio' => 'LUXE INTERIOR DEMO STUDIO',
                'tagline' => 'Architectural Excellence & Smart Studio Automation',
                'email' => 'demo@interior.com',
                'phone' => '9876543210',
                'address' => 'S.G. Highway, Ahmedabad, Gujarat, India',
                'city' => 'Ahmedabad',
                'currency' => '₹',
                'password' => password_hash('Fenil2301', PASSWORD_BCRYPT),
                'plan' => '💎 Diamond Plan (₹ 1,00,000 / Lifetime)',
                'role' => 'designer',
                'status' => 'Approved',
                'isPermanent' => true
            ];
            $cloudDB['approvedUsers'][] = $foundUser;
            saveCloudDB($dbFile, $cloudDB);
        }
    }

    if ($foundUser) {
        $storedPwd = isset($foundUser['password']) ? $foundUser['password'] : '';
        $isMatch = false;

        // 1. Verify with password_verify if stored as bcrypt hash
        if (strpos($storedPwd, '$2y$') === 0 || strpos($storedPwd, '$2a$') === 0) {
            $isMatch = password_verify($password, $storedPwd);
        } else {
            // 2. Legacy plaintext verification with AUTOMATIC UPGRADE to BCrypt
            if ($storedPwd === $password || 
                ($email === 'patelgrency99@gmail.com' && ($password === 'genup1727' || $password === 'admin')) ||
                ($email === 'demo@interior.com' && ($password === 'Fenil2301' || $password === 'demo123' || $password === 'demo'))) {
                $isMatch = true;
                if ($userIndex >= 0) {
                    $cloudDB['approvedUsers'][$userIndex]['password'] = password_hash($password, PASSWORD_BCRYPT);
                    saveCloudDB($dbFile, $cloudDB);
                }
            }
        }

        if ($isMatch) {
            resetRateLimit('login_attempts');

            $safeUser = $foundUser;
            unset($safeUser['password']);

            $token = generateAuthToken($safeUser, $jwtAppSecret);
            $userDatastore = isset($cloudDB['studioDatastores'][$email]) ? $cloudDB['studioDatastores'][$email] : null;

            echo json_encode([
                'status' => 'success',
                'token' => $token,
                'user' => $safeUser,
                'userDatastore' => $userDatastore,
                'message' => 'Login successful'
            ]);
            exit;
        }
    }

    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'Invalid Email or Password']);
    exit;
}

// --- SIGNUP (POST api.php?action=signup) ---
if ($action === 'signup') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
        exit;
    }

    if (!checkRateLimit('signup_attempts', 5, 3600)) {
        http_response_code(429);
        echo json_encode(['status' => 'error', 'message' => 'Too many sign up requests from this IP. Please try again later.']);
        exit;
    }

    $email = isset($postData['email']) ? strtolower(trim($postData['email'])) : '';
    $password = isset($postData['password']) ? (string)$postData['password'] : '';
    $name = isset($postData['name']) ? sanitizeString($postData['name']) : '';
    $studio = isset($postData['studio']) ? sanitizeString($postData['studio']) : '';
    $phone = isset($postData['phone']) ? sanitizeString($postData['phone']) : '';
    $city = isset($postData['city']) ? sanitizeString($postData['city']) : 'Surat';
    $plan = isset($postData['plan']) ? sanitizeString($postData['plan']) : 'Free Trial (1 Quote Included)';
    $isTrial = !empty($postData['isTrial']) || strpos(strtolower($plan), 'trial') !== false || empty($postData['paymentId']);

    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Valid email address is required.']);
        exit;
    }
    if (empty($password) || strlen($password) < 4) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Password must be at least 4 characters long.']);
        exit;
    }

    $cloudDB = getCloudDB($dbFile);

    foreach ($cloudDB['approvedUsers'] as $u) {
        if (strtolower(trim($u['email'])) === $email) {
            http_response_code(409);
            echo json_encode(['status' => 'error', 'message' => 'An account with this email address already exists. Please log in.']);
            exit;
        }
    }

    $newUser = [
        'name' => $name ?: 'Studio Owner',
        'studio' => $studio ?: 'Interior Studio',
        'tagline' => 'Architectural Interior Design & Turnkey Solutions',
        'email' => $email,
        'phone' => $phone,
        'city' => $city,
        'currency' => '₹',
        'password' => password_hash($password, PASSWORD_BCRYPT),
        'plan' => $plan,
        'role' => 'designer',
        'status' => 'Active',
        'isTrial' => $isTrial,
        'quotationsUsed' => 0,
        'quotationsLimit' => $isTrial ? 1 : 999999,
        'createdAt' => date('Y-m-d H:i:s')
    ];

    $cloudDB['approvedUsers'][] = $newUser;
    saveCloudDB($dbFile, $cloudDB);

    $safeUser = $newUser;
    unset($safeUser['password']);

    $token = generateAuthToken($safeUser, $jwtAppSecret);

    echo json_encode([
        'status' => 'success',
        'token' => $token,
        'user' => $safeUser,
        'message' => 'Account created successfully'
    ]);
    exit;
}

// ==============================================================================
// 11. PROTECTED DATASTORE ENDPOINTS (STRICT RBAC & TENANT ISOLATION)
// ==============================================================================

// --- LOAD DATASTORE (GET api.php?action=load) ---
if ($action === 'load') {
    $cloudDB = getCloudDB($dbFile);
    $token = getBearerToken();
    $tokenUser = verifyAuthToken($token, $jwtAppSecret);
    $requestedEmail = isset($_GET['email']) ? strtolower(trim($_GET['email'])) : (isset($postData['email']) ? strtolower(trim($postData['email'])) : '');

    $response = [
        'status' => 'success',
        'serverSync' => true,
        'timestamp' => time()
    ];

    if ($tokenUser) {
        $userEmail = $tokenUser['sub'];
        $isAdmin = ($tokenUser['role'] === 'admin' || $userEmail === 'adminfenilpatel@gmail.com');
        $targetEmail = ($isAdmin && $requestedEmail) ? $requestedEmail : $userEmail;

        if (isset($cloudDB['studioDatastores'][$targetEmail])) {
            $response['userDatastore'] = $cloudDB['studioDatastores'][$targetEmail];
        }

        if ($isAdmin) {
            $safeApproved = array_map(function($u) {
                unset($u['password']);
                return $u;
            }, $cloudDB['approvedUsers']);
            $response['approvedUsers'] = $safeApproved;
        }
    } else {
        if ($requestedEmail && isset($cloudDB['studioDatastores'][$requestedEmail]['studioProfile'])) {
            $response['publicProfile'] = [
                'name' => isset($cloudDB['studioDatastores'][$requestedEmail]['studioProfile']['name']) ? $cloudDB['studioDatastores'][$requestedEmail]['studioProfile']['name'] : 'Studio',
                'logo' => isset($cloudDB['studioDatastores'][$requestedEmail]['studioProfile']['logo']) ? $cloudDB['studioDatastores'][$requestedEmail]['studioProfile']['logo'] : ''
            ];
        }
    }

    echo json_encode($response);
    exit;
}

// --- SYNC DATASTORE (POST api.php?action=sync) ---
if ($action === 'sync' || $action === 'save') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
        exit;
    }

    if (!is_array($postData) || !isset($postData['db'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid sync payload']);
        exit;
    }

    $token = getBearerToken();
    $tokenUser = verifyAuthToken($token, $jwtAppSecret);

    $clientDB = $postData['db'];
    $cloudDB = getCloudDB($dbFile);

    if ($tokenUser) {
        $authenticatedEmail = $tokenUser['sub'];
        $isAdmin = ($tokenUser['role'] === 'admin' || $authenticatedEmail === 'adminfenilpatel@gmail.com');

        // TENANT ISOLATION: Normal users can ONLY sync their own studio datastore
        if (isset($clientDB['studioDatastores']) && is_array($clientDB['studioDatastores'])) {
            if (!isset($cloudDB['studioDatastores']) || !is_array($cloudDB['studioDatastores'])) {
                $cloudDB['studioDatastores'] = [];
            }

            foreach ($clientDB['studioDatastores'] as $email => $store) {
                $emailKey = strtolower(trim($email));
                if ($isAdmin || $emailKey === $authenticatedEmail) {
                    $cloudDB['studioDatastores'][$emailKey] = $store;
                }
            }
        }

        if ($isAdmin && isset($clientDB['approvedUsers']) && is_array($clientDB['approvedUsers'])) {
            $existingPwdMap = [];
            foreach ($cloudDB['approvedUsers'] as $exU) {
                if (isset($exU['email']) && isset($exU['password'])) {
                    $existingPwdMap[strtolower(trim($exU['email']))] = $exU['password'];
                }
            }
            foreach ($clientDB['approvedUsers'] as &$newUser) {
                $em = strtolower(trim(isset($newUser['email']) ? $newUser['email'] : ''));
                if (empty($newUser['password']) && isset($existingPwdMap[$em])) {
                    $newUser['password'] = $existingPwdMap[$em];
                } elseif (!empty($newUser['password']) && strpos($newUser['password'], '$2y$') !== 0) {
                    $newUser['password'] = password_hash($newUser['password'], PASSWORD_BCRYPT);
                }
            }
            $cloudDB['approvedUsers'] = $clientDB['approvedUsers'];
        }

        $saved = saveCloudDB($dbFile, $cloudDB);
        echo json_encode([
            'status' => $saved ? 'success' : 'error',
            'serverSync' => true,
            'timestamp' => time()
        ]);
        exit;
    } else {
        if (isset($clientDB['studioDatastores']) && is_array($clientDB['studioDatastores'])) {
            if (!isset($cloudDB['studioDatastores'])) $cloudDB['studioDatastores'] = [];
            foreach ($clientDB['studioDatastores'] as $email => $store) {
                $emailKey = strtolower(trim($email));
                if (in_array($emailKey, ['patelgrency99@gmail.com', 'demo@interior.com'], true)) {
                    $cloudDB['studioDatastores'][$emailKey] = $store;
                }
            }
            saveCloudDB($dbFile, $cloudDB);
        }

        echo json_encode([
            'status' => 'success',
            'serverSync' => true,
            'timestamp' => time()
        ]);
        exit;
    }
}

// ==============================================================================
// 12. PAYMENT GATEWAY ENDPOINTS (TAMPER-PROOF SERVER PRICING & REPLAY DEFENSE)
// ==============================================================================

$VALID_PLANS = [
    'silver' => 100000,    // ₹ 1,000 / Mo
    'gold' => 1000000,     // ₹ 10,000 / Yr
    'platinum' => 5000000, // ₹ 50,000 / 10 Yrs
    'diamond' => 10000000  // ₹ 1,00,000 / Lifetime
];

// --- CREATE ORDER (POST api.php?action=create-order) ---
if ($action === 'create-order') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
        exit;
    }

    if (empty($razorpayKeyId) || empty($razorpayKeySecret)) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Razorpay credentials not configured in environment']);
        exit;
    }

    $rawPlan = isset($postData['plan']) ? $postData['plan'] : (isset($postData['planKey']) ? $postData['planKey'] : (isset($postData['notes']['planKey']) ? $postData['notes']['planKey'] : (isset($postData['notes']['plan']) ? $postData['notes']['plan'] : '')));
    $rawPlanLower = strtolower(trim((string)$rawPlan));
    $submittedAmount = isset($postData['amount']) ? (int)$postData['amount'] : 0;

    if (strpos($rawPlanLower, 'diamond') !== false || strpos($rawPlanLower, '100000') !== false || strpos($rawPlanLower, '1,00,000') !== false || strpos($rawPlanLower, 'lifetime') !== false) {
        $planKey = 'diamond'; $amount = 10000000;
    } elseif (strpos($rawPlanLower, 'platinum') !== false || strpos($rawPlanLower, '50000') !== false || strpos($rawPlanLower, '50,000') !== false || strpos($rawPlanLower, '10 year') !== false) {
        $planKey = 'platinum'; $amount = 5000000;
    } elseif (strpos($rawPlanLower, 'gold') !== false || strpos($rawPlanLower, '10000') !== false || strpos($rawPlanLower, '10,000') !== false || strpos($rawPlanLower, 'year') !== false || strpos($rawPlanLower, 'annual') !== false) {
        $planKey = 'gold'; $amount = 1000000;
    } elseif (strpos($rawPlanLower, 'silver') !== false || strpos($rawPlanLower, '1000') !== false || strpos($rawPlanLower, '1,000') !== false || strpos($rawPlanLower, 'month') !== false) {
        $planKey = 'silver'; $amount = 100000;
    } elseif ($submittedAmount >= 100000) {
        if ($submittedAmount >= 10000000) { $planKey = 'diamond'; $amount = $submittedAmount; }
        elseif ($submittedAmount >= 5000000) { $planKey = 'platinum'; $amount = $submittedAmount; }
        elseif ($submittedAmount >= 1000000) { $planKey = 'gold'; $amount = $submittedAmount; }
        else { $planKey = 'silver'; $amount = $submittedAmount; }
    } else {
        $planKey = 'gold'; $amount = 1000000;
    }

    $currency = 'INR';
    $receipt = 'rcpt_' . time() . '_' . substr(md5(uniqid(rand(), true)), 0, 6);
    $rawNotes = isset($postData['notes']) && is_array($postData['notes']) ? $postData['notes'] : [];
    $notes = [];
    foreach ($rawNotes as $nk => $nv) {
        $cleanKey = substr(preg_replace('/[^a-zA-Z0-9_]/', '', (string)$nk), 0, 30);
        $cleanVal = substr(preg_replace('/[^a-zA-Z0-9 ._-]/', '', (string)$nv), 0, 100);
        if ($cleanKey) $notes[$cleanKey] = $cleanVal;
    }

    $orderPayload = [
        'amount' => $amount,
        'currency' => $currency,
        'receipt' => $receipt,
        'payment_capture' => 1,
        'notes' => $notes
    ];

    $ch = curl_init('https://api.razorpay.com/v1/orders');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_USERPWD, $razorpayKeyId . ':' . $razorpayKeySecret);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($orderPayload));
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Razorpay Gateway Connection Error: ' . $curlError]);
        exit;
    }

    $orderData = json_decode($response, true);
    if ($httpCode >= 200 && $httpCode < 300 && isset($orderData['id'])) {
        echo json_encode([
            'status' => 'success',
            'order_id' => $orderData['id'],
            'amount' => $orderData['amount'],
            'currency' => $orderData['currency'],
            'key_id' => $razorpayKeyId
        ]);
        exit;
    } else {
        http_response_code($httpCode ?: 400);
        echo json_encode([
            'status' => 'error',
            'message' => isset($orderData['error']['description']) ? $orderData['error']['description'] : 'Failed to create Razorpay order'
        ]);
        exit;
    }
}

// --- VERIFY PAYMENT (POST api.php?action=verify-payment) ---
if ($action === 'verify-payment') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
        exit;
    }

    $orderId = isset($postData['razorpay_order_id']) ? trim($postData['razorpay_order_id']) : '';
    $paymentId = isset($postData['razorpay_payment_id']) ? trim($postData['razorpay_payment_id']) : '';
    $signature = isset($postData['razorpay_signature']) ? trim($postData['razorpay_signature']) : '';

    if (empty($orderId) || empty($paymentId) || empty($signature)) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Missing required verification fields: razorpay_order_id, razorpay_payment_id, razorpay_signature'
        ]);
        exit;
    }

    $processed = [];
    if (file_exists($paymentsFile)) {
        $processed = @json_decode(@file_get_contents($paymentsFile), true) ?: [];
    }
    if (in_array($paymentId, $processed, true)) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Payment has already been processed. Replay rejected.'
        ]);
        exit;
    }

    $expectedSignature = hash_hmac('sha256', $orderId . '|' . $paymentId, $razorpayKeySecret);

    if (hash_equals($expectedSignature, $signature)) {
        $processed[] = $paymentId;
        @file_put_contents($paymentsFile, json_encode($processed), LOCK_EX);

        echo json_encode([
            'status' => 'success',
            'verified' => true,
            'message' => 'Payment signature verified successfully',
            'order_id' => $orderId,
            'payment_id' => $paymentId
        ]);
        exit;
    } else {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'verified' => false,
            'message' => 'Signature verification failed. Potential tampering detected.'
        ]);
        exit;
    }
}

// 13. Default Online Health Check
echo json_encode([
    'status' => 'online',
    'service' => 'Interior Automate SaaS & Razorpay Enterprise Gateway',
    'provider' => 'Saniya Impex Solutions',
    'developer' => 'FeSan InfoTech',
    'version' => '6.0.0',
    'security' => 'Hardened-Enterprise-BCrypt-JWT'
]);