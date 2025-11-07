<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Inclure la connexion
require_once '../connexion.php';

// Vérifier que la connexion est établie
if (!isset($pdo) || !$database->isConnected()) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Base de données non disponible',
        'message' => 'Impossible de se connecter au serveur de données'
    ]);
    exit;
}

// Gérer les différentes méthodes HTTP
$method = $_SERVER['REQUEST_METHOD'];

// Gérer les requêtes OPTIONS pour CORS
if ($method === 'OPTIONS') {
    exit(0);
}

switch($method) {
    case 'GET':
        getProduits();
        break;
    case 'POST':
        addProduit();
        break;
    case 'PUT':
        updateProduit();
        break;
    case 'DELETE':
        deleteProduit();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Méthode non autorisée']);
}

// ... reste du code inchangé ...

function getProduits() {
    global $pdo;
    
    try {
        $categorie = isset($_GET['categorie']) ? $_GET['categorie'] : null;
        $enAvant = isset($_GET['en_avant']) ? $_GET['en_avant'] : null;
        
        $sql = "SELECT p.*, c.nom as categorie_nom 
                FROM produits p 
                LEFT JOIN categories c ON p.categorie_id = c.id 
                WHERE p.actif = 1";
        
        $params = [];
        
        if ($categorie) {
            $sql .= " AND p.categorie_id = ?";
            $params[] = $categorie;
        }
        
        if ($enAvant) {
            $sql .= " AND p.en_avant = 1";
        }
        
        $sql .= " ORDER BY p.date_creation DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $produits = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $produits,
            'count' => count($produits)
        ]);
        
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la récupération des produits: ' . $e->getMessage()]);
    }
}

function addProduit() {
    global $pdo;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Validation des données
        $required = ['nom', 'prix', 'quantite_stock'];
        foreach($required as $field) {
            if(empty($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Le champ $field est requis"]);
                return;
            }
        }
        
        $sql = "INSERT INTO produits (nom, description, prix, prix_promotion, image_url, quantite_stock, categorie_id, en_avant, actif) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nom'],
            $data['description'] ?? '',
            floatval($data['prix']),
            !empty($data['prix_promotion']) ? floatval($data['prix_promotion']) : null,
            $data['image_url'] ?? '',
            intval($data['quantite_stock']),
            !empty($data['categorie_id']) ? intval($data['categorie_id']) : null,
            $data['en_avant'] ? 1 : 0,
            $data['actif'] !== false ? 1 : 0
        ]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Produit ajouté avec succès',
            'id' => $pdo->lastInsertId()
        ]);
        
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de l\'ajout du produit: ' . $e->getMessage()]);
    }
}

function updateProduit() {
    global $pdo;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'ID produit manquant']);
            return;
        }
        
        $sql = "UPDATE produits SET 
                nom = ?, description = ?, prix = ?, prix_promotion = ?, 
                image_url = ?, quantite_stock = ?, categorie_id = ?, 
                en_avant = ?, actif = ?, date_modification = CURRENT_TIMESTAMP 
                WHERE id = ?";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nom'],
            $data['description'] ?? '',
            floatval($data['prix']),
            !empty($data['prix_promotion']) ? floatval($data['prix_promotion']) : null,
            $data['image_url'] ?? '',
            intval($data['quantite_stock']),
            !empty($data['categorie_id']) ? intval($data['categorie_id']) : null,
            $data['en_avant'] ? 1 : 0,
            $data['actif'] !== false ? 1 : 0,
            $id
        ]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Produit modifié avec succès'
        ]);
        
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la modification du produit: ' . $e->getMessage()]);
    }
}

function deleteProduit() {
    global $pdo;
    
    try {
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'ID produit manquant']);
            return;
        }
        
        $sql = "DELETE FROM produits WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Produit supprimé avec succès'
        ]);
        
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la suppression du produit: ' . $e->getMessage()]);
    }
}
?>