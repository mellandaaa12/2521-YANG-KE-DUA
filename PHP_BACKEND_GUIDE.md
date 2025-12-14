# Panduan Backend PHP untuk 2521 Learning Project

## Struktur Database MySQL

### Tabel Users
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Tabel Students
```sql
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    total_points INT DEFAULT 0,
    level INT DEFAULT 1,
    leaderboard_position INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Tabel Quizzes
```sql
CREATE TABLE quizzes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Tabel Questions
```sql
CREATE TABLE questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    quiz_id INT NOT NULL,
    question_text TEXT NOT NULL,
    question_type ENUM('multiple_choice', 'true_false', 'essay') NOT NULL,
    points INT DEFAULT 10,
    order_number INT DEFAULT 0,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
```

### Tabel Answers
```sql
CREATE TABLE answers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    question_id INT NOT NULL,
    answer_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);
```

### Tabel Quiz Attempts
```sql
CREATE TABLE quiz_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    quiz_id INT NOT NULL,
    score DECIMAL(5,2) DEFAULT 0,
    total_points INT DEFAULT 0,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
```

### Tabel Achievements
```sql
CREATE TABLE achievements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(255),
    points_required INT DEFAULT 0
);

CREATE TABLE student_achievements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    achievement_id INT NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
);
```

## Struktur Folder PHP Backend

```
/2521-learning-api/
├── config/
│   └── database.php           # Koneksi database
├── api/
│   ├── auth/
│   │   ├── login.php         # POST - Login
│   │   ├── register.php      # POST - Register
│   │   └── logout.php        # POST - Logout
│   ├── student/
│   │   ├── dashboard.php     # GET - Dashboard data
│   │   ├── quizzes.php       # GET - List quiz tersedia
│   │   ├── submit-quiz.php   # POST - Submit quiz
│   │   └── progress.php      # GET - Progress belajar
│   ├── teacher/
│   │   ├── dashboard.php     # GET - Dashboard data
│   │   ├── students.php      # GET - List murid
│   │   ├── create-quiz.php   # POST - Buat quiz
│   │   └── quizzes.php       # GET - List quiz guru
│   └── gamification/
│       ├── leaderboard.php   # GET - Leaderboard
│       └── achievements.php  # GET - Achievements
├── middleware/
│   └── auth.php              # Middleware untuk cek token
└── utils/
    ├── response.php          # Helper untuk response JSON
    └── jwt.php               # Helper untuk JWT token
```

## Contoh Implementasi PHP

### 1. config/database.php
```php
<?php
class Database {
    private $host = "localhost";
    private $db_name = "2521_learning";
    private $username = "root";
    private $password = "";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $e) {
            echo "Connection error: " . $e->getMessage();
        }
        return $this->conn;
    }
}
?>
```

### 2. api/auth/login.php
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
    $query = "SELECT id, name, email, password, role FROM users WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $data->email);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (password_verify($data->password, $row['password'])) {
            // Generate JWT token (gunakan library JWT)
            $token = bin2hex(random_bytes(32)); // Simplified, gunakan JWT library
            
            http_response_code(200);
            echo json_encode([
                "success" => true,
                "message" => "Login successful",
                "token" => $token,
                "user" => [
                    "id" => $row['id'],
                    "name" => $row['name'],
                    "email" => $row['email'],
                    "role" => $row['role']
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["success" => false, "message" => "Invalid password"]);
        }
    } else {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "User not found"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Email and password required"]);
}
?>
```

### 3. api/auth/register.php
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->name) && !empty($data->email) && !empty($data->password) && !empty($data->role)) {
    // Check if email exists
    $check_query = "SELECT id FROM users WHERE email = :email LIMIT 1";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":email", $data->email);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() > 0) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Email already registered"]);
        exit();
    }
    
    // Hash password
    $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
    
    // Insert user
    $query = "INSERT INTO users (name, email, password, role) VALUES (:name, :email, :password, :role)";
    $stmt = $db->prepare($query);
    
    $stmt->bindParam(":name", $data->name);
    $stmt->bindParam(":email", $data->email);
    $stmt->bindParam(":password", $hashed_password);
    $stmt->bindParam(":role", $data->role);
    
    if ($stmt->execute()) {
        $user_id = $db->lastInsertId();
        
        // If student, create student record
        if ($data->role === 'student') {
            $student_query = "INSERT INTO students (user_id) VALUES (:user_id)";
            $student_stmt = $db->prepare($student_query);
            $student_stmt->bindParam(":user_id", $user_id);
            $student_stmt->execute();
        }
        
        // Generate token
        $token = bin2hex(random_bytes(32));
        
        http_response_code(201);
        echo json_encode([
            "success" => true,
            "message" => "Registration successful",
            "token" => $token,
            "user" => [
                "id" => $user_id,
                "name" => $data->name,
                "email" => $data->email,
                "role" => $data->role
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Registration failed"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "All fields required"]);
}
?>
```

