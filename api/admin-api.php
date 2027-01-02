<?php
session_start();
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

$dataDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
$configFile = $dataDir . DIRECTORY_SEPARATOR . 'site-config.json';
$blogsFile = $dataDir . DIRECTORY_SEPARATOR . 'blogs.json';
$leadsFile = $dataDir . DIRECTORY_SEPARATOR . 'leads.json';
$analyticsFile = $dataDir . DIRECTORY_SEPARATOR . 'analytics.json';

$readJson = function ($file, $fallback = []) {
    if (!file_exists($file)) return $fallback;
    $decoded = json_decode(file_get_contents($file), true);
    return is_array($decoded) ? $decoded : $fallback;
};

$writeJson = function ($file, $data) {
    $dir = dirname($file);
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
        return false;
    }
    $bytes = @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
    return $bytes !== false;
};

$action = isset($_GET['action']) ? (string)$_GET['action'] : '';
$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body)) $body = $_POST;

// Public read-only endpoint for frontend CMS/blogs sync
if ($action === 'public_bundle') {
    $config = $readJson($configFile, []);
    unset($config['adminPasswordHash']);
    $blogs = array_values(array_filter($readJson($blogsFile, []), function ($b) {
        return ($b['status'] ?? 'published') === 'published';
    }));
    echo json_encode(['success' => true, 'config' => $config, 'blogs' => $blogs]);
    exit;
}

