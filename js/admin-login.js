class AdminLogin {
    constructor() {
        this.initialiser();
    }

    initialiser() {
        this.setupEvenements();
        
        // Vérifier si déjà connecté
        if (this.estConnecte()) {
            window.location.href = '/bijouterie_nelly/admin/dashboard.html';
        }
    }

    setupEvenements() {
        const form = document.getElementById('login-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.connexion();
            });
        }
    }

    connexion() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('login-error');

        // Simulation de vérification (en production, ça sera avec ton API PHP)
        if (this.verifierIdentifiants(username, password)) {
            this.creerSession();
            window.location.href = '/bijouterie_nelly/admin/dashboard.html';
        } else {
            errorDiv.style.display = 'block';
        }
    }

    verifierIdentifiants(username, password) {
        // Identifiants temporaires (à changer en production)
        const identifiantsValides = [
            { username: 'nelly', password: 'nelly123' },
            { username: 'admin', password: 'admin123' }
        ];

        return identifiantsValides.some(cred => 
            cred.username === username && cred.password === password
        );
    }

    creerSession() {
        const session = {
            connecte: true,
            username: document.getElementById('username').value,
            timestamp: new Date().getTime()
        };
        localStorage.setItem('admin_session', JSON.stringify(session));
    }

    estConnecte() {
        const session = JSON.parse(localStorage.getItem('admin_session'));
        if (!session) return false;

        // Vérifier si la session a expiré (24 heures)
        const maintenant = new Date().getTime();
        const expiration = 24 * 60 * 60 * 1000; // 24 heures en millisecondes
        
        return (maintenant - session.timestamp) < expiration;
    }
}

// Initialisation
new AdminLogin();