### 4. api/student/dashboard.php
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Get user_id from token (simplified, implement proper JWT validation)
$headers = getallheaders();
$token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : '';

// For demo, extract user_id from request or session
// In production, validate JWT and get user_id from token
$user_id = 1; // Replace with actual user_id from token

// Get student data
$student_query = "SELECT * FROM students WHERE user_id = :user_id LIMIT 1";
$student_stmt = $db->prepare($student_query);
$student_stmt->bindParam(":user_id", $user_id);
$student_stmt->execute();
$student = $student_stmt->fetch(PDO::FETCH_ASSOC);

// Get completed quizzes count
$quiz_query = "SELECT COUNT(*) as completed FROM quiz_attempts WHERE student_id = :user_id";
$quiz_stmt = $db->prepare($quiz_query);
$quiz_stmt->bindParam(":user_id", $user_id);
$quiz_stmt->execute();
$quiz_data = $quiz_stmt->fetch(PDO::FETCH_ASSOC);

// Get recent quizzes
$recent_query = "SELECT q.title, qa.score, qa.completed_at as date 
                 FROM quiz_attempts qa 
                 JOIN quizzes q ON qa.quiz_id = q.id 
                 WHERE qa.student_id = :user_id 
                 ORDER BY qa.completed_at DESC LIMIT 5";
$recent_stmt = $db->prepare($recent_query);
$recent_stmt->bindParam(":user_id", $user_id);
$recent_stmt->execute();
$recent_quizzes = $recent_stmt->fetchAll(PDO::FETCH_ASSOC);

// Get achievements count
$achievement_query = "SELECT COUNT(*) as count FROM student_achievements WHERE student_id = :user_id";
$achievement_stmt = $db->prepare($achievement_query);
$achievement_stmt->bindParam(":user_id", $user_id);
$achievement_stmt->execute();
$achievement_data = $achievement_stmt->fetch(PDO::FETCH_ASSOC);

http_response_code(200);
echo json_encode([
    "success" => true,
    "total_points" => $student['total_points'],
    "level" => $student['level'],
    "completed_quizzes" => $quiz_data['completed'],
    "achievements" => $achievement_data['count'],
    "recent_quizzes" => $recent_quizzes,
    "leaderboard_position" => $student['leaderboard_position']
]);
?>
```

## Format Response API

### Success Response
```json
{
    "success": true,
    "message": "Operation successful",
    "data": { ... }
}
```

### Error Response
```json
{
    "success": false,
    "message": "Error description"
}
```

## Testing API dengan Postman

1. **Login**
   - Method: POST
   - URL: http://localhost/2521-learning-api/api/auth/login.php
   - Body (JSON):
   ```json
   {
       "email": "student@test.com",
       "password": "password123"
   }
   ```

2. **Register**
   - Method: POST
   - URL: http://localhost/2521-learning-api/api/auth/register.php
   - Body (JSON):
   ```json
   {
       "name": "John Doe",
       "email": "john@test.com",
       "password": "password123",
       "role": "student"
   }
   ```

3. **Student Dashboard**
   - Method: GET
   - URL: http://localhost/2521-learning-api/api/student/dashboard.php
   - Headers: Authorization: Bearer {token}

## Instalasi & Setup

1. Install XAMPP atau WAMP
2. Buat database `2521_learning`
3. Import struktur tabel di atas
4. Letakkan folder `2521-learning-api` di `htdocs`
5. Update kredensial database di `config/database.php`
6. Update `API_BASE_URL` di `/services/api.ts` frontend
7. Test API dengan Postman
8. Jalankan frontend React

## Security Notes

- Implementasikan JWT token yang proper
- Gunakan HTTPS di production
- Validasi semua input
- Gunakan prepared statements
- Hash password dengan bcrypt/password_hash
- Implementasi rate limiting
- CORS configuration yang tepat
