<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$clean = function ($key, $default = '') use ($data) {
    $val = isset($data[$key]) ? trim((string)$data[$key]) : $default;
    return strip_tags($val);
};

$formType = $clean('form_type') ?: $clean('formType', 'Enquiry');
$name = $clean('name') ?: $clean('full_name');
$email = filter_var($clean('email') ?: $clean('email_id'), FILTER_SANITIZE_EMAIL);
$phone = $clean('phone') ?: ($clean('phone_number') ?: $clean('mobile_number'));
$company = $clean('company_name') ?: $clean('company');
$serviceTopic = $clean('service_enquiry') ?: ($clean('serviceTopic') ?: ($clean('service') ?: $clean('enquiry')));
$meetingDate = $clean('meeting_date') ?: $clean('preferred_date');
$meetingTime = $clean('meeting_time') ?: $clean('preferred_time');
$message = $clean('message') ?: $clean('query_points');
$pageUrl = $clean('page_url', '');

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Please provide valid name, email, and phone number.']);
    exit;
}

$dataDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$configFile = $dataDir . DIRECTORY_SEPARATOR . 'site-config.json';
$config = file_exists($configFile) ? json_decode(file_get_contents($configFile), true) : [];
$recipient = !empty($config['leadRecipientEmail']) ? $config['leadRecipientEmail'] : 'info@thinmargin.in';
$brandName = !empty($config['brandName']) ? $config['brandName'] : 'Thin Margin';

$lead = [
    'id' => 'lead-' . date('YmdHis') . '-' . substr(bin2hex(random_bytes(3)), 0, 6),
    'formType' => $formType,
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'company' => $company,
    'serviceTopic' => $serviceTopic,
    'meetingDate' => $meetingDate,
    'meetingTime' => $meetingTime,
    'message' => $message,
    'pageUrl' => $pageUrl,
    'status' => 'New',
    'createdAt' => date('c')
];

$leadsFile = $dataDir . DIRECTORY_SEPARATOR . 'leads.json';
$leads = file_exists($leadsFile) ? json_decode(file_get_contents($leadsFile), true) : [];
if (!is_array($leads)) {
    $leads = [];
}
array_unshift($leads, $lead);
file_put_contents($leadsFile, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);

$analyticsFile = $dataDir . DIRECTORY_SEPARATOR . 'analytics.json';
$analytics = file_exists($analyticsFile) ? json_decode(file_get_contents($analyticsFile), true) : [];
if (!is_array($analytics)) {
    $analytics = [];
}
$analytics['totalFormSubmissions'] = (int)($analytics['totalFormSubmissions'] ?? 0) + 1;
$today = date('Y-m-d');
if (!isset($analytics['dailyReach']) || !is_array($analytics['dailyReach'])) {
    $analytics['dailyReach'] = [];
}
if (!isset($analytics['dailyReach'][$today])) {
    $analytics['dailyReach'][$today] = ['views' => 0, 'clicks' => 0, 'leads' => 0];
}
$analytics['dailyReach'][$today]['leads'] = (int)($analytics['dailyReach'][$today]['leads'] ?? 0) + 1;
$analytics['lastUpdated'] = date('c');
file_put_contents($analyticsFile, json_encode($analytics, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);

// Send formatted HTML email to configured recipient
$subject = "[$brandName Lead] $formType - $name" . ($serviceTopic ? " ($serviceTopic)" : '');
$esc = function ($v) {
    return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
};

$rows = [
    ['Submission Type', $formType],
    ['Full Name', $name],
    ['Email', $email],
    ['Phone / Mobile', $phone],
    ['Company', $company ?: '—'],
    ['Service / Topic', $serviceTopic ?: '—'],
    ['Preferred Date', $meetingDate ?: '—'],
    ['Preferred Time Slot', $meetingTime ?: '—'],
    ['Message / Query Points', nl2br($esc($message ?: '—'))],
    ['Source Page', $pageUrl ?: 'Website'],
    ['Submitted At', date('d M Y, h:i A')]
];

$rowsHtml = '';
foreach ($rows as [$label, $val]) {
    $display = $label === 'Message / Query Points' ? $val : $esc($val);
    $rowsHtml .= "<tr><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#334155;width:190px;vertical-align:top;\">$label</td><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;\">$display</td></tr>";
}

$htmlBody = "<!DOCTYPE html><html><body style=\"font-family:Arial,sans-serif;background:#f8fafc;padding:24px;\"><div style=\"max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;\"><div style=\"background:#0f172a;padding:20px 24px;color:#ffffff;\"><h2 style=\"margin:0;font-size:18px;\">$brandName — New $formType</h2></div><table style=\"width:100%;border-collapse:collapse;font-size:14px;\">$rowsHtml</table></div></body></html>";

$headers = [
    'MIME-Version: 1.0',
    'Content-type: text/html; charset=UTF-8',
    "From: $brandName Website <info@thinmargin.in>",
    "Reply-To: $name <$email>"
];

$mailSent = @mail($recipient, $subject, $htmlBody, implode("\r\n", $headers));

echo json_encode([
    'success' => true,
    'leadId' => $lead['id'],
    'mailSent' => (bool)$mailSent,
    'message' => 'Thank you! Your details have been received and forwarded to our operations team.'
]);
