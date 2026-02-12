<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$password = isset($_GET['password']) ? $_GET['password'] : '';

if ($password !== 'sibsir@admin123') {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$file = 'contact_messages.json';

if (file_exists($file)) {
    $content = file_get_contents($file);
    echo $content;
} else {
    echo json_encode([]);
}
?>
