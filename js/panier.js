class PanierManager {
    constructor() {
        this.panier = JSON.parse(localStorage.getItem('panier')) || [];
        this.fraisLivraison = 0;
        this.initialiser();
    }

    initialiser() {
        this.afficherPanier();
        this.calculerTotaux();
        this.setupEvenements();
    }

    afficherPanier() {
        const container = document.getElementById('panier-items-container');
        const panierVide = document.getElementById('panier-vide');

        if (this.panier.length === 0) {
            container.innerHTML = '';
            panierVide.style.display = 'block';
            return;
        }

        panierVide.style.display = 'none';
        container.innerHTML = this.panier.map(item => this.creerHTMLItem(item)).join('');
    }

    creerHTMLItem(item) {
        const sousTotal = item.prix * item.quantite;
        
        return `
            <div class="panier-item" data-product-id="${item.id}">
                <div class="panier-item-image">
                    ${item.image_url ? 
                        `<img src="images/${item.image_url}" alt="${item.nom}">` : 
                        '💎'
                    }
                </div>
                
                <div class="panier-item-info">
                    <h4>${item.nom}</h4>
                    <div class="panier-item-price">${item.prix} €</div>
                </div>
                
                <div class="panier-item-quantity">
                    <button class="quantity-btn" onclick="panierManager.modifierQuantite(${item.id}, -1)">-</button>
                    <input type="number" class="quantity-input" value="${item.quantite}" 
                           min="1" max="10" onchange="panierManager.changerQuantite(${item.id}, this.value)">
                    <button class="quantity-btn" onclick="panierManager.modifierQuantite(${item.id}, 1)">+</button>
                </div>
                
                <div class="panier-item-actions">
                    <div class="panier-item-subtotal">${sousTotal} €</div>
                    <button class="panier-item-remove" onclick="panierManager.supprimerItem(${item.id})">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }

    modifierQuantite(productId, changement) {
        const item = this.panier.find(item => item.id === productId);
        if (item) {
            const nouvelleQuantite = item.quantite + changement;
            if (nouvelleQuantite >= 1 && nouvelleQuantite <= 10) {
                item.quantite = nouvelleQuantite;
                this.sauvegarder();
                this.afficherPanier();
                this.calculerTotaux();
            }
        }
    }

    changerQuantite(productId, nouvelleQuantite) {
        const quantite = parseInt(nouvelleQuantite);
        if (quantite >= 1 && quantite <= 10) {
            const item = this.panier.find(item => item.id === productId);
            if (item) {
                item.quantite = quantite;
                this.sauvegarder();
                this.afficherPanier();
                this.calculerTotaux();
            }
        }
    }

    supprimerItem(productId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
            this.panier = this.panier.filter(item => item.id !== productId);
            this.sauvegarder();
            this.afficherPanier();
            this.calculerTotaux();
            
            // Mettre à jour le compteur du panier
            if (typeof panier !== 'undefined') {
                panier.updatePanierCount();
            }
        }
    }

    calculerTotaux() {
        const sousTotal = this.panier.reduce((total, item) => total + (item.prix * item.quantite), 0);
        const total = sousTotal + this.fraisLivraison;

        document.getElementById('sous-total').textContent = `${sousTotal.toFixed(2)} €`;
        document.getElementById('total-commande').textContent = `${total.toFixed(2)} €`;
        
        // Mettre à jour le bouton de commande
        const btnCommander = document.getElementById('btn-commander');
        if (btnCommander) {
            btnCommander.disabled = this.panier.length === 0;
        }
    }

    calculerFraisLivraison() {
        const selectVille = document.getElementById('ville-livraison');
        if (selectVille) {
            switch(selectVille.value) {
                case 'yaounde':
                    this.fraisLivraison = 0;
                    break;
                case 'douala':
                    this.fraisLivraison = 1.5; // 1500 FCFA ≈ 1.5€
                    break;
                case 'autres':
                    this.fraisLivraison = 3; // 3000 FCFA ≈ 3€
                    break;
                default:
                    this.fraisLivraison = 0;
            }
            
            document.getElementById('frais-livraison').textContent = `${this.fraisLivraison.toFixed(2)} €`;
            this.calculerTotaux();
        }
    }

    sauvegarder() {
        localStorage.setItem('panier', JSON.stringify(this.panier));
    }

    setupEvenements() {
        // Calcul des frais de livraison au changement
        const selectVille = document.getElementById('ville-livraison');
        if (selectVille) {
            selectVille.addEventListener('change', () => {
                this.calculerFraisLivraison();
            });
        }
    }

    passerCommande() {
        if (this.panier.length === 0) {
            alert('Votre panier est vide !');
            return;
        }

        // Sauvegarder les frais de livraison pour la page de commande
        const selectVille = document.getElementById('ville-livraison');
        const villeLivraison = selectVille ? selectVille.value : 'yaounde';
        
        localStorage.setItem('frais_livraison', this.fraisLivraison.toString());
        localStorage.setItem('ville_livraison', villeLivraison);

        // Rediriger vers la page de commande
        window.location.href = 'commande.html';
    }
}

// Initialisation
const panierManager = new PanierManager();

// Fonctions globales
window.calculerFraisLivraison = () => panierManager.calculerFraisLivraison();
window.passerCommande = () => panierManager.passerCommande();