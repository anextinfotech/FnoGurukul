<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$input = json_decode(file_get_contents('php://input'), true);

$password = isset($input['password']) ? $input['password'] : '';
$type = isset($input['type']) ? $input['type'] : '';
$index = isset($input['index']) ? $input['index'] : -1;

if ($password !== 'sibsir@admin123') {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

if ($index < 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid index']);
    exit;
}

$file = '';
if ($type === 'lead') {
    $file = 'leads.json';
} elseif ($type === 'contact') {
    $file = 'contact_messages.json';
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid type']);
    exit;
}

if (file_exists($file)) {
    $data = json_decode(file_get_contents($file), true);
    if (is_array($data) && isset($data[$index])) {
        array_splice($data, $index, 1);
        if (file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT))) {
            echo json_encode(['status' => 'success']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to save file']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Item not found']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'File not found']);
}
?>
