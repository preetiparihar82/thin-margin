<?php
date_default_timezone_set('Asia/Kolkata');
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
    ['Submitted At', date('d M Y, h:i A') . ' IST']
];

$rowsHtml = '';
foreach ($rows as [$label, $val]) {
    $display = $label === 'Message / Query Points' ? $val : $esc($val);
    $rowsHtml .= "<tr><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#334155;width:190px;vertical-align:top;\">$label</td><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;\">$display</td></tr>";
}

$htmlBody = "<!DOCTYPE html><html><body style=\"font-family:Arial,sans-serif;background:#f8fafc;padding:24px;\"><div style=\"max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;\"><div style=\"background:#0f172a;padding:20px 24px;color:#ffffff;\"><h2 style=\"margin:0;font-size:18px;\">$brandName — New $formType</h2></div><table style=\"width:100%;border-collapse:collapse;font-size:14px;\">$rowsHtml</table></div></body></html>";

require_once __DIR__ . '/phpmailer/Exception.php';
require_once __DIR__ . '/phpmailer/PHPMailer.php';
require_once __DIR__ . '/phpmailer/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailerException;

$mailConfigFile = $dataDir . DIRECTORY_SEPARATOR . 'mail-config.json';
$mailConfig = file_exists($mailConfigFile) ? json_decode(file_get_contents($mailConfigFile), true) : [];
if ((!is_array($mailConfig) || empty($mailConfig['enabled'])) && getenv('TM_SMTP_PASS')) {
    $mailConfig = [
        'enabled'    => true,
        'host'       => getenv('TM_SMTP_HOST') ?: 'smtp.hostinger.com',
        'port'       => (int)(getenv('TM_SMTP_PORT') ?: 465),
        'encryption' => getenv('TM_SMTP_ENCRYPTION') ?: 'ssl',
        'username'   => getenv('TM_SMTP_USER') ?: $recipient,
        'password'   => getenv('TM_SMTP_PASS')
    ];
}

/**
 * Send HTML email using PHPMailer (authenticated SMTP when configured in data/mail-config.json, else PHP mail()).
 */
$sendViaPhpMailer = function ($to, $toName, $replyToEmail, $replyToName, $subj, $html) use ($mailConfig, $recipient, $brandName) {
    $mail = new PHPMailer(true);
    try {
        $mail->CharSet = 'UTF-8';
        $mail->isHTML(true);
        $useSmtp = is_array($mailConfig)
            && !empty($mailConfig['enabled'])
            && !empty($mailConfig['host'])
            && !empty($mailConfig['username'])
            && !empty($mailConfig['password']);

        if ($useSmtp) {
            $mail->isSMTP();
            $mail->Host       = trim((string)$mailConfig['host']);
            $mail->SMTPAuth   = true;
            $mail->Username   = trim((string)$mailConfig['username']);
            $mail->Password   = (string)$mailConfig['password'];
            $enc = strtolower(trim((string)($mailConfig['encryption'] ?? 'ssl')));
            $mail->SMTPSecure = $enc === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
            $mail->Port       = (int)($mailConfig['port'] ?? ($enc === 'tls' ? 587 : 465));
            $mail->Timeout    = 8;
            $fromAddr = $mail->Username;
        } else {
            $mail->isMail();
            $fromAddr = $recipient;
        }

        $mail->setFrom($fromAddr, "$brandName Website");
        $mail->Sender = $fromAddr;
        $mail->addAddress($to, $toName);
        if ($replyToEmail && filter_var($replyToEmail, FILTER_VALIDATE_EMAIL)) {
            $mail->addReplyTo($replyToEmail, $replyToName ?: $replyToEmail);
        }
        $mail->Subject = $subj;
        $mail->Body    = $html;
        $mail->AltBody = trim(strip_tags(str_replace(['<br>', '<br/>', '</tr>'], ["\n", "\n", "\n"], $html)));
        $mail->send();
        return ['sent' => true, 'method' => $useSmtp ? 'phpmailer_smtp' : 'phpmailer_mail', 'error' => ''];
    } catch (MailerException $e) {
        if (!empty($useSmtp)) {
            try {
                $fallback = new PHPMailer(true);
                $fallback->CharSet = 'UTF-8';
                $fallback->isHTML(true);
                $fallback->isMail();
                $fallback->setFrom($recipient, "$brandName Website");
                $fallback->Sender = $recipient;
                $fallback->addAddress($to, $toName);
                if ($replyToEmail && filter_var($replyToEmail, FILTER_VALIDATE_EMAIL)) {
                    $fallback->addReplyTo($replyToEmail, $replyToName ?: $replyToEmail);
                }
                $fallback->Subject = $subj;
                $fallback->Body    = $html;
                $fallback->AltBody = trim(strip_tags(str_replace(['<br>', '<br/>', '</tr>'], ["\n", "\n", "\n"], $html)));
                $fallback->send();
                return ['sent' => true, 'method' => 'phpmailer_mail_fallback', 'error' => ''];
            } catch (MailerException $e2) {}
        }
        return ['sent' => false, 'method' => 'none', 'error' => $mail->ErrorInfo ?: $e->getMessage()];
    }
};

