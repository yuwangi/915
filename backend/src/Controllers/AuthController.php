<?php

namespace Src\Controllers;

use Src\Models\User;

class AuthController {
    
    public function login() {
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($data->username) || !isset($data->password)) {
            http_response_code(400);
            echo json_encode(["message" => "缺少凭证"]);
            return;
        }

        $userModel = new User();
        $user = $userModel->findByUsername($data->username);

        if ($user && password_verify($data->password, $user['password'])) {
            // Remove admin check to allow all users to login

            // Simple "Token" for demo purposes - Base64 encoded ID + Secret
            // In production, use JWT (Format: id:role:timestamp:salt)
            $token = base64_encode($user['id'] . ':' . $user['role'] . ':' . time() . ':secret_salt');
            
            http_response_code(200);
            echo json_encode([
                "message" => "登录成功",
                "token" => $token,
                "user" => [
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "role" => $user['role']
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "用户名或密码错误"]);
        }
    }

    public function checkAuth() {
        $headers = apache_request_headers();
        $token = null;

        if (isset($headers['Authorization'])) {
            $token = str_replace('Bearer ', '', $headers['Authorization']);
        }

        if (!$token) {
            http_response_code(401);
            echo json_encode(["message" => "未授权"]);
            exit();
        }

        // Basic validation of our dummy token
        $decoded = base64_decode($token);
        if (!$decoded) {
            http_response_code(401);
            echo json_encode(["message" => "无效令牌"]);
            exit();
        }
        
        $parts = explode(':', $decoded);
        if (count($parts) < 4) {
             http_response_code(401);
             echo json_encode(["message" => "无效令牌格式"]);
             exit();
        }

        return [
            'id' => $parts[0],
            'role' => $parts[1]
        ];
    }
}
