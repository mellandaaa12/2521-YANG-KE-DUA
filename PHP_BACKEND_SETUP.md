# 🚀 Panduan Setup Backend PHP untuk Queez Learning Platform

## 📋 Prerequisites
- XAMPP/WAMP/LAMP sudah terinstall
- MySQL Database
- PHP 7.4 atau lebih tinggi
- Composer (opsional, untuk library tambahan)

## 📁 Struktur Folder Backend PHP

Buat folder backend dengan struktur berikut di dalam folder `htdocs` (XAMPP) atau `www` (WAMP):

```
htdocs/
└── 2521-learning-api/
    ├── api/
    │   ├── auth/
    │   │   ├── login.php
    │   │   ├── register.php
    │   │   └── logout.php
    │   ├── student/
    │   │   ├── dashboard.php
    │   │   ├── quizzes.php
    │   │   ├── submit-quiz.php
    │   │   └── progress.php
    │   ├── teacher/
    │   │   ├── dashboard.php
    │   │   ├── students.php
    │   │   ├── create-quiz.php
    │   │   └── quizzes.php
    │   └── gamification/
    │       ├── leaderboard.php
    │       └── achievements.php
    ├── config/
    │   └── database.php
    ├── includes/
    │   ├── auth.php
    │   ├── helpers.php
    │   └── cors.php
    └── .htaccess
```

## 🗄️ Setup Database MySQL

### 1. Buat Database

```sql
CREATE DATABASE queez_learning;
USE queez_learning;
```

### 2. Buat Tabel Users

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher') NOT NULL,
    institution VARCHAR(255) NULL,
    level VARCHAR(100) NULL,
    points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 3. Buat Tabel Quizzes