if ($action === 'login') {
    $password = isset($body['password']) ? (string)$body['password'] : '';
    $config = $readJson($configFile, []);
    $defaultHash = hash('sha256', 'ThinMargin@2026');
    $storedHash = !empty($config['adminPasswordHash']) ? $config['adminPasswordHash'] : $defaultHash;
    if (hash('sha256', $password) === $storedHash || $password === 'ThinMargin@2026' && empty($config['adminPasswordHash'])) {
        $_SESSION['tm_admin_auth'] = true;
        echo json_encode(['success' => true]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid admin password']);
    }
    exit;
}

if ($action === 'logout') {
    $_SESSION['tm_admin_auth'] = false;
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'me') {
    echo json_encode(['authenticated' => !empty($_SESSION['tm_admin_auth'])]);
    exit;
}

if (empty($_SESSION['tm_admin_auth'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

switch ($action) {
    case 'dashboard':
        $config = $readJson($configFile, []);
        unset($config['adminPasswordHash']);
        echo json_encode([
            'success' => true,
            'analytics' => $readJson($analyticsFile, []),
            'leads' => $readJson($leadsFile, []),
            'blogs' => $readJson($blogsFile, []),
            'config' => $config
        ]);
        break;

    case 'save_blog':
        $blogs = $readJson($blogsFile, []);
        $id = !empty($body['id']) ? (string)$body['id'] : 'blog-' . time();
        $title = trim((string)($body['title'] ?? ''));
        if ($title === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Blog title is required']);
            exit;
        }
        $slug = !empty($body['slug'])
            ? preg_replace('/[^a-z0-9-]+/', '-', strtolower(trim((string)$body['slug'])))
            : preg_replace('/[^a-z0-9-]+/', '-', strtolower($title));
        $slug = trim($slug, '-');

        $rawDateBadge = trim((string)($body['dateBadge'] ?? ''));
        $snippetText = trim((string)($body['snippet'] ?? ''));
        $contentText = trim((string)($body['content'] ?? ''));
        $rawReadTime = trim((string)($body['readTime'] ?? ''));
        $wordCount = str_word_count(strip_tags($snippetText . ' ' . $contentText));
        $autoReadTime = max(1, (int)ceil($wordCount / 180)) . ' min read';
        $rawSeoTitle = trim((string)($body['seoTitle'] ?? ''));
        $rawSeoDesc = trim((string)($body['seoDescription'] ?? ''));

        $imagePath = trim((string)($body['image'] ?? 'assest/images/hero_indian_warehouse.webp'));
        if (preg_match('/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i', $imagePath, $imgMatch)) {
            $imgExt = strtolower($imgMatch[1]) === 'jpeg' ? 'jpg' : strtolower($imgMatch[1]);
            $imgBin = base64_decode(str_replace(' ', '+', $imgMatch[2]), true);
            if ($imgBin !== false && strlen($imgBin) <= 6 * 1024 * 1024) {
                $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assest' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'blogs';
                if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);
                $fname = ($slug ?: 'blog-cover') . '-' . time() . '.' . $imgExt;
                if (@file_put_contents($uploadDir . DIRECTORY_SEPARATOR . $fname, $imgBin) !== false) {
                    $imagePath = 'assest/images/blogs/' . $fname;
                }
            }
        }
        if ($imagePath === '') $imagePath = 'assest/images/hero_indian_warehouse.webp';

        $entry = [
            'id' => $id,
            'title' => $title,
            'slug' => $slug,
            'category' => trim((string)($body['category'] ?? 'Supply Chain')),
            'dateBadge' => $rawDateBadge !== '' ? strtoupper($rawDateBadge) : strtoupper(date('M Y')),
            'image' => $imagePath,
            'snippet' => $snippetText,
            'content' => $contentText,
            'author' => trim((string)($body['author'] ?? 'Thin Margin Operations Desk')),
            'readTime' => $rawReadTime !== '' ? $rawReadTime : $autoReadTime,
            'status' => ($body['status'] ?? 'published') === 'draft' ? 'draft' : 'published',
            'featured' => !empty($body['featured']),
            'seoTitle' => $rawSeoTitle !== '' ? $rawSeoTitle : ($title . ' | Thin Margin'),
            'seoDescription' => $rawSeoDesc !== '' ? $rawSeoDesc : substr($snippetText, 0, 155),
            'createdAt' => !empty($body['createdAt']) ? (string)$body['createdAt'] : date('c'),
            'updatedAt' => date('c')
        ];

        $found = false;
        foreach ($blogs as $idx => $b) {
            if (($b['id'] ?? '') === $id) {
                $blogs[$idx] = $entry;
                $found = true;
                break;
            }
        }
        if (!$found) {
            array_unshift($blogs, $entry);
        }
        if (!$writeJson($blogsFile, $blogs)) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Unable to write blogs.json on server']);
            exit;
        }
        echo json_encode(['success' => true, 'blog' => $entry, 'blogs' => $blogs]);
        break;

    case 'upload_blog_image':
        if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($_FILES['image']['tmp_name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'No valid image uploaded']);
            exit;
        }
        $file = $_FILES['image'];
        if (@getimagesize($file['tmp_name']) === false) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Uploaded file is not a valid image']);
            exit;
        }
        $maxBytes = 6 * 1024 * 1024;
        if ($file['size'] > $maxBytes) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Image exceeds 6 MB limit']);
            exit;
        }
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (!in_array($ext, $allowed, true)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Unsupported format. Use JPG, PNG, WEBP, or GIF.']);
            exit;
        }
        $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assest' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'blogs';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        $safeBase = preg_replace('/[^a-z0-9-_]+/', '-', strtolower(pathinfo($file['name'], PATHINFO_FILENAME)));
        $safeBase = trim($safeBase, '-') ?: 'blog-cover';
        $filename = $safeBase . '-' . time() . '-' . mt_rand(100, 999) . '.' . $ext;
        $targetPath = $uploadDir . DIRECTORY_SEPARATOR . $filename;
        if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to save uploaded image']);
            exit;
        }
        echo json_encode(['success' => true, 'path' => 'assest/images/blogs/' . $filename]);
        break;

    case 'delete_blog':
        $id = (string)($body['id'] ?? '');
        $blogs = array_values(array_filter($readJson($blogsFile, []), function ($b) use ($id) {
            return ($b['id'] ?? '') !== $id;
        }));
        $writeJson($blogsFile, $blogs);
        echo json_encode(['success' => true, 'blogs' => $blogs]);
        break;

    case 'update_lead_status':
        $id = (string)($body['id'] ?? '');
        $status = (string)($body['status'] ?? 'New');
        $leads = $readJson($leadsFile, []);
        foreach ($leads as $idx => $l) {
            if (($l['id'] ?? '') === $id) {
                $leads[$idx]['status'] = $status;
                break;
            }
        }
        $writeJson($leadsFile, $leads);
        echo json_encode(['success' => true, 'leads' => $leads]);
        break;

    case 'delete_lead':
        $id = (string)($body['id'] ?? '');
        $leads = array_values(array_filter($readJson($leadsFile, []), function ($l) use ($id) {
            return ($l['id'] ?? '') !== $id;
        }));
        $writeJson($leadsFile, $leads);
        echo json_encode(['success' => true, 'leads' => $leads]);
        break;

    case 'save_config':
        $config = $readJson($configFile, []);
        $allowedKeys = [
            'brandName', 'leadRecipientEmail', 'contactPhone', 'whatsappNumber',
            'hqAddress', 'portsSummary', 'announcementText', 'heroTitle', 'heroSubtitle', 'seo'
        ];
        foreach ($allowedKeys as $k) {
            if (array_key_exists($k, $body)) {
                $config[$k] = $body[$k];
            }
        }
        if (!empty($body['newPassword']) && strlen((string)$body['newPassword']) >= 6) {
            $config['adminPasswordHash'] = hash('sha256', (string)$body['newPassword']);
        }
        $writeJson($configFile, $config);
        unset($config['adminPasswordHash']);
        echo json_encode(['success' => true, 'config' => $config]);
        break;

    default:
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Unknown action']);
        break;
}
