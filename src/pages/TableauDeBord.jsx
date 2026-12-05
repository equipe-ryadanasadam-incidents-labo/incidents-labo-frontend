import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

const PRIORITES = { BASSE: 'Basse', MOYENNE: 'Moyenne', HAUTE: 'Haute' };
const STATUTS = { OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours', RESOLU: 'Résolu', FERME: 'Fermé' };

export default function TableauDeBord() {
  const [locaux, setLocaux] = useState([]);
  const [postes, setPostes] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes(), api.listerIncidents()])
      .then(([locauxCharges, postesCharges, incidentsCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
        setIncidents(incidentsCharges);
      })
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);

  if (chargement) return <Chargement />;
  if (erreur) return <MessageErreur message={erreur} />;

  const compter = (statut) => incidents.filter((i) => i.statut === statut).length;
  const horsService = postes.filter((p) => p.etat === 'HORS_SERVICE').length;
  const statistiques = [
    ['Locaux', locaux.length],
    ['Postes informatiques', postes.length],
    ['Postes hors service', horsService],
    ['Incidents ouverts', compter('OUVERT')],
    ['Incidents en cours', compter('EN_COURS')],
    ['Incidents résolus', compter('RESOLU')],
  ];
  const recents = [...incidents]
    .sort((a, b) => b.dateSignalement.localeCompare(a.dateSignalement))
    .slice(0, 5);

  return (
    <section>
      <div className="entete-page">
        <div>
          <h1>Bonjour, bienvenue sur PULSAR.</h1>
          <p className="sous-titre">Retrouvez en un coup d'oeil l'état de votre parc informatique.</p>
        </div>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">+ Signaler un incident</Link>
      </div>

      <div className="statistiques">
        {statistiques.map(([titre, valeur]) => (
          <div key={titre} className="carte">
            <p>{titre}</p>
            <strong>{valeur}</strong>
          </div>
        ))}
      </div>

      <div className="carte">
        <h2>État général du parc</h2>
        <p>{postes.length - horsService} postes fonctionnels sur {postes.length}</p>
        <progress value={postes.length - horsService} max={postes.length || 1} />
      </div>

      <h2>Activité récente</h2>
      <div className="tableau">
        <table>
          <thead>
            <tr>
              <th>No</th><th>Local</th><th>Poste</th><th>Priorité</th>
              <th>Statut</th><th>Signalé le</th><th></th>
            </tr>
          </thead>
          <tbody>
            {recents.map((incident) => {
              const poste = postes.find((p) => p.id === incident.posteId);
              const local = locaux.find((l) => l.id === poste?.localId);
              return (
                <tr key={incident.id}>
                  <td>#{incident.id}</td>
                  <td>{local?.nom ?? '—'}</td>
                  <td>{poste?.numero ?? '—'}</td>
                  <td>
                    <span className={`badge badge--priorite-${incident.priorite.toLowerCase()}`}>
                      {PRIORITES[incident.priorite] ?? incident.priorite}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge--statut-${incident.statut.toLowerCase()}`}>
                      {STATUTS[incident.statut] ?? incident.statut}
                    </span>
                  </td>
                  <td>
                    {new Date(incident.dateSignalement).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td><Link to={`/incidents/${incident.id}`}>Consulter</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Accès rapide aux locaux</h2>
      <div className="raccourcis">
        {locaux.map((local) => (
          <Link key={local.id} className="bouton" to={`/locaux/${local.id}/postes`}>{local.nom}</Link>
        ))}
      </div>
    </section>
  );
}