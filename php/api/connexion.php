<?php
class Database {
    private $host = 'localhost';
    private $dbname = 'bijouterie_nelly';
    private $username = 'root';
    private $password = '';
    public $pdo;

    public function __construct() {
        try {
            $this->pdo = new PDO(
                "mysql:host={$this->host};dbname={$this->dbname};charset=utf8", 
                $this->username, 
                $this->password
            );
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            die("Erreur de connexion à la base de données: " . $e->getMessage());
        }
    }

    // Méthode pour sécuriser les données
    public function sanitize($data) {
        return htmlspecialchars(strip_tags(trim($data)));
    }
}

// Création de l'instance de connexion
$database = new Database();
$pdo = $database->pdo;
?>