"use client";

import { confirmer } from "@/lib/confirmation";

export default function ConfirmSubmitButton({ titre, texte, bouton, danger = false, className, children }) {
  async function handleClick(event) {
    event.preventDefault();
    const form = event.currentTarget.form;
    if (await confirmer({ titre, texte, bouton, danger })) {
      form.requestSubmit();
    }
  }

  return (
    <button type="submit" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
