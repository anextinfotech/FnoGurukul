<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    $input = $_POST;
}

$firstName = isset($input['firstName']) ? trim($input['firstName']) : '';
$lastName = isset($input['lastName']) ? trim($input['lastName']) : '';
$email = isset($input['email']) ? trim($input['email']) : '';
$subject = isset($input['subject']) ? trim($input['subject']) : '';
$message = isset($input['message']) ? trim($input['message']) : '';
$date = date('Y-m-d H:i:s');

if (empty($firstName) || empty($email) || empty($message)) {
    echo json_encode(['status' => 'error', 'message' => 'Required fields are missing']);
    exit;
}

$contactData = [
    'date' => $date,
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'subject' => $subject,
    'message' => $message
];

$file = 'contact_messages.json';

$currentData = [];
if (file_exists($file)) {
    $jsonContent = file_get_contents($file);
    $currentData = json_decode($jsonContent, true);
    if (!is_array($currentData)) {
        $currentData = [];
    }
}

$currentData[] = $contactData;

if (file_put_contents($file, json_encode($currentData, JSON_PRETTY_PRINT))) {
    echo json_encode(['status' => 'success', 'message' => 'Message sent successfully']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save message']);
}
?>
