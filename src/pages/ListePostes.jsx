import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

export default function ListePostes() {
  const { localId } = useParams();
  const [local, setLocal] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [postes, setPostes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([localId ? api.trouverLocal(localId) : null, api.listerLocaux(), api.listerPostes(localId)])
      .then(([localCharge, locauxCharges, postesCharges]) => {
        setLocal(localCharge);
        setLocaux(locauxCharges);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, [localId]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!postes) return <Chargement />;

  return (
    <section>
      <Link to="/locaux" className="lien-retour">← Retour aux locaux</Link>
      <h1>{local ? `Postes — ${local.nom}` : 'Postes informatiques'}</h1>
      {postes.length === 0 && <p className="etat-info">Aucun poste enregistré.</p>}
      <ul className="liste-cartes">
        {postes.map((poste) => {
          const horsService = poste.etat === 'HORS_SERVICE';
          const localDuPoste = locaux.find((l) => l.id === poste.localId);
          return (
            <li key={poste.id} className="carte">
              <h2>{poste.numero}</h2>
              <p className="sous-titre">Local {localDuPoste?.nom ?? '—'}</p>
              <span className={`badge badge--${horsService ? 'danger' : 'succes'}`}>
                {horsService ? 'Hors service' : 'Fonctionnel'}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}