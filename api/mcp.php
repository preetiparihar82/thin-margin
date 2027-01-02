<?php
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$services = [
    ['name' => 'Warehouse & Stores Management', 'url' => 'https://thinmargin.in/warehouse-stores-management', 'summary' => 'Multi-tier laydown yard design, heavy racking, segregated open/covered bays, and RFID/barcoded inventory control.'],
    ['name' => 'Material & Inventory Management', 'url' => 'https://thinmargin.in/material-inventory-management', 'summary' => 'Turnkey custody from break-ground to steady state with ABC/XYZ & FSN classification and cycle-count audits.'],
    ['name' => 'Logistics & Supply Chain', 'url' => 'https://thinmargin.in/logistics-supply-chain', 'summary' => 'Multimodal freight coordination, ODC route surveys, fleet staging, and 24-hour container decantation.'],
    ['name' => 'Manpower Supply', 'url' => 'https://thinmargin.in/manpower-supply', 'summary' => 'Skilled storekeepers, SAP S/4HANA operators, certified crane riggers, and PF/ESIC compliant yard crews.'],
    ['name' => 'SAP / ERP Solutions', 'url' => 'https://thinmargin.in/sap-erp-solutions', 'summary' => 'Real-time SAP MM & S/4HANA synchronization, MIGO 101 inward receipts, and 261 WBS issue posting.'],
    ['name' => 'EHS & Compliance', 'url' => 'https://thinmargin.in/ehs-compliance', 'summary' => 'ISO 45001 & ISO 9001 aligned execution, zero-LTI rigging governance, and HAZMAT segregation.'],
    ['name' => 'Asset & Facility Management', 'url' => 'https://thinmargin.in/asset-facility-management', 'summary' => 'OEM preservation, transformer nitrogen purging checks, weatherproofing, and 24/7 yard security.'],
    ['name' => 'EXIM & Port Operations', 'url' => 'https://thinmargin.in/exim-port-operations', 'summary' => 'Customs bonded warehousing, MOOWR advisory, and zero-demurrage clearance at Mundra, Kandla, Hazira, and JNPT.'],
    ['name' => 'Scrap Management', 'url' => 'https://thinmargin.in/scrap-management', 'summary' => 'Alloy-wise segregation, digital weighbridge verification, and PCB-compliant salvage recovery.'],
];

$company = [
    'name' => 'Thin Margin',
    'website' => 'https://thinmargin.in/',
    'email' => 'info@thinmargin.in',
    'phones' => ['+91 9918894477', '+91 8094002666'],
    'headquarters' => '131- Riddhi Siddhi Nagar 1, Revenue Village, Kunhari, Kota - 324001, Rajasthan, India',
    'ports' => ['Mundra', 'Kandla', 'Hazira', 'Pipavav', 'JNPT', 'Chennai', 'Krishnapatnam', 'Tuticorin'],
];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'name' => 'thin-margin-mcp',
        'version' => '1.0.0',
        'protocolVersion' => '2024-11-05',
        'company' => $company,
        'services' => $services,
    ], JSON_UNESCAPED_SLASHES);
    exit;
}

$raw = file_get_contents('php://input');
$req = json_decode($raw, true);
$id = $req['id'] ?? null;
$method = $req['method'] ?? '';

$reply = function ($result) use ($id) {
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_SLASHES);
    exit;
};

if ($method === 'initialize') {
    $reply([
        'protocolVersion' => '2024-11-05',
        'serverInfo' => ['name' => 'thin-margin-mcp', 'version' => '1.0.0'],
        'capabilities' => ['tools' => ['listChanged' => false]],
    ]);
}

if ($method === 'tools/list') {
    $reply([
        'tools' => [
            [
                'name' => 'get_services',
                'description' => 'List Thin Margin supply chain, warehousing, SAP/ERP, and port operations services.',
                'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            ],
            [
                'name' => 'get_company_info',
                'description' => 'Get Thin Margin headquarters, contact email, phone numbers, and port corridors.',
                'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            ],
        ],
    ]);
}

if ($method === 'tools/call') {
    $toolName = $req['params']['name'] ?? '';
    if ($toolName === 'get_services') {
        $reply(['content' => [['type' => 'text', 'text' => json_encode($services, JSON_UNESCAPED_SLASHES)]]]);
    }
    if ($toolName === 'get_company_info') {
        $reply(['content' => [['type' => 'text', 'text' => json_encode($company, JSON_UNESCAPED_SLASHES)]]]);
    }
}

http_response_code(400);
echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Method not found']]);
