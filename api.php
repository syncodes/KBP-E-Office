<?php
declare(strict_types=1);

define('KBP_API', true);
$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'The database is not configured yet.']);
    exit;
}

$config = require $configPath;
if (!is_array($config)) {
    http_response_code(500);
    exit;
}

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fail(string $message, int $status = 400): never
{
    respond(['error' => $message], $status);
}

function requestData(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 6 * 1024 * 1024) {
        fail('Request is too large.', 413);
    }
    if ($raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail('Invalid request body.');
    }
    return $data;
}

function db(): PDO
{
    global $config;
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    try {
        $pdo = new PDO(
            'mysql:host=' . $config['db_host'] . ';dbname=' . $config['db_name'] . ';charset=utf8mb4',
            $config['db_user'],
            $config['db_password'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]
        );
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_users (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            username VARCHAR(80) NOT NULL UNIQUE,
            role_name VARCHAR(80) NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            active TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_settings (
            setting_key VARCHAR(40) PRIMARY KEY,
            setting_value LONGTEXT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_app_state (
            singleton_id TINYINT PRIMARY KEY,
            payload LONGTEXT NOT NULL,
            version BIGINT NOT NULL DEFAULT 1,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_login_requests (
            request_id CHAR(64) PRIMARY KEY,
            token_hash CHAR(64) NOT NULL,
            user_id VARCHAR(64) NOT NULL,
            status ENUM('pending','approved','denied','expired') NOT NULL DEFAULT 'pending',
            requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            expires_at DATETIME NOT NULL,
            reviewed_by VARCHAR(64) NULL,
            reviewed_at DATETIME NULL,
            INDEX(status, expires_at),
            CONSTRAINT kbp_login_user FOREIGN KEY (user_id) REFERENCES kbp_users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_sessions (
            session_hash CHAR(64) PRIMARY KEY,
            csrf_hash CHAR(64) NOT NULL,
            user_id VARCHAR(64) NOT NULL,
            expires_at DATETIME NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX(user_id, expires_at),
            CONSTRAINT kbp_session_user FOREIGN KEY (user_id) REFERENCES kbp_users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_documents (
            id VARCHAR(64) PRIMARY KEY,
            bill_id VARCHAR(120) NOT NULL,
            filename VARCHAR(255) NOT NULL,
            mime_type VARCHAR(120) NOT NULL,
            file_size INT UNSIGNED NOT NULL,
            file_data MEDIUMBLOB NOT NULL,
            metadata LONGTEXT NOT NULL,
            uploaded_by VARCHAR(64) NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX(bill_id),
            CONSTRAINT kbp_document_user FOREIGN KEY (uploaded_by) REFERENCES kbp_users(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        $pdo->exec("CREATE TABLE IF NOT EXISTS kbp_login_attempts (
            ip_hash CHAR(64) PRIMARY KEY,
            attempts INT NOT NULL DEFAULT 0,
            window_started DATETIME NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    } catch (Throwable $error) {
        error_log('KBP database initialization failed: ' . $error->getMessage());
        fail('The database is unavailable. Check the private server configuration.', 503);
    }
    return $pdo;
}

function jsonValue(mixed $value): string
{
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
}

function setting(PDO $pdo, string $key, mixed $fallback): mixed
{
    $stmt = $pdo->prepare('SELECT setting_value FROM kbp_settings WHERE setting_key = ?');
    $stmt->execute([$key]);
    $value = $stmt->fetchColumn();
    return $value === false ? $fallback : json_decode((string)$value, true);
}

function saveSetting(PDO $pdo, string $key, mixed $value): void
{
    $stmt = $pdo->prepare('INSERT INTO kbp_settings(setting_key, setting_value) VALUES(?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');
    $stmt->execute([$key, jsonValue($value)]);
}

function publicUsers(PDO $pdo): array
{
    return $pdo->query('SELECT id, name, username, role_name AS role FROM kbp_users WHERE active = 1 ORDER BY name')->fetchAll(PDO::FETCH_ASSOC);
}

function setSessionCookie(string $token, int $expires): void
{
    setcookie('kbp_session', $token, [
        'expires' => $expires,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function setCsrfCookie(string $token, int $expires): void
{
    setcookie('kbp_csrf', $token, [
        'expires' => $expires,
        'path' => '/',
        'secure' => true,
        'httponly' => false,
        'samesite' => 'Strict',
    ]);
}

function createSession(PDO $pdo, string $userId): array
{
    $token = bin2hex(random_bytes(32));
    $csrf = bin2hex(random_bytes(32));
    $expires = time() + 43200;
    $stmt = $pdo->prepare('INSERT INTO kbp_sessions(session_hash, csrf_hash, user_id, expires_at) VALUES(?, ?, ?, FROM_UNIXTIME(?))');
    $stmt->execute([hash('sha256', $token), hash('sha256', $csrf), $userId, $expires]);
    setSessionCookie($token, $expires);
    setCsrfCookie($csrf, $expires);
    return ['csrfToken' => $csrf];
}

function currentUser(PDO $pdo, bool $requireCsrf = false): array
{
    $token = $_COOKIE['kbp_session'] ?? '';
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/', $token)) {
        fail('Sign in is required.', 401);
    }
    $stmt = $pdo->prepare('SELECT u.id, u.name, u.username, u.role_name AS role, s.csrf_hash FROM kbp_sessions s JOIN kbp_users u ON u.id=s.user_id WHERE s.session_hash=? AND s.expires_at > NOW() AND u.active=1');
    $stmt->execute([hash('sha256', $token)]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        fail('Your session has expired. Sign in again.', 401);
    }
    if ($requireCsrf) {
        $csrf = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!is_string($csrf) || !hash_equals($user['csrf_hash'], hash('sha256', $csrf))) {
            fail('The request could not be verified. Reload the page and try again.', 403);
        }
    }
    unset($user['csrf_hash']);
    return $user;
}

function requireMaster(array $user): void
{
    if (($user['role'] ?? '') !== 'Master User') {
        fail('Only a Master User can perform this action.', 403);
    }
}

function canonicalValue(mixed $value): mixed
{
    if (!is_array($value)) {
        return $value;
    }
    if (array_is_list($value)) {
        return array_map('canonicalValue', $value);
    }
    ksort($value);
    foreach ($value as $key => $child) {
        $value[$key] = canonicalValue($child);
    }
    return $value;
}

function returnedByStage(PDO $pdo, array $bill): int
{
    $request = $bill['returnRequest'] ?? [];
    if (isset($request['returnedByStage']) && is_numeric($request['returnedByStage'])) {
        return (int)$request['returnedByStage'];
    }
    $event = null;
    foreach ($bill['activity'] ?? [] as $activity) {
        if (is_array($activity) && str_starts_with((string)($activity['stage'] ?? ''), 'Returned to ')) {
            $event = $activity;
            break;
        }
    }
    $actor = (string)($event['actor'] ?? '');
    $roleName = trim(explode(' · ', $actor, 2)[0]);
    foreach (setting($pdo, 'roles', []) as $role) {
        if (($role['name'] ?? null) === $roleName && isset($role['stage']) && is_numeric($role['stage'])) {
            return (int)$role['stage'];
        }
    }
    $route = setting($pdo, 'route', []);
    $stages = array_merge(['Dispatch', 'HR', 'Surveyor', 'Purchase Incharge'], $route['stages'] ?? []);
    $stage = array_search($roleName, $stages, true);
    return $stage === false ? -1 : (int)$stage;
}

function saveState(PDO $pdo, array $state, ?int $expectedVersion, array $user): int
{
    $payload = jsonValue($state);
    if (strlen($payload) > 5 * 1024 * 1024 || !isset($state['bills']) || !is_array($state['bills']) || !array_is_list($state['bills'])) {
        fail('Invalid bill register data.', 422);
    }
    $billIds = [];
    foreach ($state['bills'] as $bill) {
        if (!is_array($bill) || !isset($bill['id'], $bill['stage'], $bill['status'])
            || !is_string($bill['id']) || trim($bill['id']) === '' || mb_strlen($bill['id']) > 120
            || !is_int($bill['stage']) || $bill['stage'] < 0 || $bill['stage'] > 16
            || !in_array($bill['status'], ['pending', 'returned', 'changes-requested', 'completed'], true)
            || isset($billIds[$bill['id']])) {
            fail('Bill records must have unique references and valid workflow stages and statuses.', 422);
        }
        $billIds[$bill['id']] = true;
    }
    $pdo->beginTransaction();
    try {
        $row = $pdo->query('SELECT payload,version FROM kbp_app_state WHERE singleton_id=1 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);
        if ($row && $expectedVersion !== null && (int)$row['version'] !== $expectedVersion) {
            $pdo->rollBack();
            fail('The register changed in another session. Refresh before making more changes.', 409);
        }
        if ($user['role'] !== 'Master User' && $row) {
            $oldState = json_decode($row['payload'], true);
            $roleStage = null;
            foreach (setting($pdo, 'roles', []) as $role) {
                if (($role['name'] ?? null) === $user['role']) {
                    $roleStage = $role['stage'] ?? null;
                    break;
                }
            }
            if (!is_int($roleStage)) {
                $pdo->rollBack();
                fail('This account has no assigned workflow stage.', 403);
            }
            $oldBills = [];
            $newBills = [];
            foreach ($oldState['bills'] ?? [] as $bill) {
                if (isset($bill['id'])) {
                    $oldBills[(string)$bill['id']] = $bill;
                }
            }
            foreach ($state['bills'] as $bill) {
                if (isset($bill['id'])) {
                    $newBills[(string)$bill['id']] = $bill;
                }
            }
            foreach ($oldBills as $id => $oldBill) {
                if (!isset($newBills[$id])) {
                    $pdo->rollBack();
                    fail('Only a Master User can delete a bill.', 403);
                }
                $newBill = $newBills[$id];
                $changed = jsonValue(canonicalValue($oldBill)) !== jsonValue(canonicalValue($newBill));
                if (!$changed) {
                    continue;
                }
                if ((int)($oldBill['stage'] ?? -1) !== $roleStage) {
                    $pdo->rollBack();
                    fail('This bill is assigned to another workflow stage.', 403);
                }
                $mutableKeys = ['stage', 'status', 'age', 'received', 'returnTarget', 'returnReason', 'returnRequest', 'changeRequest', 'comments', 'activity'];
                foreach (array_unique(array_merge(array_keys($oldBill), array_keys($newBill))) as $key) {
                    if (!in_array($key, $mutableKeys, true) && jsonValue(canonicalValue($oldBill[$key] ?? null)) !== jsonValue(canonicalValue($newBill[$key] ?? null))) {
                        $pdo->rollBack();
                        fail('Only a Master User can edit bill particulars or checklist data.', 403);
                    }
                }
                $oldStage = (int)($oldBill['stage'] ?? -1);
                $newStage = (int)($newBill['stage'] ?? -1);
                $oldStatus = (string)($oldBill['status'] ?? '');
                $newStatus = (string)($newBill['status'] ?? '');
                $validTransition = $oldStage === $newStage && $oldStatus === $newStatus;
                if ($oldStatus === 'pending') {
                    $validTransition = $validTransition
                        || ($newStatus === 'pending' && $newStage === $oldStage + 1)
                        || ($newStatus === 'returned' && $newStage >= 0 && $newStage <= 3 && $newStage <= $oldStage)
                        || ($newStatus === 'changes-requested' && $newStage !== $oldStage)
                        || ($newStatus === 'completed' && $newStage === $oldStage && $oldStage === 16);
                } elseif ($oldStatus === 'returned') {
                    $returnerStage = returnedByStage($pdo, $oldBill);
                    $validTransition = $validTransition
                        || ($newStatus === 'pending' && $newStage === $returnerStage)
                        || ($newStatus === 'changes-requested' && $newStage !== $oldStage);
                } elseif ($oldStatus === 'changes-requested') {
                    $request = $oldBill['changeRequest'] ?? [];
                    $returnToStage = (int)($request['requestedByStage'] ?? -1);
                    $returnToStatus = (string)($request['returnToStatus'] ?? 'pending');
                    $validTransition = $validTransition
                        || (in_array($newStatus, ['pending', 'returned'], true) && $newStage === $returnToStage && $newStatus === $returnToStatus);
                }
                if (!$validTransition) {
                    $pdo->rollBack();
                    fail('This workflow transition is not permitted.', 403);
                }
            }
            foreach ($newBills as $id => $newBill) {
                if (!isset($oldBills[$id]) && ($roleStage !== 0 || (int)($newBill['stage'] ?? -1) !== 0 || ($newBill['status'] ?? '') !== 'pending')) {
                    $pdo->rollBack();
                    fail('Only Dispatch can create bills, and new bills must start there.', 403);
                }
            }
            $state['role'] = $user['role'];
            $payload = jsonValue($state);
        } elseif ($user['role'] === 'Master User' && $row) {
            $billIds = array_values(array_filter(array_map(
                static fn(array $bill): string => (string)($bill['id'] ?? ''),
                $state['bills']
            )));
            if ($billIds) {
                $placeholders = implode(',', array_fill(0, count($billIds), '?'));
                $stmt = $pdo->prepare("DELETE FROM kbp_documents WHERE bill_id NOT IN ($placeholders)");
                $stmt->execute($billIds);
            } else {
                $pdo->exec('DELETE FROM kbp_documents');
            }
        }
        $version = $row ? (int)$row['version'] + 1 : 1;
        $stmt = $pdo->prepare('INSERT INTO kbp_app_state(singleton_id, payload, version) VALUES(1, ?, ?) ON DUPLICATE KEY UPDATE payload=VALUES(payload), version=VALUES(version)');
        $stmt->execute([$payload, $version]);
        $pdo->commit();
        return $version;
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }
}

function normalizedName(mixed $value, int $maxLength): string
{
    $value = trim((string)$value);
    if ($value === '' || mb_strlen($value) > $maxLength) {
        fail('A required field is missing or too long.', 422);
    }
    return $value;
}

function csrfPost(PDO $pdo): array
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        fail('Method not allowed.', 405);
    }
    $user = currentUser($pdo, true);
    return [$user, requestData()];
}

try {
    $pdo = db();
    $action = (string)($_GET['action'] ?? '');
    if ($action === 'status' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $count = (int)$pdo->query("SELECT COUNT(*) FROM kbp_users WHERE role_name='Master User' AND active=1")->fetchColumn();
        respond(['needsSetup' => $count === 0]);
    }

    if ($action === 'setup' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = requestData();
        $token = (string)($body['bootstrapToken'] ?? '');
        if (!isset($config['bootstrap_token']) || strlen($config['bootstrap_token']) < 32 || !hash_equals((string)$config['bootstrap_token'], $token)) {
            fail('The one-time setup token is incorrect.', 403);
        }
        $name = normalizedName($body['name'] ?? '', 120);
        $username = strtolower(normalizedName($body['username'] ?? '', 80));
        if (!preg_match('/^[a-z0-9._-]{3,80}$/', $username)) {
            fail('User ID must be 3–80 characters and use letters, numbers, dots, underscores or hyphens.', 422);
        }
        $password = (string)($body['password'] ?? '');
        if (strlen($password) < 12 || strlen($password) > 200) {
            fail('Use a password of at least 12 characters.', 422);
        }
        if (!is_array($body['state'] ?? null) || !is_array($body['roles'] ?? null) || !is_array($body['route'] ?? null)) {
            fail('Initial register data is invalid.', 422);
        }
        if (!isset($body['state']['bills']) || !is_array($body['state']['bills']) || strlen(jsonValue($body['state'])) > 5 * 1024 * 1024
            || count($body['route']['stages'] ?? []) !== 13 || count($body['roles']) < 2) {
            fail('Initial register or workflow settings are invalid.', 422);
        }
        if ((int)$pdo->query("SELECT GET_LOCK('kbp-first-master-setup', 10)")->fetchColumn() !== 1) {
            fail('Could not lock first-time setup. Try again shortly.', 503);
        }
        $pdo->beginTransaction();
        try {
            $masterCount = (int)$pdo->query("SELECT COUNT(*) FROM kbp_users WHERE role_name='Master User' AND active=1")->fetchColumn();
            if ($masterCount > 0) {
                $pdo->rollBack();
                $pdo->query("SELECT RELEASE_LOCK('kbp-first-master-setup')");
                fail('The Master User account has already been created.', 409);
            }
            $userId = bin2hex(random_bytes(16));
            $stmt = $pdo->prepare('INSERT INTO kbp_users(id,name,username,role_name,password_hash) VALUES(?,?,?,\'Master User\',?)');
            $stmt->execute([$userId, $name, $username, password_hash($password, PASSWORD_DEFAULT)]);
            saveSetting($pdo, 'roles', $body['roles']);
            saveSetting($pdo, 'route', $body['route']);
            $statePayload = jsonValue($body['state']);
            $stmt = $pdo->prepare('INSERT INTO kbp_app_state(singleton_id,payload,version) VALUES(1,?,1)');
            $stmt->execute([$statePayload]);
            $pdo->commit();
            $pdo->query("SELECT RELEASE_LOCK('kbp-first-master-setup')");
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            $pdo->query("SELECT RELEASE_LOCK('kbp-first-master-setup')");
            throw $error;
        }
        $session = createSession($pdo, $userId);
        respond(['user' => ['id' => $userId, 'name' => $name, 'username' => $username, 'role' => 'Master User'], 'authData' => ['users' => publicUsers($pdo), 'roles' => setting($pdo, 'roles', [])], 'state' => $body['state'], 'route' => setting($pdo, 'route', []), 'stateVersion' => 1, 'csrfToken' => $session['csrfToken']]);
    }

    if ($action === 'login-request' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = requestData();
        $ipHash = hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), (string)$config['bootstrap_token']);
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT attempts, window_started FROM kbp_login_attempts WHERE ip_hash=? FOR UPDATE');
        $stmt->execute([$ipHash]);
        $attempt = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$attempt || strtotime((string)$attempt['window_started']) < time() - 900) {
            $stmt = $pdo->prepare('INSERT INTO kbp_login_attempts(ip_hash,attempts,window_started) VALUES(?,1,NOW()) ON DUPLICATE KEY UPDATE attempts=1,window_started=NOW()');
            $stmt->execute([$ipHash]);
        } elseif ((int)$attempt['attempts'] >= 10) {
            $pdo->commit();
            fail('Too many sign-in attempts. Try again in 15 minutes.', 429);
        } else {
            $pdo->prepare('UPDATE kbp_login_attempts SET attempts=attempts+1 WHERE ip_hash=?')->execute([$ipHash]);
        }
        $username = strtolower(trim((string)($body['username'] ?? '')));
        $password = (string)($body['password'] ?? '');
        $stmt = $pdo->prepare('SELECT id,name,username,role_name,password_hash,active FROM kbp_users WHERE username=?');
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$user || !(int)$user['active'] || !password_verify($password, $user['password_hash'])) {
            $pdo->commit();
            fail('The user ID or password is incorrect.', 401);
        }
        $requestId = bin2hex(random_bytes(32));
        $requestToken = bin2hex(random_bytes(32));
        $stmt = $pdo->prepare("INSERT INTO kbp_login_requests(request_id,token_hash,user_id,status,expires_at) VALUES(?,?,?,'pending',DATE_ADD(NOW(), INTERVAL 10 MINUTE))");
        $stmt->execute([$requestId, hash('sha256', $requestToken), $user['id']]);
        $pdo->commit();
        respond(['requestId' => $requestId, 'requestToken' => $requestToken, 'message' => 'Your sign-in request is waiting for Master User approval.']);
    }

    if ($action === 'request-status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = requestData();
        $requestId = (string)($body['requestId'] ?? '');
        $requestToken = (string)($body['requestToken'] ?? '');
        if (!preg_match('/^[a-f0-9]{64}$/', $requestId) || !preg_match('/^[a-f0-9]{64}$/', $requestToken)) {
            fail('Sign-in request is invalid.', 422);
        }
        $stmt = $pdo->prepare('SELECT r.status,r.token_hash,r.user_id,r.expires_at,u.name,u.username,u.role_name AS role FROM kbp_login_requests r JOIN kbp_users u ON u.id=r.user_id WHERE r.request_id=?');
        $stmt->execute([$requestId]);
        $request = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$request || !hash_equals($request['token_hash'], hash('sha256', $requestToken))) {
            fail('Sign-in request was not found.', 404);
        }
        if (strtotime($request['expires_at']) < time() && $request['status'] === 'pending') {
            $pdo->prepare("UPDATE kbp_login_requests SET status='expired' WHERE request_id=?")->execute([$requestId]);
            respond(['status' => 'expired']);
        }
        if ($request['status'] !== 'approved') {
            respond(['status' => $request['status']]);
        }
        $session = createSession($pdo, $request['user_id']);
        $pdo->prepare("UPDATE kbp_login_requests SET status='expired' WHERE request_id=? AND status='approved'")->execute([$requestId]);
        $stateRow = $pdo->query('SELECT payload,version FROM kbp_app_state WHERE singleton_id=1')->fetch(PDO::FETCH_ASSOC);
        respond([
            'status' => 'approved',
            'user' => ['id' => $request['user_id'], 'name' => $request['name'], 'username' => $request['username'], 'role' => $request['role']],
            'authData' => ['users' => publicUsers($pdo), 'roles' => setting($pdo, 'roles', [])],
            'state' => $stateRow ? json_decode($stateRow['payload'], true) : ['bills' => [], 'role' => $request['role']],
            'route' => setting($pdo, 'route', []),
            'stateVersion' => $stateRow ? (int)$stateRow['version'] : 1,
            'csrfToken' => $session['csrfToken'],
        ]);
    }

    if ($action === 'session' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $user = currentUser($pdo);
        $token = (string)$_COOKIE['kbp_session'];
        $stmt = $pdo->prepare('SELECT csrf_hash,expires_at FROM kbp_sessions WHERE session_hash=?');
        $stmt->execute([hash('sha256', $token)]);
        $session = $stmt->fetch(PDO::FETCH_ASSOC);
        $csrf = $_COOKIE['kbp_csrf'] ?? '';
        if (!is_string($csrf) || !preg_match('/^[a-f0-9]{64}$/', $csrf) || !$session || !hash_equals($session['csrf_hash'], hash('sha256', $csrf))) {
            $csrf = bin2hex(random_bytes(32));
            $stmt = $pdo->prepare('UPDATE kbp_sessions SET csrf_hash=? WHERE session_hash=?');
            $stmt->execute([hash('sha256', $csrf), hash('sha256', $token)]);
            setCsrfCookie($csrf, strtotime($session['expires_at'] ?? '+12 hours'));
        }
        $stateRow = $pdo->query('SELECT payload,version FROM kbp_app_state WHERE singleton_id=1')->fetch(PDO::FETCH_ASSOC);
        respond([
            'user' => $user,
            'authData' => ['users' => publicUsers($pdo), 'roles' => setting($pdo, 'roles', [])],
            'state' => $stateRow ? json_decode($stateRow['payload'], true) : ['bills' => [], 'role' => $user['role']],
            'route' => setting($pdo, 'route', []),
            'stateVersion' => $stateRow ? (int)$stateRow['version'] : 1,
            'csrfToken' => $csrf,
        ]);
    }

    if ($action === 'logout') {
        [$user] = csrfPost($pdo);
        $token = (string)$_COOKIE['kbp_session'];
        $pdo->prepare('DELETE FROM kbp_sessions WHERE session_hash=?')->execute([hash('sha256', $token)]);
        setcookie('kbp_session', '', ['expires' => time() - 3600, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
        setcookie('kbp_csrf', '', ['expires' => time() - 3600, 'path' => '/', 'secure' => true, 'httponly' => false, 'samesite' => 'Strict']);
        respond(['ok' => true]);
    }

    if ($action === 'pending-requests' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $user = currentUser($pdo);
        requireMaster($user);
        $requests = $pdo->query("SELECT r.request_id,r.requested_at,u.name,u.username,u.role_name AS role FROM kbp_login_requests r JOIN kbp_users u ON u.id=r.user_id WHERE r.status='pending' AND r.expires_at > NOW() ORDER BY r.requested_at")->fetchAll(PDO::FETCH_ASSOC);
        respond(['requests' => $requests]);
    }

    if ($action === 'review-request') {
        [$user, $body] = csrfPost($pdo);
        requireMaster($user);
        $id = (string)($body['requestId'] ?? '');
        $decision = (string)($body['decision'] ?? '');
        if (!preg_match('/^[a-f0-9]{64}$/', $id) || !in_array($decision, ['approve', 'deny'], true)) {
            fail('Invalid approval decision.', 422);
        }
        $status = $decision === 'approve' ? 'approved' : 'denied';
        $stmt = $pdo->prepare("UPDATE kbp_login_requests SET status=?,reviewed_by=?,reviewed_at=NOW() WHERE request_id=? AND status='pending' AND expires_at > NOW()");
        $stmt->execute([$status, $user['id'], $id]);
        if ($stmt->rowCount() !== 1) {
            fail('This sign-in request is no longer pending.', 409);
        }
        respond(['ok' => true]);
    }

    if ($action === 'save-state') {
        [$user, $body] = csrfPost($pdo);
        $version = saveState($pdo, $body['state'] ?? [], isset($body['version']) ? (int)$body['version'] : null, $user);
        respond(['version' => $version]);
    }

    if ($action === 'save-route') {
        [$user, $body] = csrfPost($pdo);
        requireMaster($user);
        $route = $body['route'] ?? null;
        $roles = $body['roles'] ?? null;
        $state = $body['state'] ?? null;
        if (!is_array($route) || !is_array($roles) || !is_array($state) || !isset($route['stages']) || !is_array($route['stages']) || count($route['stages']) !== 13) {
            fail('Approval route data is invalid.', 422);
        }
        $version = saveState($pdo, $state, isset($body['version']) ? (int)$body['version'] : null, $user);
        saveSetting($pdo, 'route', $route);
        saveSetting($pdo, 'roles', $roles);
        respond(['version' => $version]);
    }

    if ($action === 'save-roles') {
        [$user, $body] = csrfPost($pdo);
        requireMaster($user);
        $roles = $body['roles'] ?? null;
        if (!is_array($roles) || count($roles) < 2 || count($roles) > 100) {
            fail('Role data is invalid.', 422);
        }
        $names = [];
        foreach ($roles as $role) {
            if (!is_array($role) || !isset($role['name']) || !is_string($role['name']) || trim($role['name']) === '') {
                fail('Role data is invalid.', 422);
            }
            $key = mb_strtolower(trim($role['name']));
            if (isset($names[$key])) {
                fail('Role names must be unique.', 422);
            }
            $names[$key] = true;
        }
        if (isset($body['deleteRole'])) {
            $stmt = $pdo->prepare('SELECT COUNT(*) FROM kbp_users WHERE role_name=?');
            $stmt->execute([(string)$body['deleteRole']]);
            if ((int)$stmt->fetchColumn() > 0) {
                fail('A role assigned to a user cannot be deleted.', 409);
            }
        }
        if (!isset($names['master user'])) {
            fail('The Master User role must remain available.', 422);
        }
        saveSetting($pdo, 'roles', $roles);
        if (isset($body['renameFrom'], $body['renameTo'])) {
            $pdo->prepare('UPDATE kbp_users SET role_name=? WHERE role_name=?')->execute([(string)$body['renameTo'], (string)$body['renameFrom']]);
        }
        respond(['roles' => $roles, 'users' => publicUsers($pdo)]);
    }

    if ($action === 'save-user') {
        [$master, $body] = csrfPost($pdo);
        requireMaster($master);
        $id = trim((string)($body['id'] ?? ''));
        $name = normalizedName($body['name'] ?? '', 120);
        $username = strtolower(normalizedName($body['username'] ?? '', 80));
        $role = normalizedName($body['role'] ?? '', 80);
        $password = (string)($body['password'] ?? '');
        if (!preg_match('/^[a-z0-9._-]{3,80}$/', $username)) {
            fail('User ID must be 3–80 characters and use letters, numbers, dots, underscores or hyphens.', 422);
        }
        $roles = setting($pdo, 'roles', []);
        if (!is_array($roles) || !in_array($role, array_column($roles, 'name'), true)) {
            fail('Choose an available role.', 422);
        }
        if ($id === '' && strlen($password) < 12) {
            fail('Use a password of at least 12 characters.', 422);
        }
        if ($password !== '' && strlen($password) < 12) {
            fail('Use a password of at least 12 characters.', 422);
        }
        try {
            if ($id === '') {
                $id = bin2hex(random_bytes(16));
                $stmt = $pdo->prepare('INSERT INTO kbp_users(id,name,username,role_name,password_hash) VALUES(?,?,?,?,?)');
                $stmt->execute([$id, $name, $username, $role, password_hash($password, PASSWORD_DEFAULT)]);
            } else {
                $stmt = $pdo->prepare('SELECT role_name FROM kbp_users WHERE id=? AND active=1');
                $stmt->execute([$id]);
                $oldRole = $stmt->fetchColumn();
                if ($oldRole === false) {
                    fail('User account was not found.', 404);
                }
                if ($oldRole === 'Master User' && $role !== 'Master User' && (int)$pdo->query("SELECT COUNT(*) FROM kbp_users WHERE role_name='Master User' AND active=1")->fetchColumn() <= 1) {
                    fail('At least one Master User account must remain.', 409);
                }
                if ($password !== '') {
                    $stmt = $pdo->prepare('UPDATE kbp_users SET name=?,username=?,role_name=?,password_hash=? WHERE id=?');
                    $stmt->execute([$name, $username, $role, password_hash($password, PASSWORD_DEFAULT), $id]);
                } else {
                    $stmt = $pdo->prepare('UPDATE kbp_users SET name=?,username=?,role_name=? WHERE id=?');
                    $stmt->execute([$name, $username, $role, $id]);
                }
                $currentSession = hash('sha256', (string)($_COOKIE['kbp_session'] ?? ''));
                $pdo->prepare('DELETE FROM kbp_sessions WHERE user_id=? AND session_hash<>?')->execute([$id, $currentSession]);
                $pdo->prepare("UPDATE kbp_login_requests SET status='denied' WHERE user_id=? AND status='pending'")->execute([$id]);
            }
        } catch (PDOException $error) {
            if ((string)$error->getCode() === '23000') {
                fail('That user ID is already in use.', 409);
            }
            throw $error;
        }
        respond(['users' => publicUsers($pdo), 'savedId' => $id]);
    }

    if ($action === 'delete-user') {
        [$master, $body] = csrfPost($pdo);
        requireMaster($master);
        $id = (string)($body['id'] ?? '');
        if ($id === '' || $id === $master['id']) {
            fail('You cannot delete the account currently signed in.', 422);
        }
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT role_name FROM kbp_users WHERE id=? FOR UPDATE');
        $stmt->execute([$id]);
        $role = $stmt->fetchColumn();
        if ($role === false) {
            $pdo->rollBack();
            fail('User account was not found.', 404);
        }
        if ($role === 'Master User' && (int)$pdo->query("SELECT COUNT(*) FROM kbp_users WHERE role_name='Master User' AND active=1")->fetchColumn() <= 1) {
            $pdo->rollBack();
            fail('At least one Master User account must remain.', 409);
        }
        $pdo->prepare('DELETE FROM kbp_users WHERE id=?')->execute([$id]);
        $pdo->commit();
        respond(['users' => publicUsers($pdo)]);
    }

    if ($action === 'upload-document') {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            fail('Method not allowed.', 405);
        }
        $user = currentUser($pdo, true);
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            fail('The uploaded file could not be received.', 422);
        }
        $file = $_FILES['file'];
        $name = basename((string)$file['name']);
        $size = (int)$file['size'];
        $allowed = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt', 'jpg', 'jpeg', 'png'];
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if ($size < 1 || $size > 15 * 1024 * 1024 || !in_array($ext, $allowed, true) || !is_uploaded_file($file['tmp_name'])) {
            fail('Unsupported file or file exceeds the 15 MB limit.', 422);
        }
        $content = file_get_contents($file['tmp_name']);
        if ($content === false) {
            fail('The uploaded file could not be read.', 500);
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']) ?: 'application/octet-stream';
        $safeName = preg_replace('/[^a-zA-Z0-9._ -]/', '_', $name);
        $id = (string)($_POST['id'] ?? '');
        if (!preg_match('/^[a-f0-9-]{16,64}$/i', $id)) {
            fail('Invalid document identifier.', 422);
        }
        $billId = normalizedName($_POST['billId'] ?? '', 120);
        $stateRow = $pdo->query('SELECT payload FROM kbp_app_state WHERE singleton_id=1')->fetch(PDO::FETCH_ASSOC);
        $storedState = $stateRow ? json_decode($stateRow['payload'], true) : [];
        $bill = null;
        foreach ($storedState['bills'] ?? [] as $candidate) {
            if (($candidate['id'] ?? null) === $billId) {
                $bill = $candidate;
                break;
            }
        }
        if (!$bill) {
            fail('Bill record was not found.', 404);
        }
        if ($user['role'] !== 'Master User') {
            $roleStage = null;
            foreach (setting($pdo, 'roles', []) as $role) {
                if (($role['name'] ?? null) === $user['role']) {
                    $roleStage = $role['stage'] ?? null;
                    break;
                }
            }
            if (!is_int($roleStage) || (int)($bill['stage'] ?? -1) !== $roleStage) {
                fail('This bill is not assigned to your workflow stage.', 403);
            }
            if (!empty($_POST['requiredDocumentId'])) {
                fail('Only a Master User can upload checklist documents.', 403);
            }
        }
        $metadata = [
            'id' => $id,
            'name' => $safeName,
            'size' => $size,
            'type' => $mime,
            'uploadedBy' => $user['name'],
            'uploadedByRole' => $user['role'],
            'uploadedAt' => gmdate('c'),
        ];
        $extra = ['billId' => $billId, 'requiredDocumentId' => (string)($_POST['requiredDocumentId'] ?? '')];
        $stmt = $pdo->prepare('INSERT INTO kbp_documents(id,bill_id,filename,mime_type,file_size,file_data,metadata,uploaded_by) VALUES(?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE bill_id=VALUES(bill_id),filename=VALUES(filename),mime_type=VALUES(mime_type),file_size=VALUES(file_size),file_data=VALUES(file_data),metadata=VALUES(metadata),uploaded_by=VALUES(uploaded_by)');
        $stmt->execute([$id, $billId, $safeName, $mime, $size, $content, jsonValue(array_merge($metadata, $extra)), $user['id']]);
        respond(['metadata' => $metadata]);
    }

    if ($action === 'download-document' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        currentUser($pdo);
        $id = (string)($_GET['id'] ?? '');
        $stmt = $pdo->prepare('SELECT filename,mime_type,file_size,file_data,metadata FROM kbp_documents WHERE id=?');
        $stmt->execute([$id]);
        $file = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$file) {
            fail('The stored file could not be found.', 404);
        }
        header('Content-Type: ' . $file['mime_type']);
        header('Content-Length: ' . $file['file_size']);
        header('Content-Disposition: attachment; filename="' . addcslashes($file['filename'], '"\\') . '"');
        header('X-Document-Metadata: ' . base64_encode($file['metadata']));
        echo $file['file_data'];
        exit;
    }

    if ($action === 'delete-document') {
        [$user, $body] = csrfPost($pdo);
        $id = (string)($body['id'] ?? '');
        if ($user['role'] !== 'Master User') {
            $stmt = $pdo->prepare('DELETE FROM kbp_documents WHERE id=? AND uploaded_by=?');
            $stmt->execute([$id, $user['id']]);
        } else {
            $pdo->prepare('DELETE FROM kbp_documents WHERE id=?')->execute([$id]);
        }
        respond(['ok' => true]);
    }

    fail('Unknown API action.', 404);
} catch (Throwable $error) {
    error_log('KBP API failure: ' . $error->getMessage());
    fail('The server could not complete this request.', 500);
}
