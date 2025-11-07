<?php
// Configuration des APIs de paiement
return [
    'orange_money' => [
        'actif' => true,
        'sandbox' => true, // Mettre à false en production
        'merchant_key' => 'TON_CLE_MARCHAND',
        'api_url_sandbox' => 'https://api-sandbox.orange.com/payment',
        'api_url_production' => 'https://api.orange.com/payment',
        'frais' => 1.5 // 1.5% de frais
    ],
    'mtn_money' => [
        'actif' => true, 
        'sandbox' => true,
        'subscription_key' => 'TON_SUBSCRIPTION_KEY',
        'api_url_sandbox' => 'https://sandbox.momodeveloper.mtn.com',
        'api_url_production' => 'https://momodeveloper.mtn.com',
        'frais' => 2.0 // 2.0% de frais
    ]
];
?>