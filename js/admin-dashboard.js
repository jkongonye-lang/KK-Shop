class AdminDashboard {
    constructor() {
        this.verifierConnexion();
        this.initialiser();
    }

    verifierConnexion() {
        const session = JSON.parse(localStorage.getItem('admin_session'));
        if (!session || !session.connecte) {
            window.location.href = 'admin/login.html';
            return;
        }
    }

    initialiser() {
        this.chargerStatistiques();
        this.chargerDernieresCommandes();
        this.chargerProduitsPopulaires();
        this.chargerAlertes();
        this.setupEvenements();
    }

    chargerStatistiques() {
        const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
        const produits = JSON.parse(localStorage.getItem('produits')) || [];
        
        // Chiffre d'affaires du mois
        const maintenant = new Date();
        const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
        const caMois = commandes
            .filter(c => new Date(c.date) >= debutMois && c.statut_paiement === 'paye')
            .reduce((total, c) => total + c.commande.montant_total, 0);
        
        // Commandes en attente
        const commandesEnAttente = commandes.filter(c => c.statut === 'en_attente').length;
        
        // Total produits
        const totalProduits = produits.length;
        
        // Stock faible
        const stockFaible = produits.filter(p => p.quantite_stock < 5).length;

        document.getElementById('ca-total').textContent = `${caMois.toFixed(2)} €`;
        document.getElementById('commandes-total').textContent = commandesEnAttente;
        document.getElementById('produits-total').textContent = totalProduits;
        document.getElementById('stock-faible').textContent = stockFaible;
    }

    chargerDernieresCommandes() {
        const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
        const dernieresCommandes = commandes.slice(-5).reverse();
        
        const container = document.getElementById('dernieres-commandes');
        
        if (dernieresCommandes.length === 0) {
            container.innerHTML = '<p class="no-data">Aucune commande récente</p>';
            return;
        }

        container.innerHTML = dernieresCommandes.map(commande => `
            <div class="commande-item">
                <div class="commande-info">
                    <strong>CMD-${commande.id.toString().padStart(3, '0')}</strong>
                    <span>${commande.client.nom_complet}</span>
                </div>
                <div class="commande-details">
                    <span class="commande-montant">${commande.commande.montant_total} €</span>
                    <span class="statut-badge statut-${commande.statut}">${this.getStatutText(commande.statut)}</span>
                </div>
            </div>
        `).join('');
    }

    chargerProduitsPopulaires() {
        const produits = JSON.parse(localStorage.getItem('produits')) || [];
        const produitsPopulaires = produits
            .sort((a, b) => (b.quantite_vendue || 0) - (a.quantite_vendue || 0))
            .slice(0, 5);
        
        const container = document.getElementById('produits-populaires');
        
        if (produitsPopulaires.length === 0) {
            container.innerHTML = '<p class="no-data">Aucun produit</p>';
            return;
        }

        container.innerHTML = produitsPopulaires.map(produit => `
            <div class="produit-item">
                <div class="produit-info">
                    <strong>${produit.nom}</strong>
                    <span>Stock: ${produit.quantite_stock}</span>
                </div>
                <div class="produit-ventes">
                    <span>${produit.quantite_vendue || 0} ventes</span>
                </div>
            </div>
        `).join('');
    }

    chargerAlertes() {
        const produits = JSON.parse(localStorage.getItem('produits')) || [];
        const alertes = [];
        
        // Alertes stock faible
        const stockFaible = produits.filter(p => p.quantite_stock < 5);
        stockFaible.forEach(produit => {
            alertes.push({
                type: 'warning',
                message: `Stock faible: ${produit.nom} (${produit.quantite_stock} restants)`,
                produitId: produit.id
            });
        });

        // Alertes rupture de stock
        const ruptureStock = produits.filter(p => p.quantite_stock === 0);
        ruptureStock.forEach(produit => {
            alertes.push({
                type: 'danger',
                message: `Rupture de stock: ${produit.nom}`,
                produitId: produit.id
            });
        });

        const container = document.getElementById('alertes-container');
        
        if (alertes.length === 0) {
            container.innerHTML = '<p class="no-data">Aucune alerte</p>';
            return;
        }

        container.innerHTML = alertes.map(alerte => `
            <div class="alerte alerte-${alerte.type}">
                <span class="alerte-icon">${alerte.type === 'danger' ? '🚨' : '⚠️'}</span>
                <span class="alerte-message">${alerte.message}</span>
                ${alerte.produitId ? `<a href="admin/produits.html" class="btn-action btn-edit">Voir</a>` : ''}
            </div>
        `).join('');
    }

    getStatutText(statut) {
        const statuts = {
            'en_attente': 'En attente',
            'confirmee': 'Confirmée',
            'preparation': 'En préparation',
            'expediee': 'Expédiée',
            'livree': 'Livrée',
            'annulee': 'Annulée'
        };
        return statuts[statut] || statut;
    }

    setupEvenements() {
        // Déconnexion
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.deconnexion();
            });
        }
    }

    deconnexion() {
        localStorage.removeItem('admin_session');
        window.location.href = '/bijouterie_nelly/admin/login.html';
    }
}

// Initialisation
new AdminDashboard();