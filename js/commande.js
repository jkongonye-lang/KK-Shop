class CommandeManager {
    constructor() {
        this.panier = JSON.parse(localStorage.getItem('panier')) || [];
        this.fraisLivraison = parseFloat(localStorage.getItem('frais_livraison')) || 0;
        this.villeLivraison = localStorage.getItem('ville_livraison') || 'yaounde';
        this.initialiser();
    }

    initialiser() {
        this.afficherResume();
        this.calculerDelaiLivraison();
        this.setupEvenements();
    }

    afficherResume() {
        const container = document.getElementById('resume-items');
        
        if (this.panier.length === 0) {
            container.innerHTML = '<p>Votre panier est vide</p>';
            return;
        }

        container.innerHTML = this.panier.map(item => `
            <div class="resume-item">
                <div class="resume-item-info">
                    <div class="resume-item-name">${item.nom}</div>
                    <div class="resume-item-details">Quantité: ${item.quantite}</div>
                </div>
                <div class="resume-item-price">${(item.prix * item.quantite).toFixed(2)} €</div>
            </div>
        `).join('');

        this.calculerTotaux();
    }

    calculerTotaux() {
        const sousTotal = this.panier.reduce((total, item) => total + (item.prix * item.quantite), 0);
        const total = sousTotal + this.fraisLivraison;

        document.getElementById('resume-sous-total').textContent = `${sousTotal.toFixed(2)} €`;
        document.getElementById('resume-frais-livraison').textContent = `${this.fraisLivraison.toFixed(2)} €`;
        document.getElementById('resume-total').textContent = `${total.toFixed(2)} €`;
    }

    calculerDelaiLivraison() {
        const delaiElement = document.getElementById('delai-livraison');
        if (delaiElement) {
            switch(this.villeLivraison) {
                case 'yaounde':
                    delaiElement.textContent = '1-2 jours ouvrables';
                    break;
                case 'douala':
                    delaiElement.textContent = '2-3 jours ouvrables';
                    break;
                case 'autres':
                    delaiElement.textContent = '3-5 jours ouvrables';
                    break;
                default:
                    delaiElement.textContent = '2-3 jours ouvrables';
            }
        }
    }

    setupEvenements() {
        const form = document.getElementById('form-commande');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.procederPaiement();
            });
        }

        // Mettre à jour le délai de livraison quand la ville change
        const selectVille = document.getElementById('ville');
        if (selectVille) {
            selectVille.addEventListener('change', () => {
                this.villeLivraison = selectVille.value;
                this.calculerDelaiLivraison();
            });
        }
    }

    async procederPaiement() {
        const formData = new FormData(document.getElementById('form-commande'));
        const data = Object.fromEntries(formData.entries());

        // Validation
        if (!this.validerFormulaire(data)) {
            return;
        }

        // Afficher loading
        const btnSubmit = document.querySelector('#form-commande button[type="submit"]');
        const originalText = btnSubmit.textContent;
        btnSubmit.textContent = 'Traitement en cours...';
        btnSubmit.disabled = true;

        try {
            // Préparer les données de la commande
            const commandeData = {
                client: {
                    nom_complet: data.nom_complet,
                    telephone: data.telephone,
                    email: data.email,
                    adresse: data.adresse,
                    ville: data.ville,
                    code_postal: data.code_postal
                },
                commande: {
                    articles: this.panier,
                    montant_total: this.calculerTotal(),
                    frais_livraison: this.fraisLivraison,
                    methode_paiement: data.paiement,
                    numero_paiement: data.numero_paiement,
                    notes: data.notes
                }
            };

            // Ici, on simule le processus de paiement
            // En production, tu intégreras les APIs Orange Money et MTN Money
            const succes = await this.simulerPaiement(commandeData);

            if (succes) {
                this.finaliserCommande(commandeData);
            } else {
                alert('Le paiement a échoué. Veuillez réessayer.');
            }

        } catch (error) {
            console.error('Erreur lors du paiement:', error);
            alert('Une erreur est survenue. Veuillez réessayer.');
        } finally {
            btnSubmit.textContent = originalText;
            btnSubmit.disabled = false;
        }
    }

    validerFormulaire(data) {
        // Validation basique
        if (!data.nom_complet.trim()) {
            alert('Veuillez entrer votre nom complet');
            return false;
        }

        if (!data.telephone.match(/^\+[0-9]{11,15}$/)) {
            alert('Veuillez entrer un numéro de téléphone valide (format international: +237612345678)');
            return false;
        }

        if (!data.adresse.trim()) {
            alert('Veuillez entrer votre adresse de livraison');
            return false;
        }

        if (!data.ville) {
            alert('Veuillez sélectionner votre ville');
            return false;
        }

        if (!data.numero_paiement.match(/^\+[0-9]{11,15}$/)) {
            alert('Veuillez entrer un numéro de téléphone valide pour le paiement');
            return false;
        }

        return true;
    }

    async simulerPaiement(commandeData) {
        // Simulation du processus de paiement
        // En production, remplace ceci par l'appel aux APIs de paiement
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simuler un succès dans 80% des cas
                const succes = Math.random() > 0.2;
                resolve(succes);
            }, 2000);
        });
    }

    calculerTotal() {
        const sousTotal = this.panier.reduce((total, item) => total + (item.prix * item.quantite), 0);
        return sousTotal + this.fraisLivraison;
    }

    finaliserCommande(commandeData) {
        // Sauvegarder la commande (en production, envoie à ton API PHP)
        const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
        const nouvelleCommande = {
            id: Date.now(),
            date: new Date().toISOString(),
            ...commandeData,
            statut: 'confirmee',
            statut_paiement: 'paye'
        };
        
        commandes.push(nouvelleCommande);
        localStorage.setItem('commandes', JSON.stringify(commandes));

        // Vider le panier
        localStorage.removeItem('panier');
        localStorage.removeItem('frais_livraison');
        localStorage.removeItem('ville_livraison');

        // Rediriger vers la page de confirmation
        window.location.href = `confirmation.html?id=${nouvelleCommande.id}`;
    }
}

// Initialisation
const commandeManager = new CommandeManager();