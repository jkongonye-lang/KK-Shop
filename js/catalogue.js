class CatalogueManager {
    constructor() {
        this.produits = [];
        this.produitsFiltres = [];
        this.categories = [];
        this.filtres = {
            recherche: '',
            categorie: '',
            prix: '',
            tri: 'date_desc'
        };
        this.vue = 'grid';
        this.pageActuelle = 1;
        this.produitsParPage = 12;
        
        this.initialiser();
    }

    async initialiser() {
        await this.chargerCategories();
        await this.chargerProduits();
        this.afficherProduits();
        this.setupEvenements();
    }

    async chargerProduits() {
        try {
            const response = await fetch('php/api/produits.php');
            const result = await response.json();
            
            if (result.success) {
                this.produits = result.data;
                this.appliquerFiltres();
            } else {
                console.error('Erreur:', result.error);
            }
        } catch (error) {
            console.error('Erreur de chargement:', error);
        }
    }

    async chargerCategories() {
        try {
            // Pour l'instant, on utilise des catégories statiques
            // Plus tard, on créera une API pour les catégories
            this.categories = [
                { id: 1, nom: 'Colliers' },
                { id: 2, nom: 'Bracelets' },
                { id: 3, nom: 'Boucles d\'oreilles' },
                { id: 4, nom: 'Bagues' },
                { id: 5, nom: 'Montres' }
            ];
            
            this.remplirSelectCategories();
        } catch (error) {
            console.error('Erreur de chargement des catégories:', error);
        }
    }

    remplirSelectCategories() {
        const select = document.getElementById('categorie-filter');
        if (select) {
            select.innerHTML = '<option value="">Toutes les catégories</option>';
            this.categories.forEach(categorie => {
                select.innerHTML += `<option value="${categorie.id}">${categorie.nom}</option>`;
            });
        }
    }

    appliquerFiltres() {
        let produitsFiltres = [...this.produits];

        // Filtre recherche
        if (this.filtres.recherche) {
            const recherche = this.filtres.recherche.toLowerCase();
            produitsFiltres = produitsFiltres.filter(produit =>
                produit.nom.toLowerCase().includes(recherche) ||
                produit.description.toLowerCase().includes(recherche)
            );
        }

        // Filtre catégorie
        if (this.filtres.categorie) {
            produitsFiltres = produitsFiltres.filter(produit =>
                produit.categorie_id == this.filtres.categorie
            );
        }

        // Filtre prix
        if (this.filtres.prix) {
            produitsFiltres = produitsFiltres.filter(produit => {
                const prix = produit.prix_promotion || produit.prix;
                switch(this.filtres.prix) {
                    case '0-50': return prix <= 50;
                    case '50-100': return prix > 50 && prix <= 100;
                    case '100-200': return prix > 100 && prix <= 200;
                    case '200-500': return prix > 200 && prix <= 500;
                    case '500+': return prix > 500;
                    default: return true;
                }
            });
        }

        // Tri
        produitsFiltres.sort((a, b) => {
            switch(this.filtres.tri) {
                case 'prix_asc':
                    return (a.prix_promotion || a.prix) - (b.prix_promotion || b.prix);
                case 'prix_desc':
                    return (b.prix_promotion || b.prix) - (a.prix_promotion || a.prix);
                case 'nom_asc':
                    return a.nom.localeCompare(b.nom);
                case 'date_desc':
                default:
                    return new Date(b.date_creation) - new Date(a.date_creation);
            }
        });

        this.produitsFiltres = produitsFiltres;
        this.pageActuelle = 1; // Retour à la première page après filtrage
    }

    afficherProduits() {
        const container = document.getElementById('catalogue-container');
        if (!container) return;

        // Calculer les produits à afficher pour la page actuelle
        const debut = (this.pageActuelle - 1) * this.produitsParPage;
        const fin = debut + this.produitsParPage;
        const produitsPage = this.produitsFiltres.slice(debut, fin);

        // Appliquer la classe de vue
        container.className = `products-grid ${this.vue === 'list' ? 'list-view' : ''}`;

        if (produitsPage.length === 0) {
            container.innerHTML = `
                <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <h3>Aucun produit trouvé</h3>
                    <p>Essayez de modifier vos critères de recherche</p>
                    <button onclick="catalogue.reinitialiserFiltres()" class="btn btn-primary">
                        Voir tous les produits
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = produitsPage.map(produit => this.creerHTMLProduit(produit)).join('');
        }

        this.afficherInfosResultats();
        this.afficherPagination();
        this.ajouterEvenementsProduits();
    }

    creerHTMLProduit(produit) {
        const prixAffichage = produit.prix_promotion 
            ? `
                <div class="product-price">
                    <span class="price-current">${produit.prix_promotion} €</span>
                    <span class="price-original">${produit.prix} €</span>
                    <span class="price-discount">-${Math.round((1 - produit.prix_promotion/produit.prix) * 100)}%</span>
                </div>
            `
            : `<div class="price-current">${produit.prix} €</div>`;

        const badgePromo = produit.prix_promotion ? '<div class="product-badge">PROMO</div>' : '';
        const badgeStockFaible = produit.quantite_stock < 5 ? '<div class="product-badge stock-low">STOCK FAIBLE</div>' : '';

        const stockClass = produit.quantite_stock < 5 ? 'stock-low' : '';
        const stockText = produit.quantite_stock > 0 
            ? `En stock: ${produit.quantite_stock}` 
            : 'Rupture de stock';

        return `
            <div class="product-card" data-product-id="${produit.id}">
                ${badgePromo}
                ${badgeStockFaible}
                <div class="product-image" onclick="catalogue.afficherDetailsProduit(${produit.id})">
                    ${produit.image_url ? 
                        `<img src="images/${produit.image_url}" alt="${produit.nom}" style="width:100%;height:100%;object-fit:cover;cursor:pointer;">` : 
                        '💎'
                    }
                </div>
                <div class="product-info">
                    <h3 onclick="catalogue.afficherDetailsProduit(${produit.id})" style="cursor:pointer;">${produit.nom}</h3>
                    <p class="product-description" style="${this.vue === 'grid' ? 'display:none;' : ''}">
                        ${produit.description || 'Bijoux de qualité'}
                    </p>
                    ${prixAffichage}
                    <div class="stock-info ${stockClass}">
                        <small>${stockText}</small>
                    </div>
                    <button class="btn-add-cart" onclick="ajouterAuPanier(${produit.id})" 
                            ${produit.quantite_stock === 0 ? 'disabled' : ''}>
                        ${produit.quantite_stock === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
                    </button>
                </div>
            </div>
        `;
    }

    afficherInfosResultats() {
        const infoElement = document.getElementById('results-info');
        if (infoElement) {
            const total = this.produitsFiltres.length;
            const debut = (this.pageActuelle - 1) * this.produitsParPage + 1;
            const fin = Math.min(this.pageActuelle * this.produitsParPage, total);
            
            infoElement.textContent = total === 0 
                ? 'Aucun produit trouvé' 
                : `Affichage de ${debut} à ${fin} sur ${total} produit${total > 1 ? 's' : ''}`;
        }
    }

    afficherPagination() {
        const paginationElement = document.getElementById('pagination');
        if (!paginationElement) return;

        const totalPages = Math.ceil(this.produitsFiltres.length / this.produitsParPage);
        
        if (totalPages <= 1) {
            paginationElement.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // Bouton précédent
        if (this.pageActuelle > 1) {
            paginationHTML += `<button onclick="catalogue.changerPage(${this.pageActuelle - 1})">‹ Précédent</button>`;
        }

        // Pages
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.pageActuelle - 1 && i <= this.pageActuelle + 1)) {
                paginationHTML += `
                    <button onclick="catalogue.changerPage(${i})" 
                            class="${i === this.pageActuelle ? 'active' : ''}">
                        ${i}
                    </button>
                `;
            } else if (i === this.pageActuelle - 2 || i === this.pageActuelle + 2) {
                paginationHTML += `<span>...</span>`;
            }
        }

        // Bouton suivant
        if (this.pageActuelle < totalPages) {
            paginationHTML += `<button onclick="catalogue.changerPage(${this.pageActuelle + 1})">Suivant ›</button>`;
        }

        paginationElement.innerHTML = paginationHTML;
    }

    changerPage(page) {
        this.pageActuelle = page;
        this.afficherProduits();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async afficherDetailsProduit(produitId) {
        try {
            const response = await fetch('php/api/produits.php');
            const result = await response.json();
            
            if (result.success) {
                const produit = result.data.find(p => p.id == produitId);
                if (produit) {
                    this.ouvrirModalProduit(produit);
                }
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    }

    ouvrirModalProduit(produit) {
        const modal = document.getElementById('product-modal');
        const details = document.getElementById('modal-product-details');
        
        const prixAffichage = produit.prix_promotion 
            ? `
                <div class="product-price" style="font-size: 1.5rem; margin: 1rem 0;">
                    <span class="price-current">${produit.prix_promotion} €</span>
                    <span class="price-original" style="font-size: 1.2rem;">${produit.prix} €</span>
                    <span class="price-discount">-${Math.round((1 - produit.prix_promotion/produit.prix) * 100)}%</span>
                </div>
            `
            : `<div class="price-current" style="font-size: 1.5rem; margin: 1rem 0;">${produit.prix} €</div>`;

        details.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                <div class="product-image" style="height: 300px;">
                    ${produit.image_url ? 
                        `<img src="images/${produit.image_url}" alt="${produit.nom}" style="width:100%;height:100%;object-fit:cover;">` : 
                        '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:4rem;">💎</div>'
                    }
                </div>
                <div>
                    <h2>${produit.nom}</h2>
                    <p style="margin: 1rem 0; line-height: 1.6;">${produit.description || 'Bijoux de qualité'}</p>
                    ${prixAffichage}
                    <div class="stock-info" style="margin: 1rem 0;">
                        <strong>Stock disponible:</strong> ${produit.quantite_stock}
                    </div>
                    <button class="btn-add-cart" style="width: 100%; padding: 1rem; font-size: 1.1rem;" 
                            onclick="ajouterAuPanier(${produit.id}); fermerModal()">
                        Ajouter au panier - ${produit.prix_promotion || produit.prix} €
                    </button>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    setupEvenements() {
        // Recherche en temps réel
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filtres.recherche = e.target.value;
                this.appliquerFiltres();
                this.afficherProduits();
            });
        }

        // Fermer modal
        const modal = document.getElementById('product-modal');
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    // Méthodes appelées depuis HTML
    filtrerProduits() {
        this.filtres.categorie = document.getElementById('categorie-filter').value;
        this.filtres.prix = document.getElementById('prix-filter').value;
        this.filtres.tri = document.getElementById('tri-filter').value;
        
        this.appliquerFiltres();
        this.afficherProduits();
    }

    rechercherProduits() {
        const searchInput = document.getElementById('search-input');
        this.filtres.recherche = searchInput.value;
        this.appliquerFiltres();
        this.afficherProduits();
    }

    reinitialiserFiltres() {
        this.filtres = {
            recherche: '',
            categorie: '',
            prix: '',
            tri: 'date_desc'
        };
        
        document.getElementById('search-input').value = '';
        document.getElementById('categorie-filter').value = '';
        document.getElementById('prix-filter').value = '';
        document.getElementById('tri-filter').value = 'date_desc';
        
        this.appliquerFiltres();
        this.afficherProduits();
    }

    changerVue(type) {
        this.vue = type;
        
        // Mettre à jour les boutons de vue
        document.getElementById('view-grid').classList.toggle('active', type === 'grid');
        document.getElementById('view-list').classList.toggle('active', type === 'list');
        
        this.afficherProduits();
    }
}

// Fonctions globales
function fermerModal() {
    document.getElementById('product-modal').style.display = 'none';
}

// Initialisation
const catalogue = new CatalogueManager();

// Rendre les fonctions accessibles globalement
window.filtrerProduits = () => catalogue.filtrerProduits();
window.rechercherProduits = () => catalogue.rechercherProduits();
window.reinitialiserFiltres = () => catalogue.reinitialiserFiltres();
window.changerVue = (type) => catalogue.changerVue(type);