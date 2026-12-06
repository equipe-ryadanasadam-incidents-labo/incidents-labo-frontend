import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

const PRIORITES = { BASSE: 'Basse', MOYENNE: 'Moyenne', HAUTE: 'Haute' };
const STATUTS = { OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours', RESOLU: 'Résolu', FERME: 'Fermé' };

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [postes, setPostes] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');

  useEffect(() => {
    Promise.all([api.listerIncidents(), api.listerPostes(), api.listerLocaux()])
      .then(([incidentsCharges, postesCharges, locauxCharges]) => {
        setIncidents(incidentsCharges);
        setPostes(postesCharges);
        setLocaux(locauxCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incidents) return <Chargement />;

  const incidentsFiltres = incidents.filter((incident) => {
    const okRecherche = incident.description.toLowerCase().includes(recherche.toLowerCase());
    const okStatut = filtreStatut === 'TOUS' || incident.statut === filtreStatut;
    const okPriorite = filtrePriorite === 'TOUTES' || incident.priorite === filtrePriorite;
    return okRecherche && okStatut && okPriorite;
  });

  return (
    <section>
      <div className="entete-page">
        <h1>Incidents</h1>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">
          + Signaler un incident
        </Link>
      </div>

      <div className="barre-filtres">
        <label>
          Recherche
          <input
            type="search"
            placeholder="Rechercher un incident..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </label>
        <label>
          Statut
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="TOUS">Tous</option>
            {Object.entries(STATUTS).map(([valeur, nom]) => (
              <option key={valeur} value={valeur}>
                {nom}
              </option>
            ))}
          </select>
        </label>
        <label>
          Priorité
          <select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
            <option value="TOUTES">Toutes</option>
            {Object.entries(PRIORITES).map(([code, nom]) => (
              <option key={code} value={code}>{nom}</option>
            ))}
          </select>
        </label>
      </div>

      {incidentsFiltres.length === 0 ? (
        <p className="etat-info">Aucun incident ne correspond aux filtres sélectionnés.</p>
      ) : (
        <div className="tableau">
          <table>
            <thead>
              <tr>
                <th>No</th><th>Description</th><th>Local</th><th>Poste</th>
                <th>Priorité</th><th>Statut</th><th>Signalé le</th><th></th>
              </tr>
            </thead>
            <tbody>
              {incidentsFiltres.map((incident) => {
                const poste = postes.find((p) => p.id === incident.posteId);
                const local = locaux.find((l) => l.id === poste?.localId);
                return (
                <tr key={incident.id}>
                  <td>#{incident.id}</td>
                    <td>{incident.description}</td>
                    <td>{local?.nom ?? '—'}</td>
                    <td>{poste?.numero ?? '—'}</td>
                  <td>
                    <span className={`badge badge--priorite-${incident.priorite.toLowerCase()}`}>
                        {PRIORITES[incident.priorite]}
                      </span>
                  </td>
                  <td>
                     <span className={`badge badge--statut-${incident.statut.toLowerCase()}`}>
                        {STATUTS[incident.statut]}
                      </span>
                  </td>
                  <td>
                    {new Date(incident.dateSignalement).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td>
                    <Link to={`/incidents/${incident.id}`}>Consulter</Link>
                  </td>
                </tr>
              )}
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
