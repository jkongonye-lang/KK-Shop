class ConfirmationManager {
    constructor() {
        this.commandeId = new URLSearchParams(window.location.search).get('id');
        this.initialiser();
    }

    initialiser() {
        if (this.commandeId) {
            this.afficherDetailsCommande();
        } else {
            this.afficherCommandeRecente();
        }
        
        // Vider le panier
        localStorage.removeItem('panier');
        if (typeof panier !== 'undefined') {
            panier.updatePanierCount();
        }
    }

    afficherDetailsCommande() {
        const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
        const commande = commandes.find(c => c.id == this.commandeId);
        
        if (commande) {
            this.remplirDetails(commande);
        } else {
            this.afficherErreur();
        }
    }

    afficherCommandeRecente() {
        const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
        if (commandes.length > 0) {
            const derniereCommande = commandes[commandes.length - 1];
            this.remplirDetails(derniereCommande);
        } else {
            this.afficherErreur();
        }
    }

    remplirDetails(commande) {
        document.getElementById('numero-commande').textContent = `CMD-${commande.id.toString().padStart(3, '0')}`;
        document.getElementById('date-commande').textContent = this.formaterDate(commande.date);
        document.getElementById('total-paye').textContent = `${commande.commande.montant_total.toFixed(2)} €`;
        document.getElementById('adresse-livraison').textContent = commande.client.adresse;
        document.getElementById('methode-paiement').textContent = this.getMethodePaiement(commande.commande.methode_paiement);
        document.getElementById('numero-paiement').textContent = commande.commande.numero_paiement;
        
        // Calculer le délai de livraison
        const delai = this.calculerDelaiLivraison(commande.client.ville);
        document.getElementById('delai-estime').textContent = delai;
    }

    formaterDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getMethodePaiement(methode) {
        const methodes = {
            'orange_money': 'Orange Money',
            'mtn_money': 'MTN Mobile Money'
        };
        return methodes[methode] || methode;
    }

    calculerDelaiLivraison(ville) {
        const delais = {
            'yaounde': '1-2 jours ouvrables',
            'douala': '2-3 jours ouvrables',
            'bafoussam': '3-4 jours ouvrables',
            'garoua': '4-5 jours ouvrables',
            'maroua': '4-5 jours ouvrables',
            'autres': '3-5 jours ouvrables'
        };
        return delais[ville] || '3-5 jours ouvrables';
    }

    afficherErreur() {
        document.querySelector('.confirmation-card').innerHTML = `
            <div class="confirmation-header">
                <div class="confirmation-icon">❌</div>
                <h1>Commande non trouvée</h1>
                <p class="confirmation-subtitle">Nous n'avons pas pu trouver les détails de votre commande</p>
            </div>
            <div class="confirmation-actions">
                <a href="produits.html" class="btn btn-primary">Voir le catalogue</a>
                <a href="index.html" class="btn btn-secondary">Retour à l'accueil</a>
            </div>
        `;
    }
}

// Initialisation
new ConfirmationManager();