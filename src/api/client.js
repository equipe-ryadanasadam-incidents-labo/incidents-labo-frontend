const BASE_URL = '/api';

async function verifierStatut(reponse) {
  if (!reponse.ok) {
    let message = `Erreur ${reponse.status}`;
    try {
      const corps = await reponse.json();
      message = corps.erreur || corps.message || message;
    } catch {
      // Le corps n'était pas du JSON, on garde le message par défaut.
    }
    throw new Error(message);
  }
}

async function traiterReponse(reponse) {
  await verifierStatut(reponse);
  if (reponse.status === 204) {
    return null;
  }
  return reponse.json();
}

function construireCheminIncidents(cheminBase, filtres = {}) {
  const parametres = new URLSearchParams();
  Object.entries(filtres).forEach(([nom, valeur]) => {
    if (valeur) {
      parametres.append(nom, valeur);
    }
  });
  const requete = parametres.toString();
  return requete ? `${cheminBase}?${requete}` : cheminBase;
}

async function appel(chemin, options = {}) {
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return traiterReponse(reponse);
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),
  statistiquesLocal: (id) => appel(`/locaux/${id}/statistiques`),

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  listerIncidents: (filtres = {}) => appel(construireCheminIncidents('/incidents', filtres)),
  exporterIncidentsCsv: async (filtres = {}) => {
    const chemin = construireCheminIncidents('/incidents/export', filtres);
    const reponse = await fetch(`${BASE_URL}${chemin}`);
    await verifierStatut(reponse);
    return reponse.text();
  },
  trouverIncident: (id) => appel(`/incidents/${id}`),
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
};
