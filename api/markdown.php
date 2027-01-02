<?php
header('Content-Type: text/markdown; charset=UTF-8');
header('Vary: Accept');
header('Link: <https://thinmargin.in/llms.txt>; rel="alternate"; type="text/plain", <https://thinmargin.in/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"');

$page = strtolower(trim((string)($_GET['page'] ?? ''), '/ '));
$page = preg_replace('/\.html$/', '', $page);

$llmsFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'llms.txt';
if ($page === '' || $page === 'index') {
    if (file_exists($llmsFile)) {
        readfile($llmsFile);
        exit;
    }
}

$pages = [
    'about' => "# About Thin Margin\n\nTechno-commercial material management partner for large capital projects across India and abroad.\n\n- Headquarters: Kota, Rajasthan\n- Email: info@thinmargin.in\n- Phone: +91 9918894477 / +91 8094002666\n- Canonical: https://thinmargin.in/about\n",
    'services' => "# Thin Margin Services\n\n1. [Warehouse & Stores Management](https://thinmargin.in/warehouse-stores-management)\n2. [Material & Inventory Management](https://thinmargin.in/material-inventory-management)\n3. [Logistics & Supply Chain](https://thinmargin.in/logistics-supply-chain)\n4. [Manpower Supply](https://thinmargin.in/manpower-supply)\n5. [SAP / ERP Solutions](https://thinmargin.in/sap-erp-solutions)\n6. [EHS & Compliance](https://thinmargin.in/ehs-compliance)\n7. [Asset & Facility Management](https://thinmargin.in/asset-facility-management)\n8. [EXIM & Port Operations](https://thinmargin.in/exim-port-operations)\n9. [Scrap Management](https://thinmargin.in/scrap-management)\n",
    'industry' => "# Industries Served by Thin Margin\n\n- Aluminium & Non-Ferrous\n- Glass\n- Iron & Steel\n- Oil & Gas / Hydrocarbon\n- Cement\n- Engineered Composites\n\nCanonical: https://thinmargin.in/industry\n",
    'contact' => "# Contact Thin Margin\n\n- Email: info@thinmargin.in\n- Phone: +91 9918894477 / +91 8094002666\n- Address: 131- Riddhi Siddhi Nagar 1, Revenue Village, Kunhari, Kota - 324001\n- Canonical: https://thinmargin.in/contact\n",
];

if (isset($pages[$page])) {
    echo $pages[$page];
    exit;
}

if (file_exists($llmsFile)) {
    readfile($llmsFile);
} else {
    echo "# Thin Margin\n\nVisit https://thinmargin.in/ for enterprise material management and supply chain services.\n";
}
