<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once '../connexion.php';

class PaiementReel {
    // Configuration des APIs réelles (à remplacer par tes vraies clés)
    private static $config = [
        'orange_money' => [
            'api_url' => 'https://api.orange.com/orange-money-webpay/cm/v1/webpayment',
            'merchant_key' => 'TON_CLE_MARCHAND_ORANGE',
            'merchant_code' => 'TON_CODE_MARCHAND',
            'currency' => 'XAF'
        ],
        'mtn_money' => [
            'api_url' => 'https://developer.mtn.cm/OnlinePayment/process',
            'api_key' => 'TON_API_KEY_MTN',
            'merchant_id' => 'TON_MERCHANT_ID',
            'currency' => 'XAF'
        ]
    ];

    public static function effectuerPaiementOrangeMoney($numero, $montant, $description, $commandeId) {
        $config = self::$config['orange_money'];
        
        // Convertir en XAF (Francs CFA)
        $montantXAF = self::convertirEuroEnXAF($montant);
        
        // Préparer la requête pour Orange Money
        $data = [
            'merchant_key' => $config['merchant_key'],
            'currency' => $config['currency'],
            'order_id' => 'CMD_' . $commandeId,
            'amount' => $montantXAF,
            'return_url' => 'https://bijouterie-nelly.com/paiement/success',
            'cancel_url' => 'https://bijouterie-nelly.com/paiement/cancel',
            'notify_url' => 'https://bijouterie-nelly.com/api/notifications/orange',
            'lang' => 'fr',
            'reference' => 'Bijouterie Nelly - ' . $description
        ];

        try {
            // Appel API Orange Money réelle
            $response = self::callAPI($config['api_url'], $data, [
                'Authorization: Bearer ' . self::getOrangeToken(),
                'Content-Type: application/json'
            ]);

            return [
                'success' => true,
                'transaction_id' => $response['payment_url'] ?? 'OM_' . time(),
                'message' => 'Paiement Orange Money initié',
                'payment_url' => $response['payment_url'] ?? '',
                'message_utilisateur' => 'Redirection vers Orange Money...'
            ];

        } catch (Exception $e) {
            return [
                'success' => false,
                'error' => 'Erreur API Orange Money',
                'message_utilisateur' => 'Service Orange Money temporairement indisponible'
            ];
        }
    }

    public static function effectuerPaiementMTNMoney($numero, $montant, $description, $commandeId) {
        $config = self::$config['mtn_money'];
        
        // Convertir en XAF
        $montantXAF = self::convertirEuroEnXAF($montant);
        
        // Préparer la requête pour MTN Mobile Money
        $data = [
            'amount' => (string)$montantXAF,
            'currency' => $config['currency'],
            'externalId' => (string)$commandeId,
            'payer' => [
                'partyIdType' => 'MSISDN',
                'partyId' => self::formaterNumeroMTN($numero)
            ],
            'payerMessage' => 'Paiement Bijouterie Nelly',
            'payeeNote' => $description
        ];

        try {
            // Appel API MTN réelle
            $response = self::callAPI($config['api_url'], $data, [
                'Authorization: Bearer ' . self::getMTNToken(),
                'X-Reference-Id: ' . uniqid(),
                'Content-Type: application/json',
                'Ocp-Apim-Subscription-Key: ' . $config['api_key']
            ]);

            return [
                'success' => true,
                'transaction_id' => $response['transaction_ref'] ?? 'MTN_' . time(),
                'message' => 'Paiement MTN Money initié',
                'message_utilisateur' => 'Demande de paiement envoyée à votre téléphone'
            ];

        } catch (Exception $e) {
            return [
                'success' => false,
                'error' => 'Erreur API MTN Money',
                'message_utilisateur' => 'Service MTN Money temporairement indisponible'
            ];
        }
    }

    private static function callAPI($url, $data, $headers = []) {
        $ch = curl_init();
        
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_SSL_VERIFYPEER => false
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        
        curl_close($ch);

        if ($error) {
            throw new Exception('Erreur CURL: ' . $error);
        }

        $decoded = json_decode($response, true);
        
        if ($httpCode !== 200 && $httpCode !== 201) {
            throw new Exception('Erreur HTTP: ' . $httpCode);
        }

        return $decoded ?: ['raw' => $response];
    }

    private static function getOrangeToken() {
        // En production, tu dois obtenir un token OAuth2 d'Orange
        // Pour le moment, on utilise un token factice
        return 'TON_TOKEN_ORANGE_ICI';
    }

    private static function getMTNToken() {
        // En production, tu dois obtenir un token d'accès MTN
        return 'TON_TOKEN_MTN_ICI';
    }

    private static function convertirEuroEnXAF($montantEUR) {
        // Taux de change approximatif (1 EUR = 655 XAF)
        return intval($montantEUR * 655);
    }

    private static function formaterNumeroMTN($numero) {
        // Format: 2376XXXXXXX (sans le +)
        return str_replace('+', '', $numero);
    }
}

// Point d'entrée de l'API
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $numero = $input['numero'] ?? '';
    $montant = floatval($input['montant'] ?? 0);
    $operateur = $input['operateur'] ?? '';
    $commandeId = $input['commande_id'] ?? time();

    // Validation
    if (empty($numero) || $montant <= 0 || empty($operateur)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Données invalides']);
        exit;
    }

    // Effectuer le paiement réel
    switch ($operateur) {
        case 'orange_money':
            $resultat = PaiementReel::effectuerPaiementOrangeMoney($numero, $montant, 'Commande Bijouterie Nelly', $commandeId);
            break;
        case 'mtn_money':
            $resultat = PaiementReel::effectuerPaiementMTNMoney($numero, $montant, 'Commande Bijouterie Nelly', $commandeId);
            break;
        default:
            $resultat = ['success' => false, 'error' => 'Opérateur non supporté'];
    }

    echo json_encode($resultat);
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
}
?>