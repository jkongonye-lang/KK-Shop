<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../connexion.php';

// Gérer les différentes méthodes HTTP
$method = $_SERVER['REQUEST_METHOD'];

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

// 🟢 Récupération des produits
function getProduits() {
    global $pdo;
    
    try {
        $categorie = isset($_GET['categorie']) ? $_GET['categorie'] : null;
        $enAvant = isset($_GET['en_avant']) ? $_GET['en_avant'] : null;
        
        $sql = "SELECT p.*, c.nom as categorie_nom 
                FROM produits p 
                LEFT JOIN categories c ON p.categorie_id = c.id 
                WHERE 1";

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
        $produits = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'data' => $produits,
            'count' => count($produits)
        ]);
        
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la récupération des produits : ' . $e->getMessage()]);
    }
}

// 🟢 Ajout d’un produit
function addProduit() {
    global $pdo, $database;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validation minimale
        $required = ['nom', 'prix', 'quantite_stock'];
        foreach($required as $field) {
            if(empty($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Le champ $field est requis"]);
                return;
            }
        }

        $sql = "INSERT INTO produits 
                (nom, description, prix, prix_promotion, image_url, quantite_stock, categorie_id, en_avant, actif, date_creation)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $database->sanitize($data['nom']),
            $database->sanitize($data['description'] ?? ''),
            floatval($data['prix']),
            floatval($data['prix_promotion'] ?? 0),
            $database->sanitize($data['image_url'] ?? ''),
            intval($data['quantite_stock']),
            intval($data['categorie_id'] ?? null),
            boolval($data['en_avant'] ?? false)
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Produit ajouté avec succès',
            'id' => $pdo->lastInsertId()
        ]);

    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de l\'ajout du produit : ' . $e->getMessage()]);
    }
}

// 🟡 Mise à jour d’un produit
function updateProduit() {
    global $pdo, $database;

    try {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID du produit manquant']);
            return;
        }

        $sql = "UPDATE produits SET 
                    nom = ?, 
                    description = ?, 
                    prix = ?, 
                    prix_promotion = ?, 
                    image_url = ?, 
                    quantite_stock = ?, 
                    categorie_id = ?, 
                    en_avant = ?, 
                    actif = ?
                WHERE id = ?";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $database->sanitize($data['nom']),
            $database->sanitize($data['description'] ?? ''),
            floatval($data['prix']),
            floatval($data['prix_promotion'] ?? 0),
            $database->sanitize($data['image_url'] ?? ''),
            intval($data['quantite_stock']),
            intval($data['categorie_id'] ?? null),
            boolval($data['en_avant'] ?? false),
            boolval($data['actif'] ?? true),
            intval($data['id'])
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Produit mis à jour avec succès'
        ]);

    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la mise à jour du produit : ' . $e->getMessage()]);
    }
}

// 🔴 Suppression d’un produit
function deleteProduit() {
    global $pdo;

    try {
        parse_str(file_get_contents('php://input'), $data);
        
        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID du produit requis']);
            return;
        }

        $stmt = $pdo->prepare("DELETE FROM produits WHERE id = ?");
        $stmt->execute([intval($data['id'])]);

        echo json_encode([
            'success' => true,
            'message' => 'Produit supprimé avec succès'
        ]);

    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la suppression : ' . $e->getMessage()]);
    }
}
?>
