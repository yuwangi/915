<?php

namespace Src\Controllers;

use Src\Models\User;

class ApiController {
    
    public function queryAccount() {
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($data->api_key)) {
            http_response_code(400);
            echo json_encode(["message" => "Missing API Key"]);
            return;
        }

        $userModel = new User();
        $user = $userModel->verifyApiKey($data->api_key);

        if ($user) {
            $isExpired = false;
            if ($user['expiry_date']) {
                $now = new \DateTime();
                $expiry = new \DateTime($user['expiry_date']);
                if ($expiry < $now) {
                    $isExpired = true;
                }
            }

            echo json_encode([
                "username" => $user['username'],
                "package_id" => $user['package_id'],
                "expiry_date" => $user['expiry_date'],
                "is_expired" => $isExpired,
                "status" => "active"
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Invalid API Key"]);
        }
    }
}
