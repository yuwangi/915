<?php

namespace Src\Controllers;

use Src\Models\User;

class UserController {
    
    private $userModel;

    public function __construct() {
        $this->userModel = new User();
    }

    public function getAllUsers($currentUser) {
        $userId = null;
        $search = [];

        // If not admin, only show own data
        if ($currentUser['role'] !== 'admin') {
            $userId = $currentUser['id'];
        } 
        
        // Handle Search
        if (isset($_GET['username'])) {
            $search['username'] = $_GET['username'];
        }

        $users = $this->userModel->getAll($userId, $search);
        echo json_encode($users);
    }

    public function createUser() {
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($data->username) || !isset($data->password)) {
            http_response_code(400);
            echo json_encode(["message" => "Missing required fields"]);
            return;
        }

        $this->userModel->username = $data->username;
        $this->userModel->password = $data->password;
        $this->userModel->role = $data->role ?? 'user';
        $this->userModel->package_id = $data->package_id ?? 0;
        $this->userModel->expiry_date = $data->expiry_date ?? null;
        // Generate a random API key
        $this->userModel->api_key = bin2hex(random_bytes(16));

        if ($this->userModel->create()) {
            http_response_code(201);
            echo json_encode([
                "message" => "User created successfully",
                "api_key" => $this->userModel->api_key
            ]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to create user"]);
        }
    }

    public function updateUser($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        
        if ($this->userModel->update($id, $data)) {
            echo json_encode(["message" => "User updated successfully"]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to update user"]);
        }
    }

    public function deleteUser($id) {
        if ($this->userModel->delete($id)) {
            echo json_encode(["message" => "User deleted successfully"]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to delete user"]);
        }
    }
}
