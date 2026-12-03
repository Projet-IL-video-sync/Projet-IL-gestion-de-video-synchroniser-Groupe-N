const test = require("node:test");
const assert = require("node:assert");
const salonManager = require("../server/salonManager");

function creer(clientId, options = {}) {
  return salonManager.creerSalon({
    nom: "Salon test",
    clientId,
    socketId: `socket-${clientId}`,
    ...options,
  });
}

test("le créateur devient administrateur et l'identifiant privé n'est pas exposé", () => {
  const { salon, participant } = creer("secret-hote");

  assert.strictEqual(participant.isAdmin, true);
  assert.ok(participant.id);
  assert.ok(!JSON.stringify(salon).includes("secret-hote"));
});

test("un invité ne peut pas se faire passer pour un compte", () => {
  const { salon } = creer("hote-2", { userId: "3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f", pseudo: "Alice" });

  const intrus = salonManager.rejoindreSalon({
    code: salon.code,
    clientId: "user-3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f",
    socketId: "socket-intrus",
  });

  assert.strictEqual(intrus.participant.isAdmin, false);
  assert.strictEqual(intrus.salon.participants.length, 2);
});

test("un salon complet refuse un nouveau participant", () => {
  const { salon } = creer("hote-3", { maxParticipants: 2 });

  salonManager.rejoindreSalon({ code: salon.code, clientId: "b", socketId: "s-b" });
  const refus = salonManager.rejoindreSalon({ code: salon.code, clientId: "c", socketId: "s-c" });

  assert.strictEqual(refus.succes, false);
  assert.strictEqual(refus.codeErreur, "FULL");
});

test("le message porte l'identifiant public de l'auteur", () => {
  const { salon, participant } = creer("hote-4");

  const resultat = salonManager.envoyerMessage({
    code: salon.code,
    socketId: "socket-hote-4",
    texte: "Bonjour",
  });

  assert.strictEqual(resultat.message.auteurId, participant.id);
  assert.strictEqual(resultat.message.clientId, undefined);
});

test("l'administrateur voit les salons actifs sans identifiant privé", () => {
  const { salon } = creer("hote-5", { userId: "3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e70", pseudo: "Bob" });

  const ligne = salonManager.listerSalons().find((s) => s.code === salon.code);

  assert.deepStrictEqual(ligne, {
    code: salon.code,
    nom: "Salon test",
    participants: 1,
    maxParticipants: 10,
    hote: "Bob",
    messages: 0,
  });
});

test("un salon supprimé par l'administrateur disparaît", () => {
  const { salon } = creer("hote-6");

  assert.strictEqual(salonManager.supprimerSalon(salon.code.toLowerCase()), true);
  assert.strictEqual(salonManager.salons.has(salon.code), false);
  assert.strictEqual(salonManager.getCodePourSocket("socket-hote-6"), null);
  assert.strictEqual(salonManager.supprimerSalon(salon.code), false);
});
