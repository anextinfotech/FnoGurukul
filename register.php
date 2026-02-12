<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Check if request is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
    exit;
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// If not JSON, try $_POST
if (!$input) {
    $input = $_POST;
}

$name = isset($input['name']) ? htmlspecialchars(strip_tags(trim($input['name']))) : '';
$email = isset($input['email']) ? filter_var(trim($input['email']), FILTER_SANITIZE_EMAIL) : '';
$phone = isset($input['phone']) ? preg_replace('/[^0-9]/', '', $input['phone']) : '';
$experience = isset($input['experience']) ? htmlspecialchars(strip_tags(trim($input['experience']))) : '';
$capital = isset($input['capital']) ? htmlspecialchars(strip_tags(trim($input['capital']))) : '';
$goal = isset($input['goal']) ? htmlspecialchars(strip_tags(trim($input['goal']))) : '';
$booking_date = isset($input['booking_date']) ? htmlspecialchars(strip_tags(trim($input['booking_date']))) : '';
$time_slot = isset($input['time_slot']) ? htmlspecialchars(strip_tags(trim($input['time_slot']))) : '';
$payment_id = isset($input['payment_id']) ? htmlspecialchars(strip_tags(trim($input['payment_id']))) : 'N/A';
$date = date('Y-m-d H:i:s');

// Basic Validation
if (empty($name) || empty($email) || empty($phone)) {
    echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
    exit;
}

if (!preg_match('/^\d{10}$/', $phone)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid phone number']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid email address']);
    exit;
}

// Data to save
$leadData = [
    'date' => $date,
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'experience' => $experience,
    'capital' => $capital,
    'goal' => $goal,
    'booking_date' => $booking_date,
    'time_slot' => $time_slot,
    'payment_id' => $payment_id
];


// File path
$file = 'leads.json';

// Get existing data
$currentData = [];
if (file_exists($file)) {
    $jsonContent = file_get_contents($file);
    $currentData = json_decode($jsonContent, true);
    if (!is_array($currentData)) {
        $currentData = [];
    }
}

// Append new data
$currentData[] = $leadData;

// Save back to file
if (file_put_contents($file, json_encode($currentData, JSON_PRETTY_PRINT))) {
    
    // Send email notification to admin
    $adminEmail = "fnogurukul@gmail.com"; // Change this to your Gmail address
    
    // Determine if this is a call booking or class registration
    $isCallBooking = ($goal === 'Call Booking');
    
    if ($isCallBooking) {
        // Email for Call Booking
        $subject = "🔔 New Call Booking - FNO Gurukul";
        $message = "
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
                .field { margin-bottom: 15px; padding: 10px; background: white; border-radius: 5px; }
                .label { font-weight: bold; color: #4f46e5; }
                .value { color: #111; margin-top: 5px; }
                .highlight { background: #fef3c7; padding: 10px; border-left: 4px solid #f59e0b; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h2 style='margin:0;'>📞 New Call Booking Request</h2>
                    <p style='margin:5px 0 0 0; opacity:0.9;'>Someone just booked a consultation call!</p>
                </div>
                <div class='content'>
                    <div class='highlight'>
                        <strong>⏰ Scheduled Time:</strong><br>
                        <span style='font-size:18px; color:#f59e0b;'>{$booking_date}</span><br>
                        <span style='font-size:16px; color:#111;'>{$time_slot}</span>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>👤 Name:</div>
                        <div class='value'>{$name}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📧 Email:</div>
                        <div class='value'>{$email}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📱 WhatsApp:</div>
                        <div class='value'>{$phone}</div>
                    </div>

                    <div class='field'>
                        <div class='label'>💳 Payment ID:</div>
                        <div class='value' style='font-family: monospace; font-size: 14px;'>{$payment_id}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📅 Submitted:</div>
                        <div class='value'>{$date}</div>
                    </div>
                    
                    <p style='margin-top:20px; padding:15px; background:#e0e7ff; border-radius:5px; text-align:center;'>
                        <strong>Action Required:</strong> Please call/message this student at the scheduled time!
                    </p>
                </div>
            </div>
        </body>
        </html>
        ";
    } else {
        // Email for Class Registration
        $subject = "🎓 New Class Registration - FNO Gurukul";
        $message = "
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
                .field { margin-bottom: 15px; padding: 10px; background: white; border-radius: 5px; }
                .label { font-weight: bold; color: #10b981; }
                .value { color: #111; margin-top: 5px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h2 style='margin:0;'>🎓 New Student Registration</h2>
                    <p style='margin:5px 0 0 0; opacity:0.9;'>A new student has registered for the masterclass!</p>
                </div>
                <div class='content'>
                    <div class='field'>
                        <div class='label'>👤 Name:</div>
                        <div class='value'>{$name}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📧 Email:</div>
                        <div class='value'>{$email}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📱 WhatsApp:</div>
                        <div class='value'>{$phone}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📊 Experience:</div>
                        <div class='value'>{$experience}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>💰 Capital:</div>
                        <div class='value'>{$capital}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>🎯 Goal:</div>
                        <div class='value'>{$goal}</div>
                    </div>
                    
                    <div class='field'>
                        <div class='label'>📅 Registered:</div>
                        <div class='value'>{$date}</div>
                    </div>
                </div>
            </div>
        </body>
        </html>
        ";
    }
    
    // Email headers
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: FNO Gurukul <noreply@fnogurukul.com>" . "\r\n";
    
    // Send email
    @mail($adminEmail, $subject, $message, $headers);
    
    echo json_encode(['status' => 'success', 'message' => 'Registration successful']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save data']);
}
?>
