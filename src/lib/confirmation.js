"use client";

import Swal from "sweetalert2";

const THEME = {
  background: "#111827",
  color: "#f3f4f6",
  cancelButtonColor: "#374151",
  cancelButtonText: "Annuler",
  reverseButtons: true,
  focusCancel: true,
};

export async function confirmer({ titre, texte, bouton = "Confirmer", danger = false }) {
  const resultat = await Swal.fire({
    ...THEME,
    icon: danger ? "warning" : "question",
    title: titre,
    text: texte,
    showCancelButton: true,
    confirmButtonText: bouton,
    confirmButtonColor: danger ? "#dc2626" : "#2563eb",
  });
  return resultat.isConfirmed;
}

export async function demanderMotDePasse({ titre, texte, bouton = "Confirmer" }) {
  const resultat = await Swal.fire({
    ...THEME,
    icon: "warning",
    title: titre,
    text: texte,
    input: "password",
    inputPlaceholder: "Mot de passe actuel",
    inputAttributes: { autocomplete: "current-password", "aria-label": "Mot de passe actuel" },
    showCancelButton: true,
    confirmButtonText: bouton,
    confirmButtonColor: "#dc2626",
    inputValidator: (valeur) => (!valeur ? "Le mot de passe est obligatoire." : undefined),
  });
  return resultat.isConfirmed ? resultat.value : null;
}
