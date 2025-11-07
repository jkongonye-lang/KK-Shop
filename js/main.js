// Gestion du panier
class Panier {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('panier')) || [];
        this.updatePanierCount();
    }

    ajouterProduit(produit, quantite = 1) {
        const existingItem = this.items.find(item => item.id === produit.id);
        
        if (existingItem) {
            existingItem.quantite += quantite;
        } else {
            this.items.push({
                id: produit.id,
                nom: produit.nom,
                prix: produit.prix_promotion || produit.prix,
                image_url: produit.image_url,
                quantite: quantite
            });
        }
        
        this.sauvegarder();
        this.updatePanierCount();
        this.afficherNotification('Produit ajouté au panier !');
    }

    supprimerProduit(produitId) {
        this.items = this.items.filter(item => item.id !== produitId);
        this.sauvegarder();
        this.updatePanierCount();
    }

    viderPanier() {
        this.items = [];
        this.sauvegarder();
        this.updatePanierCount();
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.prix * item.quantite), 0);
    }

    getCount() {
        return this.items.reduce((count, item) => count + item.quantite, 0);
    }

    sauvegarder() {
        localStorage.setItem('panier', JSON.stringify(this.items));
    }

    updatePanierCount() {
        const countElement = document.getElementById('panier-count');
        if (countElement) {
            const count = this.getCount();
            countElement.textContent = count;
            countElement.style.display = count > 0 ? 'inline-block' : 'none';
        }
    }

    afficherNotification(message) {
        // Créer une notification toast
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 1rem 2rem;
            border-radius: 4px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialiser le panier
const panier = new Panier();

// Fonctions pour charger les produits
async function chargerProduitsEnAvant() {
    try {
        const response = await fetch('php/api/produits.php?en_avant=true');
        const result = await response.json();
        
        if (result.success) {
            afficherProduits(result.data, 'featured-products-grid');
        } else {
            console.error('Erreur:', result.error);
        }
    } catch (error) {
        console.error('Erreur de chargement:', error);
    }
}

function afficherProduits(produits, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    if (produits.length === 0) {
        container.innerHTML = '<p>Aucun produit disponible pour le moment.</p>';
        return;
    }
    
    produits.forEach(produit => {
        const produitHTML = creerHTMLProduit(produit);
        container.innerHTML += produitHTML;
    });
    
    // Ajouter les événements après le rendu
    ajouterEvenementsProduits();
}

function creerHTMLProduit(produit) {
    const prixAffichage = produit.prix_promotion 
        ? `
            <div class="product-price">
                <span class="price-current">${produit.prix_promotion} €</span>
                <span class="price-original">${produit.prix} €</span>
                <span class="price-discount">-${Math.round((1 - produit.prix_promotion/produit.prix) * 100)}%</span>
            </div>
        `
        : `<div class="price-current">${produit.prix} €</div>`;
    
    return `
        <div class="product-card" data-product-id="${produit.id}">
            <div class="product-image">
                ${produit.image_url ? 
                    `<img src="images/${produit.image_url}" alt="${produit.nom}" style="width:100%;height:100%;object-fit:cover;">` : 
                    '💎'
                }
            </div>
            <div class="product-info">
                <h3>${produit.nom}</h3>
                <p class="product-description">${produit.description || 'Bijoux de qualité'}</p>
                ${prixAffichage}
                <div class="stock-info">
                    <small>Stock: ${produit.quantite_stock}</small>
                </div>
                <button class="btn-add-cart" onclick="ajouterAuPanier(${produit.id})">
                    Ajouter au panier
                </button>
            </div>
        </div>
    `;
}

function ajouterEvenementsProduits() {
    // Événements supplémentaires si besoin
}

// Fonction globale pour ajouter au panier
async function ajouterAuPanier(produitId) {
    try {
        const response = await fetch('php/api/produits.php');
        const result = await response.json();
        
        if (result.success) {
            const produit = result.data.find(p => p.id == produitId);
            if (produit) {
                panier.ajouterProduit(produit);
            }
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
}

// Charger les produits au démarrage
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('featured-products-grid')) {
        chargerProduitsEnAvant();
    }
});