<?php
header('Content-Type: application/json');

// Vérifier si c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

// Vérifier si un fichier a été uploadé
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'Aucun fichier uploadé ou erreur d\'upload']);
    exit;
}

$file = $_FILES['image'];

// Validation du type de fichier
$allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
if (!in_array($file['type'], $allowed_types)) {
    http_response_code(400);
    echo json_encode(['error' => 'Type de fichier non autorisé. Formats acceptés: JPG, PNG, GIF, WebP']);
    exit;
}

// Validation de la taille (2MB max)
$max_size = 2 * 1024 * 1024; // 2MB en bytes
if ($file['size'] > $max_size) {
    http_response_code(400);
    echo json_encode(['error' => 'Fichier trop volumineux. Taille maximum: 2MB']);
    exit;
}

// Créer le dossier images s'il n'existe pas
$upload_dir = '../images/';
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}

// Générer un nom de fichier unique
$file_extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$file_name = uniqid() . '_' . time() . '.' . $file_extension;
$file_path = $upload_dir . $file_name;

// Déplacer le fichier uploadé
if (move_uploaded_file($file['tmp_name'], $file_path)) {
    // Réussite
    echo json_encode([
        'success' => true,
        'file_name' => $file_name,
        'file_path' => 'images/' . $file_name,
        'message' => 'Image uploadée avec succès'
    ]);
} else {
    // Échec
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de l\'upload du fichier']);
}
?>