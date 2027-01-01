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

if (!empty($data['_gotcha']) || !empty($data['website_hp'])) {
    echo json_encode(['success' => true, 'mailSent' => true, 'message' => 'Thank you!']);
    exit;
}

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
    'Content-Type: text/html; charset=UTF-8',
    "From: $brandName Website <$recipient>",
    "Reply-To: $name <$email>",
    'X-Mailer: PHP/' . phpversion()
];

/**
 * Send HTML email via authenticated SMTP (STARTTLS on 587 or SSL on 465) if configured in data/mail-config.json.
 */
$sendSmtpMail = function ($cfg, $to, $fromEmail, $fromName, $replyTo, $subj, $html) {
    $host = trim((string)($cfg['host'] ?? ''));
    $port = (int)($cfg['port'] ?? 587);
    $user = trim((string)($cfg['username'] ?? ''));
    $pass = (string)($cfg['password'] ?? '');
    $enc  = strtolower(trim((string)($cfg['encryption'] ?? 'tls')));
    if ($host === '' || $user === '' || $pass === '') return false;

    $remote = ($enc === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $fp = @stream_socket_client($remote, $errno, $errstr, 10);
    if (!$fp) return false;
    stream_set_timeout($fp, 10);

    $read = function () use ($fp) {
        $out = '';
        while (($line = fgets($fp, 515)) !== false) {
            $out .= $line;
            if (isset($line[3]) && $line[3] === ' ') break;
        }
        return $out;
    };
    $cmd = function ($c, $expect) use ($fp, $read) {
        fwrite($fp, $c . "\r\n");
        $resp = $read();
        return strpos($resp, (string)$expect) === 0;
    };

    $read();
    $serverName = $_SERVER['SERVER_NAME'] ?? 'thinmargin.in';
    if (!$cmd("EHLO $serverName", 250)) { fclose($fp); return false; }
    if ($enc === 'tls') {
        if (!$cmd("STARTTLS", 220)) { fclose($fp); return false; }
        if (!@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) { fclose($fp); return false; }
        if (!$cmd("EHLO $serverName", 250)) { fclose($fp); return false; }
    }
    if (!$cmd("AUTH LOGIN", 334)) { fclose($fp); return false; }
    if (!$cmd(base64_encode($user), 334)) { fclose($fp); return false; }
    if (!$cmd(base64_encode($pass), 235)) { fclose($fp); return false; }
    if (!$cmd("MAIL FROM:<$user>", 250)) { fclose($fp); return false; }
    if (!$cmd("RCPT TO:<$to>", 250)) { fclose($fp); return false; }
    if (!$cmd("DATA", 354)) { fclose($fp); return false; }

    $msgHeaders = [
        "Date: " . date('r'),
        "From: $fromName <$user>",
        "Reply-To: $replyTo",
        "To: <$to>",
        "Subject: =?UTF-8?B?" . base64_encode($subj) . "?=",
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=UTF-8"
    ];
    fwrite($fp, implode("\r\n", $msgHeaders) . "\r\n\r\n" . $html . "\r\n.\r\n");
    $ok = strpos($read(), '250') === 0;
    fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $ok;
};

$mailConfigFile = $dataDir . DIRECTORY_SEPARATOR . 'mail-config.json';
$mailConfig = file_exists($mailConfigFile) ? json_decode(file_get_contents($mailConfigFile), true) : [];
$mailSent = false;
$mailMethod = 'none';

if (is_array($mailConfig) && !empty($mailConfig['enabled'])) {
    $mailSent = $sendSmtpMail($mailConfig, $recipient, $recipient, "$brandName Website", "$name <$email>", $subject, $htmlBody);
    if ($mailSent) $mailMethod = 'smtp';
}

if (!$mailSent) {
    $mailSent = @mail($recipient, $subject, $htmlBody, implode("\r\n", $headers), "-f$recipient");
    if ($mailSent) $mailMethod = 'php_mail';
}

// Customer acknowledgement email (delivered when SMTP or PHP mail() is active)
$ackSent = false;
if ($mailSent && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $ackSubject = "We received your $formType — $brandName";
    $ackBody = "<!DOCTYPE html><html><body style=\"font-family:Arial,sans-serif;background:#f8fafc;padding:24px;\"><div style=\"max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;padding:24px;border:1px solid #e2e8f0;\"><h2 style=\"margin:0 0 12px;color:#0f172a;font-size:18px;\">Thank you for contacting $brandName</h2><p style=\"color:#334155;font-size:14px;line-height:1.6;\">Dear " . $esc($name) . ",</p><p style=\"color:#334155;font-size:14px;line-height:1.6;\">We have received your <strong>" . $esc($formType) . "</strong> and our operations team will reach out within 24 hours.</p><p style=\"color:#64748b;font-size:13px;margin-top:18px;\">Thin Margin Operations Desk &bull; <a href=\"mailto:info@thinmargin.in\">info@thinmargin.in</a> &bull; +91 95580 35477</p></div></body></html>";
    if ($mailMethod === 'smtp' && is_array($mailConfig)) {
        $ackSent = $sendSmtpMail($mailConfig, $email, $recipient, $brandName, $recipient, $ackSubject, $ackBody);
    } else {
        $ackHeaders = ['MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', "From: $brandName <$recipient>", "Reply-To: $recipient"];
        $ackSent = @mail($email, $ackSubject, $ackBody, implode("\r\n", $ackHeaders), "-f$recipient");
    }
}

echo json_encode([
    'success' => true,
    'leadId' => $lead['id'],
    'mailSent' => (bool)$mailSent,
    'ackSent' => (bool)$ackSent,
    'mailMethod' => $mailMethod,
    'recipient' => $recipient,
    'message' => 'Thank you! Your details have been received and forwarded to our operations team.'
]);
