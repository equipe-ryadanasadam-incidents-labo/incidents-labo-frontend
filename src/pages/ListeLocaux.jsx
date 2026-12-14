import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [postes, setPostes] = useState([]);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes()])
      .then(([locauxCharges, postesCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  return (
    <section>
      <h1>Locaux</h1>
      <p className="sous-titre">Sélectionnez un local pour consulter ses postes informatiques.</p>
      <ul className="liste-cartes">
        {locaux.map((local) => {
          const postesDansLocal = postes.filter((poste) => poste.localId === local.id);
          const horsService = postesDansLocal.filter((poste) => poste.etat === 'HORS_SERVICE').length;
          return (
            <li key={local.id} className="carte">
              <Link to={`/locaux/${local.id}/postes`}>
                <h2>{local.nom}</h2>
                <p className="sous-titre"> Bâtiment {local.batiment}</p>
                <p>{postesDansLocal.length} {postesDansLocal.length > 1 ? 'postes' : 'poste'}</p>
                {postesDansLocal.length === 0 ? (
                  <span className="badge badge--priorite-moyenne">Aucun poste</span>
                ) : horsService > 0 ? (
                  <span className="badge badge--priorite-haute">{horsService} hors service</span>
                ) : (
                  <span className="badge badge--priorite-basse">Tous fonctionnels</span>
                )}
              </Link>
              <Link className="lien-statistiques" to={`/locaux/${local.id}/statistiques`}>
                Voir les statistiques
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