$primaryResult = $sendViaPhpMailer($recipient, $brandName, $email, $name, $subject, $htmlBody);
$mailSent = $primaryResult['sent'];
$mailMethod = $primaryResult['method'];

// Customer acknowledgement email via PHPMailer
$ackSent = false;
if ($mailSent && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $ackSubject = "We received your $formType — $brandName";
    $submittedAtIst = date('d M Y, h:i A') . ' IST';
    $ackBody = "<!DOCTYPE html><html><body style=\"margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;\">"
        . "<div style=\"max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.06);\">"
        . "<div style=\"background:#0f172a;padding:22px 26px;border-bottom:4px solid #e5192a;\">"
        . "<div style=\"font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#f87171;margin-bottom:4px;\">$brandName</div>"
        . "<h2 style=\"margin:0;color:#ffffff;font-size:20px;line-height:1.3;\">Thank you for contacting $brandName</h2>"
        . "</div>"
        . "<div style=\"padding:26px;\">"
        . "<p style=\"margin:0 0 14px;color:#0f172a;font-size:15px;line-height:1.6;\">Dear <strong>" . $esc($name) . "</strong>,</p>"
        . "<p style=\"margin:0 0 18px;color:#334155;font-size:14.5px;line-height:1.65;\">We have received your <strong>" . $esc($formType) . "</strong> and our operations team will review your requirements and reach out within 24 hours.</p>"
        . "<table style=\"width:100%;border-collapse:collapse;margin:0 0 22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:13.5px;\">"
        . "<tr><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;width:155px;\">Submission Type</td><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;\">" . $esc($formType) . "</td></tr>"
        . "<tr><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;\">Service / Topic</td><td style=\"padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;\">" . $esc($serviceTopic ?: 'General Enquiry') . "</td></tr>"
        . "<tr><td style=\"padding:10px 14px;color:#475569;font-weight:700;\">Submitted At</td><td style=\"padding:10px 14px;color:#0f172a;\">" . $esc($submittedAtIst) . "</td></tr>"
        . "</table>"
        . "<div style=\"padding:16px 18px;background:#f8fafc;border-left:4px solid #e5192a;border-radius:6px;font-size:13.5px;line-height:1.75;color:#334155;\">"
        . "<div style=\"font-weight:700;color:#0f172a;\">Thin Margin Operations Desk</div>"
        . "<div><a href=\"mailto:info@thinmargin.in\" style=\"color:#e5192a;text-decoration:none;font-weight:600;\">info@thinmargin.in</a></div>"
        . "<div style=\"color:#0f172a;font-weight:600;\">+91 99188 94477 / +91 8094002666</div>"
        . "</div>"
        . "</div>"
        . "</div>"
        . "</body></html>";
    $ackResult = $sendViaPhpMailer($email, $name, $recipient, $brandName, $ackSubject, $ackBody);
    $ackSent = $ackResult['sent'];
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
