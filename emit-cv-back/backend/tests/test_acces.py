"""Inscription réservée aux étudiants autorisés, sans vérification par e-mail."""
from sqlalchemy import select

from app.models import Etudiant, EtudiantAutorise, InscriptionEnAttente, Utilisateur
from tests.conftest import autoriser

API = "/api/v1"
BON = {
    "nom": "RAKOTO",
    "prenom": "Hery",
    "email": "hery@emit-test.mg",
    "matricule": "EMIT-001",
    "mot_de_passe": "Motdepasse1",
    "mention_id": 1,
}


def setup_autorise():
    autoriser("RAKOTO", "Hery", "hery@emit-test.mg", "EMIT-001")


def test_inscription_autorisee_cree_immediatement_le_compte(client):
    setup_autorise()
    r = client.post(f"{API}/auth/inscription", json=BON)
    assert r.status_code == 201, r.text
    assert "e-mail" not in r.json()["message"].lower()
    login = client.post(f"{API}/auth/connexion", json={"email": BON["email"], "mot_de_passe": BON["mot_de_passe"]})
    assert login.status_code == 200
    assert login.json()["utilisateur"]["role"] == "etudiant"


def test_inscription_ne_declenche_aucun_envoi_email(client):
    setup_autorise()
    client.post(f"{API}/auth/inscription", json=BON)
    from app.services import email as mail
    assert mail.OUTBOX == []


def test_etudiant_non_autorise_refuse_cote_serveur(client):
    r = client.post(f"{API}/auth/inscription", json=BON)
    assert r.status_code == 403


def test_email_et_matricule_doivent_correspondre_a_la_meme_entree(client):
    setup_autorise()
    autre = {**BON, "email": "autre@emit-test.mg", "matricule": "EMIT-999"}
    assert client.post(f"{API}/auth/inscription", json=autre).status_code == 403


def test_nom_et_prenom_doivent_correspondre(client):
    setup_autorise()
    assert client.post(f"{API}/auth/inscription", json={**BON, "nom": "AUTRE"}).status_code == 403
    assert client.post(f"{API}/auth/inscription", json={**BON, "prenom": "Autre"}).status_code == 403


def test_meme_etudiant_ne_peut_pas_creer_un_second_compte(client):
    setup_autorise()
    assert client.post(f"{API}/auth/inscription", json=BON).status_code == 201
    second = client.post(f"{API}/auth/inscription", json=BON)
    assert second.status_code in (403, 409)


def test_inscription_valide_les_champs_et_la_mention(client):
    setup_autorise()
    assert client.post(f"{API}/auth/inscription", json={**BON, "mot_de_passe": "court"}).status_code == 422
    assert client.post(f"{API}/auth/inscription", json={**BON, "email": "pas-un-email"}).status_code == 422
    assert client.post(f"{API}/auth/inscription", json={**BON, "mention_id": 9999}).status_code == 422


def test_inscription_sans_mention_utilise_la_mention_par_defaut(client):
    setup_autorise()
    corps = {k: v for k, v in BON.items() if k != "mention_id"}
    assert client.post(f"{API}/auth/inscription", json=corps).status_code == 201


def test_connexion_identifiants_incorrects_et_compte_inexistant(client):
    setup_autorise()
    client.post(f"{API}/auth/inscription", json=BON)
    mauvais = client.post(f"{API}/auth/connexion", json={"email": BON["email"], "mot_de_passe": "Mauvais123"})
    inconnu = client.post(f"{API}/auth/connexion", json={"email": "inconnu@emit-test.mg", "mot_de_passe": "Mauvais123"})
    assert mauvais.status_code == inconnu.status_code == 401
    assert mauvais.json()["detail"] == inconnu.json()["detail"]


def test_inscription_ne_cree_pas_de_ligne_en_attente(client):
    setup_autorise()
    assert client.post(f"{API}/auth/inscription", json=BON).status_code == 201
    from app.db.session import SessionLocal
    with SessionLocal() as db:
        assert db.scalar(select(InscriptionEnAttente)) is None
        assert db.scalar(select(Etudiant).where(Etudiant.email == BON["email"])) is not None
        assert db.scalar(select(Utilisateur).where(Utilisateur.email == BON["email"])) is not None
        assert db.scalar(select(EtudiantAutorise).where(EtudiantAutorise.email == BON["email"])).utilisateur_id is not None
