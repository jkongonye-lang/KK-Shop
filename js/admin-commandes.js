class AdminCommandes {
    constructor() {
        this.verifierConnexion();
        this.commandes = JSON.parse(localStorage.getItem('commandes')) || [];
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
        this.afficherCommandes();
        this.setupEvenements();
    }

    afficherCommandes() {
        const tbody = document.getElementById('commandes-table-body');
        
        if (this.commandes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">Aucune commande</td></tr>';
            return;
        }

        tbody.innerHTML = this.commandes.map(commande => `
            <tr>
                <td>
                    <strong>CMD-${commande.id.toString().padStart(3, '0')}</strong>
                </td>
                <td>
                    <div>${commande.client.nom_complet}</div>
                    <small>${commande.client.telephone}</small>
                </td>
                <td>${this.formaterDate(commande.date)}</td>
                <td>${commande.commande.montant_total.toFixed(2)} €</td>
                <td>
                    <span class="statut-badge statut-${commande.statut}">
                        ${this.getStatutText(commande.statut)}
                    </span>
                </td>
                <td>
                    <span class="statut-badge ${commande.statut_paiement === 'paye' ? 'statut-confirmee' : 'statut-en_attente'}">
                        ${commande.statut_paiement === 'paye' ? 'Payé' : 'En attente'}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-action btn-view" onclick="adminCommandes.voirCommande(${commande.id})">
                        👁️
                    </button>
                    <button class="btn-action btn-edit" onclick="adminCommandes.editerCommande(${commande.id})">
                        ✏️
                    </button>
                </td>
            </tr>
        `).join('');
    }

    formaterDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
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

    voirCommande(id) {
        const commande = this.commandes.find(c => c.id == id);
        if (commande) {
            this.ouvrirModalCommande(commande);
        }
    }

    ouvrirModalCommande(commande) {
        const modal = document.getElementById('modal-commande');
        
        document.getElementById('modal-commande-numero').textContent = `CMD-${commande.id.toString().padStart(3, '0')}`;
        document.getElementById('detail-date').textContent = this.formaterDate(commande.date);
        document.getElementById('detail-statut').textContent = this.getStatutText(commande.statut);
        document.getElementById('detail-total').textContent = `${commande.commande.montant_total.toFixed(2)} €`;
        document.getElementById('detail-client-nom').textContent = commande.client.nom_complet;
        document.getElementById('detail-client-telephone').textContent = commande.client.telephone;
        document.getElementById('detail-client-adresse').textContent = commande.client.adresse;
        
        // Articles
        const articlesContainer = document.getElementById('detail-articles');
        articlesContainer.innerHTML = commande.commande.articles.map(article => `
            <div class="article-commande">
                <div class="article-info">
                    <strong>${article.nom}</strong>
                    <div>Prix unitaire: ${article.prix} €</div>
                </div>
                <div class="article-quantite">
                    Quantité: ${article.quantite}
                </div>
                <div class="article-sous-total">
                    ${(article.prix * article.quantite).toFixed(2)} €
                </div>
            </div>
        `).join('');

        // Statut actuel
        document.getElementById('nouveau-statut').value = commande.statut;
        
        modal.style.display = 'block';
    }

    changerStatutCommande() {
        const nouveauStatut = document.getElementById('nouveau-statut').value;
        const commandeId = document.querySelector('#modal-commande-numero').textContent.replace('CMD-', '');
        
        const commande = this.commandes.find(c => c.id == commandeId);
        if (commande) {
            commande.statut = nouveauStatut;
            localStorage.setItem('commandes', JSON.stringify(this.commandes));
            this.afficherCommandes();
            this.fermerModalCommande();
            alert('Statut de la commande mis à jour !');
        }
    }

    fermerModalCommande() {
        document.getElementById('modal-commande').style.display = 'none';
    }

    filtrerCommandes() {
        // Implémentation du filtrage
        console.log('Filtrage des commandes...');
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

        // Fermer modal
        const modal = document.getElementById('modal-commande');
        const closeBtn = document.querySelector('#modal-commande .close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.fermerModalCommande());
        }

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.fermerModalCommande();
            }
        });
    }

    deconnexion() {
        localStorage.removeItem('admin_session');
        window.location.href = '/bijouterie_nelly/admin/login.html';
    }
}

// Initialisation
const adminCommandes = new AdminCommandes();

// Fonctions globales
window.filtrerCommandes = () => adminCommandes.filtrerCommandes();
window.changerStatutCommande = () => adminCommandes.changerStatutCommande();