class AdminProduits {
    constructor() {
        this.produits = [];
        this.categories = [];
        this.fichierImage = null;
        this.initialiser();
        
    }

    async initialiser() {
        await this.chargerCategories();
        await this.chargerProduits();
        this.setupModal(); // ← Ajouter cette ligne
        this.setupEvenements();
    }

    async chargerCategories() {
        // Catégories statiques pour l'instant
        this.categories = [
            { id: 1, nom: 'Colliers' },
            { id: 2, nom: 'Bracelets' },
            { id: 3, nom: 'Boucles d\'oreilles' },
            { id: 4, nom: 'Bagues' },
            { id: 5, nom: 'Montres' }
        ];
        this.remplirSelectCategories();
    }

    async chargerProduits() {
        try {
            const response = await fetch('../php/api/produits.php');
            const result = await response.json();
            
            if (result.success) {
                this.produits = result.data;
                this.afficherProduits();
            } else {
                console.error('Erreur:', result.error);
            }
        } catch (error) {
            console.error('Erreur chargement produits:', error);
        }
    }

    remplirSelectCategories() {
        const select = document.getElementById('produit-categorie');
        if (select) {
            this.categories.forEach(categorie => {
                const option = document.createElement('option');
                option.value = categorie.id;
                option.textContent = categorie.nom;
                select.appendChild(option);
            });
        }
    }

    afficherProduits() {
        const tbody = document.getElementById('produits-table-body');
        
        if (this.produits.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7">Aucun produit</td></tr>';
            return;
        }

        tbody.innerHTML = this.produits.map(produit => `
            <tr>
                <td>
                    ${produit.image_url ? 
                        `<img src="../images/${produit.image_url}" alt="${produit.nom}" style="width: 50px; height: 50px; object-fit: cover;">` : 
                        '💎'
                    }
                </td>
                <td>${produit.nom}</td>
                <td>${this.getCategorieNom(produit.categorie_id)}</td>
                <td>${produit.prix} €</td>
                <td>${produit.quantite_stock}</td>
                <td>${produit.actif ? 'Actif' : 'Inactif'}</td>
                <td>
                    <button onclick="adminProduits.editerProduit(${produit.id})">✏️</button>
                    <button onclick="adminProduits.supprimerProduit(${produit.id})">🗑️</button>
                </td>
            </tr>
        `).join('');
    }

    getCategorieNom(categorieId) {
        const categorie = this.categories.find(c => c.id == categorieId);
        return categorie ? categorie.nom : 'Non catégorisé';
    }
    // Ajoute cette méthode dans la classe AdminProduits
editerProduit(id) {
    console.log('Édition produit:', id);
    const produit = this.produits.find(p => p.id == id);
    if (produit) {
        this.ouvrirModalProduit(produit);
    } else {
        console.error('Produit non trouvé:', id);
    }
}

    ouvrirModalProduit(produit = null) {
        const modal = document.getElementById('modal-produit');
        const titre = document.getElementById('modal-produit-titre');
        
        if (produit) {
            titre.textContent = 'Modifier le produit';
            this.remplirFormulaire(produit);
        } else {
            titre.textContent = 'Ajouter un produit';
            this.viderFormulaire();
        }
        
        modal.style.display = 'block';
    }

    remplirFormulaire(produit) {
        document.getElementById('produit-id').value = produit.id;
        document.getElementById('produit-nom').value = produit.nom;
        document.getElementById('produit-description').value = produit.description || '';
        document.getElementById('produit-prix').value = produit.prix;
        document.getElementById('produit-prix-promo').value = produit.prix_promotion || '';
        document.getElementById('produit-stock').value = produit.quantite_stock;
        document.getElementById('produit-image-url').value = produit.image_url || '';
        document.getElementById('produit-categorie').value = produit.categorie_id || '';
        document.getElementById('produit-en-avant').checked = produit.en_avant == 1;
        document.getElementById('produit-actif').checked = produit.actif == 1;

        // Afficher l'image existante
        if (produit.image_url) {
            this.afficherImageExistante(produit.image_url);
        }
    }

    afficherImageExistante(imageUrl) {
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');
        previewImg.src = `../images/${imageUrl}`;
        preview.style.display = 'block';
    }

    viderFormulaire() {
        document.getElementById('form-produit').reset();
        document.getElementById('produit-id').value = '';
        this.removeImage();
    }

    fermerModalProduit() {
        document.getElementById('modal-produit').style.display = 'none';
    }

