<?php
class Database {
    private $host = 'localhost';
    private $dbname = 'bijouterie_nelly';
    private $username = 'root';
    private $password = '';
    public $pdo;

    public function __construct() {
        $this->connect();
    }

    private function connect() {
        try {
            $dsn = "mysql:host={$this->host};dbname={$this->dbname};charset=utf8";
            $this->pdo = new PDO($dsn, $this->username, $this->password);
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            $this->pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
            
        } catch(PDOException $e) {
            // Log l'erreur (en production, écris dans un fichier log)
            error_log("Erreur DB: " . $e->getMessage());
            
            // Message générique pour l'utilisateur
            die(json_encode([
                'success' => false,
                'error' => 'Erreur de connexion à la base de données',
                'message' => 'Impossible de se connecter au serveur de données'
            ]));
        }
    }

    // Méthode pour sécuriser les données
    public function sanitize($data) {
        if (is_array($data)) {
            return array_map([$this, 'sanitize'], $data);
        }
        return htmlspecialchars(strip_tags(trim($data)));
    }

    // Vérifier si la connexion est active
    public function isConnected() {
        try {
            $this->pdo->query('SELECT 1');
            return true;
        } catch (PDOException $e) {
            return false;
        }
    }

    // Reconnecter si nécessaire
    public function reconnect() {
        if (!$this->isConnected()) {
            $this->connect();
        }
    }
}

// Création de l'instance de connexion
try {
    $database = new Database();
    $pdo = $database->pdo;
} catch (Exception $e) {
    // Gestion d'erreur globale
    http_response_code(500);
    die(json_encode([
        'success' => false,
        'error' => 'Erreur système',
        'message' => 'Service temporairement indisponible'
    ]));
}
?>