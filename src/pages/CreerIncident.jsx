import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { MessageErreur } from '../components/EtatsAffichage';

export default function CreerIncident() {
  const navigate = useNavigate();
  const [locaux, setLocaux] = useState([]);
  const [postes, setPostes] = useState([]);
  const [description, setDescription] = useState('');
  const [priorite, setPriorite] = useState('MOYENNE');
  const [posteId, setPosteId] = useState('');
  const [localId, setLocalId] = useState('');
  const [technicienAssigne, setTechnicienAssigne] = useState('');
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes()])
      .then(([locauxCharges, postesCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const postesDuLocal = postes.filter((poste) => poste.localId === Number(localId));

  function changerLocal(e) {
    const nouveauLocalId = e.target.value;
    setLocalId(nouveauLocalId);
    setPosteId(''); // Réinitialiser le poste sélectionné lorsque le local change
  }

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);
    try {
      const incident = await api.creerIncident({
        description,
        priorite,
        posteId: Number(posteId),
        technicienAssigne: technicienAssigne || null,
      });
      await navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section>
      <h1>Signaler un incident</h1>
      {erreur && <MessageErreur message={erreur} />}

      <form className="formulaire" onSubmit={soumettre}>
        <div className="carte formulaire__section">
          <h2>1. Localisation du problème</h2>
          <label>
            Local
            <select value={localId} onChange={changerLocal} required>
              <option value="">— Sélectionner un local —</option>
              {locaux.map((local) => (
                <option key={local.id} value={local.id}>{local.nom}</option>
              ))}
            </select>
          </label>
          <label>
            Poste concerné
            <select value={posteId} onChange={(e) => setPosteId(e.target.value)} disabled={!localId} required>
              <option value="">— Sélectionner un poste —</option>
              {postesDuLocal.map((poste) => (
                <option key={poste.id} value={poste.id}>
                  {poste.numero} ({poste.etat === 'HORS_SERVICE' ? 'Hors service' : 'Fonctionnel'})
                </option>
              ))}
            </select>
          </label>
          {localId && postesDuLocal.length === 0 && (
            <p className="etat-info">Aucun poste disponible pour ce local.</p>
          )}
        </div>

        <div className="carte formulaire__section">
          <h2>2. Détails de l'incident</h2>
          <label>
            Description du problème
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />
          </label>
          <label>
            Technicien assigné (optionnel)
            <input
              type="text"
              value={technicienAssigne}
              onChange={(e) => setTechnicienAssigne(e.target.value)}
            />
          </label>
        </div>

        <div className="carte formulaire__section">
          <h2>3. Priorité et confirmation</h2>
          <label>
            Priorité
            <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
              <option value="HAUTE">Haute</option>
              <option value="MOYENNE">Moyenne</option>
              <option value="BASSE">Basse</option>
            </select>
          </label>
          <button type="submit" className="bouton bouton--principal" disabled={enCours}>
            {enCours ? 'Envoi…' : 'Signaler l’incident'}
          </button>
        </div>
      </form>
    </section>
  );
}