    async enregistrerProduit(e) {
        e.preventDefault();
        console.log('Enregistrement produit...');

        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enregistrement...';

        try {
            // 1. Upload de l'image d'abord si nouvelle image
            let imageUrl = document.getElementById('produit-image-url').value;
            
            if (this.fichierImage && !imageUrl) {
                console.log('Upload de la nouvelle image...');
                const uploadResult = await this.uploadImage(this.fichierImage);
                
                if (uploadResult.success) {
                    imageUrl = uploadResult.file_name;
                    console.log('Image uploadée:', imageUrl);
                } else {
                    alert('Erreur upload image: ' + uploadResult.error);
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Enregistrer';
                    return;
                }
            }

            // 2. Préparer les données du produit
            const produitId = document.getElementById('produit-id').value;
            const produitData = {
                nom: document.getElementById('produit-nom').value,
                description: document.getElementById('produit-description').value,
                prix: parseFloat(document.getElementById('produit-prix').value),
                prix_promotion: document.getElementById('produit-prix-promo').value ? 
                    parseFloat(document.getElementById('produit-prix-promo').value) : null,
                quantite_stock: parseInt(document.getElementById('produit-stock').value),
                image_url: imageUrl,
                categorie_id: document.getElementById('produit-categorie').value ? 
                    parseInt(document.getElementById('produit-categorie').value) : null,
                en_avant: document.getElementById('produit-en-avant').checked,
                actif: document.getElementById('produit-actif').checked
            };

            console.log('Données produit:', produitData);

            // 3. Envoyer à l'API
            let response;
            if (produitId) {
                // Modification
                response = await fetch(`../php/api/produits.php?id=${produitId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(produitData)
                });
            } else {
                // Nouveau produit
                response = await fetch('../php/api/produits.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(produitData)
                });
            }

            const result = await response.json();
            console.log('Réponse API:', result);

            if (result.success) {
                await this.chargerProduits();
                this.fermerModalProduit();
                alert('✅ Produit enregistré avec succès!');
            } else {
                alert('❌ Erreur: ' + result.error);
            }

        } catch (error) {
            console.error('Erreur enregistrement:', error);
            alert('❌ Erreur lors de l\'enregistrement');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enregistrer';
        }
    }

    // Gestion des images
    previewImage(input) {
        const file = input.files[0];
        if (!file) return;

        console.log('Fichier sélectionné:', file.name, file.size, file.type);

        // Validation
        if (file.size > 2 * 1024 * 1024) {
            alert('Fichier trop volumineux (max 2MB)');
            input.value = '';
            return;
        }

        if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
            alert('Format non supporté (JPG, PNG, GIF seulement)');
            input.value = '';
            return;
        }

        // Aperçu
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('image-preview');
            const previewImg = document.getElementById('preview-img');
            
            previewImg.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);

        // Stocker pour upload ultérieur
        this.fichierImage = file;
    }

    async uploadImage(file) {
        console.log('Début upload...');
        
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('../php/upload.php', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            console.log('Résultat upload:', result);
            return result;

        } catch (error) {
            console.error('Erreur upload:', error);
            return {
                success: false,
                error: 'Erreur réseau: ' + error.message
            };
        }
    }

    removeImage() {
        const inputFile = document.getElementById('produit-image-file');
        const preview = document.getElementById('image-preview');
        const hiddenInput = document.getElementById('produit-image-url');
        
        inputFile.value = '';
        preview.style.display = 'none';
        hiddenInput.value = '';
        this.fichierImage = null;
    }

    async supprimerProduit(id) {
        if (confirm('Supprimer ce produit ?')) {
            try {
                const response = await fetch(`../php/api/produits.php?id=${id}`, {
                    method: 'DELETE'
                });

                const result = await response.json();

                if (result.success) {
                    await this.chargerProduits();
                    alert('✅ Produit supprimé!');
                } else {
                    alert('❌ Erreur: ' + result.error);
                }
            } catch (error) {
                console.error('Erreur suppression:', error);
                alert('❌ Erreur lors de la suppression');
            }
        }
    }

    setupEvenements() {
        // Formulaire
        const form = document.getElementById('form-produit');
        if (form) {
            form.addEventListener('submit', (e) => this.enregistrerProduit(e));
        }

        // Input file
        const fileInput = document.getElementById('produit-image-file');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.previewImage(e.target));
        }

        // Fermer modal
        const modal = document.getElementById('modal-produit');
        const closeBtn = modal.querySelector('.close-modal');
        closeBtn.addEventListener('click', () => this.fermerModalProduit());

        window.addEventListener('click', (e) => {
            if (e.target === modal) this.fermerModalProduit();
        });
    }
    setupModal() {
    const modal = document.getElementById('modal-produit');
    const closeBtn = modal.querySelector('.close-modal');
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}
}

// Initialisation
const adminProduits = new AdminProduits();

// Fonctions globales
window.ouvrirModalProduit = () => adminProduits.ouvrirModalProduit();
window.fermerModalProduit = () => adminProduits.fermerModalProduit();