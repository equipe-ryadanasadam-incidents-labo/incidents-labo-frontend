import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

export default function StatistiquesLocal() {
  const { localId } = useParams();
  const [statistiques, setStatistiques] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    api.statistiquesLocal(localId)
      .then(setStatistiques)
      .catch((e) => setErreur(e.message));
  }, [localId]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!statistiques) return <Chargement />;

  const aucunResolu = statistiques.tempsMoyenResolutionHeures === null;
  const aucunPoste = statistiques.posteLePlusSignale === null;
  const plusieursPostes = !aucunPoste && statistiques.posteLePlusSignale.includes(',');
  const signalements = `${statistiques.signalementsDuPoste} signalement${statistiques.signalementsDuPoste > 1 ? 's' : ''}`;

  // Chaque carte : [titre, valeur affichée en gros, précision affichée en petit]
  const cartes = [
    ['Incidents au total', statistiques.nombreIncidents, ''],
    ['Incidents ouverts', statistiques.incidentsOuverts, ''],
    [
      'Temps moyen de résolution',
      aucunResolu ? '—' : `${statistiques.tempsMoyenResolutionHeures} h`,
      aucunResolu ? 'Aucun incident résolu pour l\'instant' : '',
    ],
    [
      'Poste le plus signalé',
      aucunPoste ? '—' : statistiques.posteLePlusSignale,
      aucunPoste ? 'Aucun incident signalé' : `${signalements}${plusieursPostes ? ' chacun' : ''}`,
    ],
  ];

  return (
    <section>
      <Link className="lien-retour" to="/locaux">← Retour aux locaux</Link>
      <h1>Statistiques du local {statistiques.nomLocal}</h1>

      <div className="statistiques">
        {cartes.map(([titre, valeur, precision]) => (
          <div key={titre} className="carte">
            <p>{titre}</p>
            <strong>{valeur}</strong>
            {precision && <p>{precision}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}