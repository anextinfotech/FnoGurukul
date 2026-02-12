<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Simple security check
$password = isset($_GET['password']) ? $_GET['password'] : '';

// Hardcoded password matching the one in script.js
if ($password !== 'sibsir@admin123') {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$file = 'leads.json';

if (file_exists($file)) {
    $content = file_get_contents($file);
    echo $content;
} else {
    echo json_encode([]);
}
?>
