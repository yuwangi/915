<?php

namespace Src;

use Src\Controllers\AuthController;
use Src\Controllers\UserController;
use Src\Controllers\ApiController;

class Router {
    private $authController;
    private $userController;
    private $apiController;

    public function __construct() {
        $this->authController = new AuthController();
        $this->userController = new UserController();
        $this->apiController = new ApiController();
    }

    public function handleRequest() {
        $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $method = $_SERVER['REQUEST_METHOD'];

        // Basic Routing
        if ($uri === '/api/login' && $method === 'POST') {
            $this->authController->login();
        } elseif ($uri === '/api/users' && $method === 'GET') {
             $currentUser = $this->authController->checkAuth(); // Protect & Get User
             $this->userController->getAllUsers($currentUser);
        } elseif ($uri === '/api/users' && $method === 'POST') {
             $currentUser = $this->authController->checkAuth(); // Protect
             if ($currentUser['role'] !== 'admin') {
                 http_response_code(403);
                 echo json_encode(["message" => "权限不足"]);
                 return;
             }
             $this->userController->createUser();
        } elseif (preg_match('/\/api\/users\/(\d+)/', $uri, $matches)) {
            $userId = $matches[1];
            if ($method === 'PUT') {
                 $currentUser = $this->authController->checkAuth(); // Protect
                 if ($currentUser['role'] !== 'admin') {
                     http_response_code(403);
                     echo json_encode(["message" => "权限不足"]);
                     return;
                 }
                 $this->userController->updateUser($userId);
            } elseif ($method === 'DELETE') {
                 $currentUser = $this->authController->checkAuth(); // Protect
                 if ($currentUser['role'] !== 'admin') {
                     http_response_code(403);
                     echo json_encode(["message" => "权限不足"]);
                     return;
                 }
                 $this->userController->deleteUser($userId);
            }
        } elseif ($uri === '/api/query_account' && $method === 'POST') {
             $this->apiController->queryAccount();
        } else {
            http_response_code(404);
            echo json_encode(["message" => "Endpoint not found"]);
        }
    }
}
