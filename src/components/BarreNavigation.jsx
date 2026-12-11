import { NavLink } from 'react-router-dom';
import { Building2, LayoutDashboard, Monitor, PlusCircle, TriangleAlert } from 'lucide-react';

export default function BarreNavigation() {
  return (
    <header className="barre-navigation">
      <div className="barre-navigation__marque">
        <img src= "/favicon.svg" alt="Logo de l'application" width="40" height="40" />
        <div>
          <strong>PULSAR</strong>
          <small>Le suivi de votre parc informatique.</small>
        </div>
      </div>
      <nav>
        <p>Espace de travail</p>
        <NavLink to="/" end><LayoutDashboard size={20} />Tableau de bord</NavLink>
        <NavLink to="/locaux"><Building2 size={20} />Locaux</NavLink>
        <NavLink to="/postes"><Monitor size={20} />Postes informatiques</NavLink>
        <NavLink to="/incidents" end><TriangleAlert size={20} />Incidents</NavLink>
        <NavLink to="/incidents/nouveau"><PlusCircle size={20} />Signaler un incident</NavLink>
      </nav>
    </header>
  );
}
