<?php

namespace Src\Models;

use Src\Config\Database;
use PDO;

class User {
    private $conn;
    private $table = 'users';

    public $id;
    public $username;
    public $password;
    public $role;
    public $package_id;
    public $expiry_date;
    public $api_key;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
    }

    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  SET username = :username, 
                      password = :password, 
                      role = :role, 
                      package_id = :package_id, 
                      expiry_date = :expiry_date, 
                      api_key = :api_key";

        $stmt = $this->conn->prepare($query);

        $this->username = htmlspecialchars(strip_tags($this->username));
        $this->password = password_hash($this->password, PASSWORD_DEFAULT);
        $this->role = htmlspecialchars(strip_tags($this->role));
        $this->package_id = htmlspecialchars(strip_tags($this->package_id));
        $this->expiry_date = htmlspecialchars(strip_tags($this->expiry_date));
        // api_key is generated and set by controller usually

        $stmt->bindParam(':username', $this->username);
        $stmt->bindParam(':password', $this->password);
        $stmt->bindParam(':role', $this->role);
        $stmt->bindParam(':package_id', $this->package_id);
        $stmt->bindParam(':expiry_date', $this->expiry_date);
        $stmt->bindParam(':api_key', $this->api_key);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function findByUsername($username) {
        $query = "SELECT * FROM " . $this->table . " WHERE username = :username LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':username', $username);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getAll($userId = null, $searchObj = []) {
        $sql = "SELECT id, username, role, package_id, expiry_date, api_key, created_at FROM " . $this->table;
        
        $conditions = [];
        $params = [];

        // If specific user ID is provided (for normal users)
        if ($userId) {
            $conditions[] = "id = :id";
            $params[':id'] = $userId;
        }

        // Search logic
        if (!empty($searchObj['username'])) {
            $conditions[] = "username LIKE :username";
            $params[':username'] = "%" . $searchObj['username'] . "%";
        }

        if (!empty($conditions)) {
            $sql .= " WHERE " . implode(' AND ', $conditions);
        }

        $stmt = $this->conn->prepare($sql);
        foreach ($params as $key => $val) {
             $stmt->bindValue($key, $val);
        }
        
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function update($id, $data) {
        $fields = [];
        $params = [':id' => $id];
        
        if (isset($data['password'])) {
            $fields[] = 'password = :password';
            $params[':password'] = password_hash($data['password'], PASSWORD_DEFAULT);
        }
        if (isset($data['package_id'])) {
            $fields[] = 'package_id = :package_id';
            $params[':package_id'] = $data['package_id'];
        }
        if (isset($data['expiry_date'])) {
            $fields[] = 'expiry_date = :expiry_date';
            $params[':expiry_date'] = $data['expiry_date'];
        }
        
        if (empty($fields)) return true;

        $query = "UPDATE " . $this->table . " SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute($params);
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }

    public function verifyApiKey($apiKey) {
        $query = "SELECT * FROM " . $this->table . " WHERE api_key = :api_key LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':api_key', $apiKey);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
