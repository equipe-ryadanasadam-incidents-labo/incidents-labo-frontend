import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import { PRIORITES, STATUTS } from '../constantes';

const ORDRE = Object.keys(STATUTS);

export default function DetailIncident() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [local, setLocal] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [historique, setHistorique] = useState([]);

  const chargerHistorique = useCallback(
    () => api.historiqueIncident(id).then(setHistorique),
    [id],
  );

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) => {
        setIncident(incidentCharge);
        return api.trouverPoste(incidentCharge.posteId);
      })
      .then((posteCharge) => {
        setPoste(posteCharge);
        return api.trouverLocal(posteCharge.localId);
      })
      .then(setLocal)
      .catch((e) => setErreur(e.message));
  }, [id]);

  useEffect(() => {
    charger();
    chargerHistorique().catch(() => setHistorique([]));
  }, [charger, chargerHistorique]);

  async function changerStatut(nouveauStatut) {
    setErreur(null);
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(miseAJour);
      await chargerHistorique();
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (!incident) return erreur ? <MessageErreur message={erreur} /> : <Chargement />;

  const suivant = ORDRE[ORDRE.indexOf(incident.statut) + 1];

  return (
    <section>
      <Link to="/incidents" className="lien-retour">
        ← Retour aux incidents
      </Link>
      <h1>Incident #{incident.id}</h1>
      {erreur && <MessageErreur message={erreur} />}

      <div className="detail">
        <div className="carte">
          <h2>{incident.description}</h2>
          <dl className="fiche-details">
            <dt>Statut</dt>
            <dd>
              <span className={`badge badge--statut-${incident.statut.toLowerCase()}`}>
                {STATUTS[incident.statut]}
              </span>
            </dd>
            <dt>Priorité</dt>
            <dd>
              <span className={`badge badge--priorite-${incident.priorite.toLowerCase()}`}>
                {PRIORITES[incident.priorite]}
              </span>
            </dd>
            <dt>Local</dt>
            <dd>{local?.nom ?? '—'}</dd>
            <dt>Poste</dt>
            <dd>{poste?.numero ?? '—'}</dd>
            <dt>Signalé le</dt>
            <dd>{new Date(incident.dateSignalement).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
            <dt>Technicien assigné</dt>
            <dd>{incident.technicienAssigne || 'Aucun'}</dd>
          </dl>
        </div>

        <div className="carte">
          <h2>Cycle de l'incident</h2>
          <ol className="cycle">
            {ORDRE.map((statut) => (
              <li key={statut} className={statut === incident.statut ? 'actuel' : ''}>
                {STATUTS[statut]}
              </li>
            ))}
          </ol>
          {suivant ? (
            <button className="bouton bouton--principal" onClick={() => changerStatut(suivant)}>
              Passer à « {STATUTS[suivant]} »
            </button>
          ) : (
            <p className="etat-info">Cet incident est fermé.</p>
          )}
        </div>
        <div className="carte">
          <h2>Historique des statuts</h2>
          {historique.length === 0 ? (
            <p className="etat-info">Aucun changement enregistré.</p>
          ) : (
            <ol className="historique">
              {historique.map((changement) => (
                <li key={`${changement.dateChangement}-${changement.nouveauStatut}`}>
                  <time>
                    {new Date(changement.dateChangement).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' })}
                  </time>
                  <span>
                    {changement.ancienStatut
                      ? `${STATUTS[changement.ancienStatut]} → ${STATUTS[changement.nouveauStatut]}`
                      : `Création (${STATUTS[changement.nouveauStatut]})`}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}