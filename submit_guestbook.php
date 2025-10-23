<?php
// submit_guestbook.php

header('Content-Type: application/json');

// --- PENTING: GANTI DENGAN KREDENSIAL DATABASE ANDA ---
$servername = "localhost";
$username = "root"; // Ganti
$password = "";     // Ganti
$dbname = "endri_cv_db"; // Ganti nama database
// --- AKHIR PENGATURAN DATABASE ---

// Fungsi koneksi
function connectDB() {
    global $servername, $username, $password, $dbname;
    $conn = new mysqli($servername, $username, $password, $dbname);
    if ($conn->connect_error) {
        die(json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]));
    }
    return $conn;
}

// ======================================================
// FUNGSI UNTUK MENGIRIM PESAN BARU (POST)
// ======================================================
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = $_POST['name'] ?? 'Anonim';
    $message = $_POST['message'] ?? '';

    if (empty($message)) {
        echo json_encode(["success" => false, "message" => "Pesan tidak boleh kosong."]);
        exit();
    }

    $conn = connectDB();
    
    // Sanitize data
    $name = $conn->real_escape_string(strip_tags($name));
    $message = $conn->real_escape_string(strip_tags($message));
    
    $sql = "INSERT INTO guestbook (name, message) VALUES ('$name', '$message')";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["success" => true, "message" => "Terima kasih! Pesan Anda berhasil disimpan."]);
    } else {
        echo json_encode(["success" => false, "message" => "Error: " . $conn->error]);
    }

    $conn->close();
    exit();
} 

// ======================================================
// FUNGSI UNTUK MENGAMBIL DAFTAR PESAN (GET)
// ======================================================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $conn = connectDB();
    $sql = "SELECT name, message, created_at FROM guestbook ORDER BY created_at DESC LIMIT 10";
    $result = $conn->query($sql);
    
    $entries = [];
    if ($result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $entries[] = [
                'name' => htmlspecialchars($row['name']),
                'message' => htmlspecialchars($row['message']),
                'date' => date("d M Y", strtotime($row['created_at']))
            ];
        }
    }
    
    echo json_encode(["success" => true, "entries" => $entries]);
    $conn->close();
    exit();
}

?>