```sql
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    quiz_code VARCHAR(10) UNIQUE NOT NULL,
    status ENUM('draft', 'active', 'closed') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_quiz_code (quiz_code),
    INDEX idx_teacher_id (teacher_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 4. Buat Tabel Questions

```sql
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    points INT DEFAULT 10,
    question_order INT DEFAULT 0,
    image_url VARCHAR(500) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_quiz_id (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5. Buat Tabel Quiz Results

```sql
CREATE TABLE quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    student_id INT NOT NULL,
    score INT NOT NULL,
    points_earned INT NOT NULL,
    time_taken INT DEFAULT 0,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_quiz_student (quiz_id, student_id),
    INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 6. Buat Tabel Achievements

```sql
CREATE TABLE achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    achievement_type VARCHAR(100) NOT NULL,
    achievement_name VARCHAR(255) NOT NULL,
    description TEXT,
    points_awarded INT DEFAULT 0,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 📝 File PHP Backend

### 1. config/database.php

```php
<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');        // Sesuaikan dengan user MySQL Anda
define('DB_PASS', '');            // Sesuaikan dengan password MySQL Anda
define('DB_NAME', 'queez_learning');

// Create connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        die(json_encode([
            'success' => false,
            'message' => 'Database connection failed: ' . $conn->connect_error
        ]));
    }
    
    $conn->set_charset("utf8mb4");
    return $conn;
}
?>
```

### 2. includes/cors.php

```php
<?php
// Allow CORS for development
header('Access-Control-Allow-Origin: http://localhost:5173'); // Vite default port
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
```

### 3. includes/helpers.php

```php
<?php
// Helper functions

function sendResponse($success, $data = [], $message = '') {
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'message' => $message
    ]);
    exit();
}

function getJSONInput() {
    return json_decode(file_get_contents('php://input'), true);
}

function generateToken($userId, $email) {
    return base64_encode($userId . '|' . $email . '|' . time());
}

function validateToken($token) {
    $decoded = base64_decode($token);
    $parts = explode('|', $decoded);
    
    if (count($parts) !== 3) {
        return false;
    }
    
    return [
        'user_id' => $parts[0],
        'email' => $parts[1],
        'timestamp' => $parts[2]
    ];
}

function getAuthToken() {
    $headers = getallheaders();
    if (isset($headers['Authorization'])) {
        return str_replace('Bearer ', '', $headers['Authorization']);
    }
    return null;
}
?>
```

### 4. api/auth/register.php

```php
<?php
require_once '../../config/database.php';
require_once '../../includes/cors.php';
require_once '../../includes/helpers.php';

$conn = getDBConnection();
$input = getJSONInput();

// Validate input
if (!isset($input['name']) || !isset($input['email']) || !isset($input['password']) || !isset($input['role'])) {
    sendResponse(false, [], 'All fields are required');
}

$name = $conn->real_escape_string($input['name']);
$email = $conn->real_escape_string($input['email']);
$password = password_hash($input['password'], PASSWORD_BCRYPT);
$role = $conn->real_escape_string($input['role']);
$institution = isset($input['institution']) ? $conn->real_escape_string($input['institution']) : null;
$level = isset($input['level']) ? $conn->real_escape_string($input['level']) : null;

// Check if email already exists
$checkEmail = $conn->query("SELECT id FROM users WHERE email = '$email'");
if ($checkEmail->num_rows > 0) {
    sendResponse(false, [], 'Email already registered');
}

// Insert new user
$sql = "INSERT INTO users (name, email, password, role, institution, level) 
        VALUES ('$name', '$email', '$password', '$role', " . 
        ($institution ? "'$institution'" : "NULL") . ", " . 
        ($level ? "'$level'" : "NULL") . ")";

if ($conn->query($sql)) {
    $userId = $conn->insert_id;
    $token = generateToken($userId, $email);
    
    sendResponse(true, [
        'token' => $token,
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'institution' => $institution,
            'level' => $level,
            'points' => 0
        ]
    ], 'Registration successful');
} else {
    sendResponse(false, [], 'Registration failed: ' . $conn->error);
}

$conn->close();
?>
```

### 5. api/auth/login.php

```php
<?php
require_once '../../config/database.php';
require_once '../../includes/cors.php';
require_once '../../includes/helpers.php';

$conn = getDBConnection();
$input = getJSONInput();

// Validate input
if (!isset($input['email']) || !isset($input['password'])) {
    sendResponse(false, [], 'Email and password are required');
}

$email = $conn->real_escape_string($input['email']);
$password = $input['password'];

// Find user
$sql = "SELECT * FROM users WHERE email = '$email'";
$result = $conn->query($sql);

if ($result->num_rows === 0) {
    sendResponse(false, [], 'Invalid email or password');
}

$user = $result->fetch_assoc();

// Verify password
if (!password_verify($password, $user['password'])) {
    sendResponse(false, [], 'Invalid email or password');
}

// Generate token
$token = generateToken($user['id'], $user['email']);

sendResponse(true, [
    'token' => $token,
    'user' => [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'institution' => $user['institution'],
        'level' => $user['level'],
        'points' => $user['points']
    ]
], 'Login successful');

$conn->close();
?>
```

### 6. .htaccess (di root folder 2521-learning-api)

```apache
# Enable Rewrite Engine
RewriteEngine On

# Allow CORS
Header set Access-Control-Allow-Origin "*"
Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header set Access-Control-Allow-Headers "Content-Type, Authorization"

# Redirect all requests to appropriate PHP files
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^api/(.*)$ api/$1 [L]
```

## 🔧 Konfigurasi Frontend

Update file `/services/api.ts` dengan URL backend Anda:

```typescript
const API_BASE_URL = 'http://localhost/2521-learning-api';
```

**Catatan:**
- Jika folder backend ada di `htdocs/backend-queez`, ubah menjadi `http://localhost/backend-queez`
- Pastikan XAMPP Apache dan MySQL sudah berjalan

## ✅ Testing Koneksi

### 1. Test Backend
Buka browser dan akses:
```
http://localhost/2521-learning-api/api/auth/register.php
```

Anda harus melihat error CORS atau response JSON (bukan 404).

### 2. Test Database
Login ke phpMyAdmin dan pastikan database `queez_learning` dan semua tabel sudah ada.

### 3. Test Frontend
1. Jalankan frontend React: `npm run dev`
2. Buka halaman Register
3. Isi form dan submit
4. Cek Console DevTools untuk melihat response dari backend

## 🐛 Troubleshooting

### Error: CORS Policy
**Solusi:** Pastikan file `includes/cors.php` di-include di setiap file API, dan URL di CORS sesuai dengan port Vite (`http://localhost:5173`)

### Error: Database Connection Failed
**Solusi:** 
- Cek apakah MySQL sudah running di XAMPP
- Periksa credentials di `config/database.php`
- Pastikan database `queez_learning` sudah dibuat

### Error: 404 Not Found
**Solusi:**
- Pastikan folder backend ada di `htdocs/`
- Periksa URL di `services/api.ts` sesuai dengan nama folder
- Restart Apache di XAMPP

### Error: Cannot read property 'data'
**Solusi:**
- Buka Network tab di DevTools
- Lihat response dari API
- Pastikan response memiliki format: `{ success: true, data: {...}, message: '...' }`

## 📚 Endpoint API yang Tersedia

### Authentication
- `POST /api/auth/register.php` - Register user baru
- `POST /api/auth/login.php` - Login user
- `POST /api/auth/logout.php` - Logout user

### Student
- `GET /api/student/dashboard.php` - Get student dashboard data
- `GET /api/student/quizzes.php` - Get available quizzes
- `POST /api/student/submit-quiz.php` - Submit quiz answers
- `GET /api/student/progress.php` - Get student progress

### Teacher
- `GET /api/teacher/dashboard.php` - Get teacher dashboard data
- `GET /api/teacher/students.php` - Get students list
- `POST /api/teacher/create-quiz.php` - Create new quiz
- `GET /api/teacher/quizzes.php` - Get teacher's quizzes

### Gamification
- `GET /api/gamification/leaderboard.php` - Get leaderboard
- `GET /api/gamification/achievements.php` - Get achievements

## 🚀 Next Steps

1. ✅ Setup database MySQL
2. ✅ Buat struktur folder backend
3. ✅ Copy semua file PHP
4. ✅ Update konfigurasi database
5. ✅ Test koneksi frontend-backend
6. ✅ Mulai coding fitur tambahan!

## 📞 Support

Jika ada masalah, silakan:
1. Cek error di Console Browser (F12)
2. Cek error di Apache Error Log (XAMPP Control Panel > Logs)
3. Cek error di MySQL Error Log
4. Pastikan semua service XAMPP running

---

**Happy Coding! 🎉**
