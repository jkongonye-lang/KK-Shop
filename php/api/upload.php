<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Debug
error_log("=== UPLOAD DEBUG ===");
error_log("FILES: " . print_r($_FILES, true));

if (!isset($_FILES['image'])) {
    echo json_encode(['error' => 'Aucun fichier reçu']);
    exit;
}

$file = $_FILES['image'];

// Vérifier erreur upload
if ($file['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['error' => 'Erreur upload: ' . $file['error']]);
    exit;
}

// Dossier de destination
$uploadDir = '../images/';

// Créer le dossier si besoin
if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0755, true)) {
        echo json_encode(['error' => 'Impossible de créer le dossier images']);
        exit;
    }
}

// Vérifier permissions
if (!is_writable($uploadDir)) {
    echo json_encode(['error' => 'Dossier images non accessible en écriture']);
    exit;
}

// Générer nom unique
$fileExtension = pathinfo($file['name'], PATHINFO_EXTENSION);
$fileName = uniqid() . '.' . $fileExtension;
$filePath = $uploadDir . $fileName;

// Déplacer le fichier
if (move_uploaded_file($file['tmp_name'], $filePath)) {
    echo json_encode([
        'success' => true,
        'file_name' => $fileName,
        'message' => 'Upload réussi'
    ]);
} else {
    echo json_encode(['error' => 'Erreur lors du déplacement du fichier']);
}
?>