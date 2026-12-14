import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';

// Remplace fetch par une fausse fonction (comme un mock Mockito) qui retourne la réponse donnée.
function simulerReponse(status, corps) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(corps),
  });
}

// Adresse et options du premier appel à fetch.
function adresseAppelee() {
  return globalThis.fetch.mock.calls[0][0];
}

function optionsAppelees() {
  return globalThis.fetch.mock.calls[0][1];
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('client API', () => {
  it('shouldCallIncidentsWhenListingIncidents', async () => {
    // Arrange
    simulerReponse(200, []);

    // Act
    await api.listerIncidents();

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents');
  });

  it('shouldReturnDataWhenServerRespondsOk', async () => {
    // Arrange
    const locaux = [{ id: 1, nom: 'S-021' }];
    simulerReponse(200, locaux);

    // Act
    const resultat = await api.listerLocaux();

    // Assert
    expect(resultat).toEqual(locaux);
  });

  it('shouldSendNewStatusWhenChangingStatus', async () => {
    // Arrange
    simulerReponse(200, { id: 1, statut: 'ASSIGNE' });

    // Act
    await api.changerStatutIncident(1, 'ASSIGNE');

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents/1/statut');
    expect(optionsAppelees().method).toBe('PATCH');
    expect(optionsAppelees().body).toBe('{"statut":"ASSIGNE"}');
  });

  it('shouldReturnNullWhenServerReturnsNoContent', async () => {
    // Arrange
    simulerReponse(204, null);

    // Act
    const resultat = await api.trouverLocal(1);

    // Assert
    expect(resultat).toBeNull();
  });

  it('shouldThrowServerMessageWhenServerReturnsError', async () => {
    // Arrange
    simulerReponse(404, { erreur: "Local introuvable avec l'id 999" });

    // Act + Assert
    await expect(api.trouverLocal(999)).rejects.toThrow("Local introuvable avec l'id 999");
  });

  it('shouldThrowDefaultMessageWhenErrorBodyIsNotJson', async () => {
    // Arrange
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error('pas du JSON')),
    });

    // Act + Assert
    await expect(api.listerLocaux()).rejects.toThrow('Erreur 500');
  });
});

describe('filtrage des incidents', () => {
  it('shouldSendOnlyFilledFiltersWhenSomeFiltersAreEmpty', async () => {
    // Arrange
    simulerReponse(200, []);
    const filtres = { priorite: 'HAUTE', statut: '', localId: '2' };

    // Act
    await api.listerIncidents(filtres);

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents?priorite=HAUTE&localId=2');
  });

  it('shouldCallIncidentsWithoutParametersWhenAllFiltersAreEmpty', async () => {
    // Arrange
    simulerReponse(200, []);
    const filtres = { priorite: '', statut: '', texteRecherche: '' };

    // Act
    await api.listerIncidents(filtres);

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents');
  });

  it('shouldEncodeSearchTextWhenItContainsAccentsAndSpaces', async () => {
    // Arrange
    simulerReponse(200, []);
    const filtres = { texteRecherche: 'écran noir' };

    // Act
    await api.listerIncidents(filtres);

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents?texteRecherche=%C3%A9cran+noir');
  });
});

describe('export CSV des incidents', () => {
  it('shouldCallExportEndpointWithoutParametersWhenFiltersAreEmpty', async () => {
    // Arrange
    const csv = 'id,description\n1,Test\n';
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve(csv),
    });

    // Act
    const resultat = await api.exporterIncidentsCsv();

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents/export');
    expect(resultat).toBe(csv);
  });

  it('shouldSendActiveFiltersWhenExportingCsv', async () => {
    // Arrange
    const csv = 'id,description\n';
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve(csv),
    });

    // Act
    await api.exporterIncidentsCsv({ statut: 'OUVERT', priorite: 'HAUTE', localId: '' });

    // Assert
    expect(adresseAppelee()).toBe('/api/incidents/export?statut=OUVERT&priorite=HAUTE');
  });

  it('shouldThrowServerMessageWhenCsvExportFails', async () => {
    // Arrange
    simulerReponse(400, { erreur: 'La date de début doit précéder la date de fin' });

    // Act + Assert
    await expect(api.exporterIncidentsCsv()).rejects.toThrow(
      'La date de début doit précéder la date de fin'
    );
  });
});

describe('statistiques d\'un local', () => {
  it('shouldCallStatisticsOfTheLocalWhenIdIsGiven', async () => {
    // Arrange
    simulerReponse(200, { localId: 1, nombreIncidents: 2 });

    // Act
    await api.statistiquesLocal(1);

    // Assert
    expect(adresseAppelee()).toBe('/api/locaux/1/statistiques');
  });

  it('shouldReturnStatisticsWhenServerResponds', async () => {
    // Arrange
    const statistiques = { localId: 1, nomLocal: 'S-021', nombreIncidents: 2 };
    simulerReponse(200, statistiques);

    // Act
    const resultat = await api.statistiquesLocal(1);

    // Assert
    expect(resultat).toEqual(statistiques);
  });
});