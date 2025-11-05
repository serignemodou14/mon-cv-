

'use strict';

// Fonction d'attente pour les animations
const sleep = ms => new Promise(res => setTimeout(res, ms));

/**
 * Anime le texte de présentation comme s'il était tapé
 */
function startTypingLoop(options = {}) {
  // Recherche les éléments dans la section d'en-tête
  const elementNom = document.querySelector('#navbar h1.fw-bold');
  const elementPoste = document.querySelector('#navbar h4.text-muted');
  const elementDescription = document.querySelector('#navbar .lead');

  // Si un des éléments n'est pas trouvé, arrête silencieusement
  if (!elementNom || !elementPoste || !elementDescription) {
    return { arreter: () => {} };
  }

  // Configuration des vitesses et délais
  const vitesses = {
    nom: 60,
    poste: 45,
    description: 20
  };

  const delais = {
    initial: 300,
    entre: 250,
    boucle: options.delaiBoucle || 2200
  };

  // Sauvegarde du texte original
  const texteOriginal = {
    nom: elementNom.textContent.trim(),
    poste: elementPoste.textContent.trim(),
    description: elementDescription.textContent.trim()
  };

  let enCours = true;

  // Animation d'écriture
  async function ecrireTexte(element, texte, vitesse = 40) {
    try {
      element.classList.add('curseur-ecriture');
      element.textContent = '';
      
      for (let i = 0; i < texte.length && enCours; i++) {
        element.textContent += texte.charAt(i);
        await sleep(vitesse);
      }
      
      await sleep(250);
      if (enCours) element.classList.remove('curseur-ecriture');
    } catch (erreur) {
      element.textContent = texte;
      element.classList.remove('curseur-ecriture');
    }
  }

  // Boucle d'animation
  async function cycle() {
    try {
      while (enCours) {
        elementNom.textContent = '';
        elementPoste.textContent = '';
        elementDescription.textContent = '';

        await sleep(delais.initial);
        
        if (!enCours) break;
        await ecrireTexte(elementNom, texteOriginal.nom, vitesses.nom);

        if (!enCours) break;
        await sleep(200);
        await ecrireTexte(elementPoste, texteOriginal.poste, vitesses.poste);

        if (!enCours) break;
        await sleep(delais.entre);
        await ecrireTexte(elementDescription, texteOriginal.description, vitesses.description);

        if (!enCours) break;
        await sleep(delais.boucle);
      }
    } catch (erreur) {
      // Restaure le texte original en cas d'erreur
      elementNom.textContent = texteOriginal.nom;
      elementPoste.textContent = texteOriginal.poste;
      elementDescription.textContent = texteOriginal.description;
      [elementNom, elementPoste, elementDescription].forEach(el => 
        el.classList.remove('curseur-ecriture')
      );
    }
  }

  cycle();
  return { arreter: () => enCours = false };
}

/**
 * Fait apparaître les éléments progressivement au défilement
 */
function initRevealOnScroll(selecteur = '.apropos-card, .project-card, .skill-card, .formation-card') {
  if (typeof IntersectionObserver === 'undefined') {
    document.querySelectorAll(selecteur).forEach(el => el.classList.add('show'));
    return { disconnect: () => {} };
  }

  const parametres = {
    threshold: 0.15,
    rootMargin: '0px'
  };

  const observateur = new IntersectionObserver((entrees, obs) => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        entree.target.classList.add('show');
        obs.unobserve(entree.target);
      }
    });
  }, parametres);

  const elements = document.querySelectorAll(selecteur);
  elements.forEach(el => {
    el.classList.add('reveal');
    observateur.observe(el);
  });

  return observateur;
}

/**
 * Met à jour la navigation active lors du défilement
 */
function initNavActiveOnScroll(selecteurNav = '.navbar .nav-link') {
  try {
    const liens = Array.from(document.querySelectorAll(selecteurNav))
      .filter(a => a.hash && a.hash.startsWith('#'));

    if (!liens.length || typeof IntersectionObserver === 'undefined') return null;

    const carteSections = liens
      .map(a => ({
        lien: a,
        section: document.querySelector(a.hash)
      }))
      .filter(x => x.section);

    if (!carteSections.length) return null;

    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach(entree => {
        if (!entree.isIntersecting) return;
        
        const trouve = carteSections.find(s => s.section === entree.target);
        if (!trouve) return;
        
        carteSections.forEach(s => s.lien.classList.remove('active'));
        trouve.lien.classList.add('active');
      });
    }, { 
      threshold: 0.2,
      rootMargin: '-20% 0px -30% 0px'
    });

    carteSections.forEach(s => observateur.observe(s.section));
    return observateur;
  } catch (erreur) {
    return null;
  }
}

// ================ INITIALISATION ================

/**
 * Initialisation de toutes les fonctionnalités
 */
function initialiserTout() {
  try {
        const animationTexte = startTypingLoop({ delaiBoucle: 2200 });
    const observateurDefilement = initRevealOnScroll();
    const observateurNavigation = initNavActiveOnScroll();

    return () => {
      animationTexte?.arreter();
      observateurDefilement?.disconnect();
      observateurNavigation?.disconnect();
    };
  } catch (erreur) {
    console.debug('Erreur initialisation:', erreur);
  }
}

// Démarrage au chargement de la page
document.addEventListener('DOMContentLoaded', initialiserTout);
