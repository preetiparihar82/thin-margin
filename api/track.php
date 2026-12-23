<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false]);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    echo json_encode(['ok' => false]);
    exit;
}

$type = isset($data['type']) ? (string)$data['type'] : 'pageview';
$page = isset($data['page']) ? basename((string)$data['page']) : 'index.html';
if ($page === '' || $page === '/') {
    $page = 'index.html';
}
$label = isset($data['label']) ? strip_tags(trim((string)$data['label'])) : '';

$dataDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
$analyticsFile = $dataDir . DIRECTORY_SEPARATOR . 'analytics.json';
$analytics = file_exists($analyticsFile) ? json_decode(file_get_contents($analyticsFile), true) : [];
if (!is_array($analytics)) {
    $analytics = [];
}

$today = date('Y-m-d');
if (!isset($analytics['dailyReach']) || !is_array($analytics['dailyReach'])) {
    $analytics['dailyReach'] = [];
}
if (!isset($analytics['dailyReach'][$today])) {
    $analytics['dailyReach'][$today] = ['views' => 0, 'clicks' => 0, 'leads' => 0];
}

if ($type === 'cta_click') {
    $analytics['totalCtaClicks'] = (int)($analytics['totalCtaClicks'] ?? 0) + 1;
    $analytics['dailyReach'][$today]['clicks'] = (int)($analytics['dailyReach'][$today]['clicks'] ?? 0) + 1;
    if ($label !== '') {
        if (!isset($analytics['ctaClicks']) || !is_array($analytics['ctaClicks'])) {
            $analytics['ctaClicks'] = [];
        }
        $analytics['ctaClicks'][$label] = (int)($analytics['ctaClicks'][$label] ?? 0) + 1;
    }
} else {
    $analytics['totalPageViews'] = (int)($analytics['totalPageViews'] ?? 0) + 1;
    $analytics['dailyReach'][$today]['views'] = (int)($analytics['dailyReach'][$today]['views'] ?? 0) + 1;
    if (!isset($analytics['pages']) || !is_array($analytics['pages'])) {
        $analytics['pages'] = [];
    }
    $analytics['pages'][$page] = (int)($analytics['pages'][$page] ?? 0) + 1;
}

// Keep last 30 days of dailyReach
if (count($analytics['dailyReach']) > 30) {
    ksort($analytics['dailyReach']);
    $analytics['dailyReach'] = array_slice($analytics['dailyReach'], -30, 30, true);
}

$analytics['lastUpdated'] = date('c');
file_put_contents($analyticsFile, json_encode($analytics, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);

echo json_encode(['ok' => true]);
