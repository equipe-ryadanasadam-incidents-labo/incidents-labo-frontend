import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import { PRIORITES, STATUTS } from '../constantes';

// Les noms des filtres sont ceux que l'API attend (voir IncidentController).
const FILTRES_VIDES = {
  texteRecherche: '',
  localId: '',
  statut: '',
  priorite: '',
  dateSignalementDebut: '',
  dateSignalementFin: '',
};

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [postes, setPostes] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [filtres, setFiltres] = useState(FILTRES_VIDES);
  const [exportEnCours, setExportEnCours] = useState(false);

  // Les postes et les locaux ne dépendent pas des filtres : on les charge une seule fois.
  useEffect(() => {
    Promise.all([api.listerPostes(), api.listerLocaux()])
      .then(([postesCharges, locauxCharges]) => {
        setPostes(postesCharges);
        setLocaux(locauxCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  // Les incidents sont redemandés au serveur chaque fois qu'un filtre change.
  useEffect(() => {
    api.listerIncidents(filtres)
      .then((incidentsCharges) => {
        setIncidents(incidentsCharges);
        setErreur(null);
      })
      .catch((e) => setErreur(e.message));
  }, [filtres]);

  function modifierFiltre(nom, valeur) {
    setFiltres({ ...filtres, [nom]: valeur });
  }

  async function exporterCsv() {
    setErreur(null);
    setExportEnCours(true);
    try {
      const contenuCsv = await api.exporterIncidentsCsv(filtres);
      const blob = new Blob([contenuCsv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = 'incidents.csv';
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setExportEnCours(false);
    }
  }

  if (!incidents && !erreur) return <Chargement />;

  return (
    <section>
      <div className="entete-page">
        <h1>Incidents</h1>
        <div className="entete-page__actions">
          <button
            type="button"
            className="bouton"
            onClick={() => void exporterCsv()}
            disabled={exportEnCours}
          >
            <Download size={16} />
            {exportEnCours ? 'Export…' : 'Exporter CSV'}
          </button>
          <Link className="bouton bouton--principal" to="/incidents/nouveau">
            + Signaler un incident
          </Link>
        </div>
      </div>

      <div className="barre-filtres">
        <label>
          Recherche
          <input
            type="search"
            placeholder="Rechercher un incident..."
            value={filtres.texteRecherche}
            onChange={(e) => modifierFiltre('texteRecherche', e.target.value)}
          />
        </label>
        <label>
          Local
          <select value={filtres.localId} onChange={(e) => modifierFiltre('localId', e.target.value)}>
            <option value="">Tous</option>
            {locaux.map((local) => (
              <option key={local.id} value={local.id}>
                {local.nom}
              </option>
            ))}
          </select>
        </label>
        <label>
          Statut
          <select value={filtres.statut} onChange={(e) => modifierFiltre('statut', e.target.value)}>
            <option value="">Tous</option>
            {Object.entries(STATUTS).map(([valeur, nom]) => (
              <option key={valeur} value={valeur}>{nom}</option>
            ))}
          </select>
        </label>
        <label>
          Priorité
          <select value={filtres.priorite} onChange={(e) => modifierFiltre('priorite', e.target.value)}>
            <option value="">Toutes</option>
            {Object.entries(PRIORITES).map(([code, nom]) => (
              <option key={code} value={code}>{nom}</option>
            ))}
          </select>
        </label>
        <label>
          Du
          <input
            type="date"
            value={filtres.dateSignalementDebut}
            onChange={(e) => modifierFiltre('dateSignalementDebut', e.target.value)}
          />
        </label>
        <label>
          Au
          <input
            type="date"
            value={filtres.dateSignalementFin}
            onChange={(e) => modifierFiltre('dateSignalementFin', e.target.value)}
          />
        </label>
        <button type="button" className="bouton" onClick={() => setFiltres(FILTRES_VIDES)}>
          Réinitialiser les filtres
        </button>
      </div>

      {erreur ? (
        <MessageErreur message={erreur} />
      ) : incidents.length === 0 ? (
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
              {incidents.map((incident) => {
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
                    <td><Link to={`/incidents/${incident.id}`}>Consulter</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}