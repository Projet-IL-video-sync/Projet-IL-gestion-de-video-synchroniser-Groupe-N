"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChatPanel from "@/components/ChatPanel";
import MemberList from "@/components/MemberList";
import PlaylistManager from "@/components/PlaylistManager";
import VideoPlayer from "@/components/VideoPlayer";
import { alerte, confirmer, toast } from "@/lib/confirmation";
import {
  buildClientIdentity,
  getSocket,
  getSocketPourUtilisateur,
  saveGuestPseudo,
} from "@/lib/socket";

export default function RoomClient({ roomCode, currentUser = null }) {
  const router = useRouter();

  const [salon, setSalon] = useState(null);
  const [myClientId, setMyClientId] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    let ignore = false;
    const socket = getSocketPourUtilisateur(currentUser?.id ?? null);
    let alerteAffichee = false;

    const quitterAvecAlerte = (titre, message) => {
      setStatus("error");
      setErrorMessage(message);
      if (alerteAffichee) return;
      alerteAffichee = true;
      alerte({ titre, texte: message, bouton: "Retour à l'accueil" }).then(() => {
        if (!ignore) router.push("/");
      });
    };

    const emitJoin = () => {
      const identity = buildClientIdentity(currentUser);
      socket.emit(
        "rejoindre_salon",
        {
          code: roomCode,
          ...identity,
        },
        (reponse) => {
          if (ignore) return;
          if (!reponse || !reponse.succes) {
            quitterAvecAlerte(
              "Accès au salon impossible",
              reponse?.message || "Impossible de rejoindre ce salon."
            );
            return;
          }

          if (!currentUser && reponse.participant?.pseudo) {
            saveGuestPseudo(reponse.participant.pseudo);
          }

          setMyClientId(reponse.participant.id);
          setSalon(reponse.salon);
          setStatus("ready");
          setErrorMessage("");
        }
      );
    };

    const onMiseAJourSalon = (salonMisAJour) => {
      if (ignore) return;
      setSalon(salonMisAJour);
    };

    const onNouveauMessage = (msg) => {
      if (ignore) return;
      setChatError("");
      setSalon((prev) => {
        if (!prev) return prev;
        if (prev.messages.some((m) => m.id === msg.id)) {
          return prev;
        }
        return {
          ...prev,
          messages: [...prev.messages, msg],
        };
      });
    };

    const onErreurChat = (err) => {
      if (ignore) return;
      setChatError(err?.message || "Erreur lors de l'envoi du message.");
    };

    const onSalonFerme = (payload) => {
      if (ignore) return;
      quitterAvecAlerte("Salon fermé", payload?.message || "Le salon a été fermé.");
    };

    const onConnect = () => {
      if (!ignore) emitJoin();
    };

    const onConnectError = () => {
      if (!ignore) {
        quitterAvecAlerte(
          "Connexion perdue",
          "Connexion au serveur temps réel impossible. Vérifiez que le serveur Node.js est démarré sur le port 4000."
        );
      }
    };

    socket.on("mise_a_jour_salon", onMiseAJourSalon);
    socket.on("nouveau_message", onNouveauMessage);
    socket.on("erreur_chat", onErreurChat);
    socket.on("salon_ferme", onSalonFerme);
    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);

    if (socket.connected) {
      Promise.resolve().then(() => {
        if (!ignore) emitJoin();
      });
    } else {
      socket.connect();
    }

    return () => {
      ignore = true;
      socket.off("mise_a_jour_salon", onMiseAJourSalon);
      socket.off("nouveau_message", onNouveauMessage);
      socket.off("erreur_chat", onErreurChat);
      socket.off("salon_ferme", onSalonFerme);
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
    };
  }, [roomCode, currentUser, router]);

  function handleSendMessage(texte) {
    setChatError("");
    const socket = getSocket();
    socket.emit(
      "envoyer_message",
      { code: salon?.code || roomCode, texte },
      (reponse) => {
        if (reponse && !reponse.succes) {
          setChatError(reponse.message);
        }
      }
    );
  }

  async function handleLeaveRoom() {
    const ok = await confirmer({
      titre: "Quitter le salon ?",
      texte: "Vous pourrez le rejoindre plus tard avec son code.",
      bouton: "Quitter",
      danger: true,
    });
    if (!ok) return;
    const socket = getSocket();
    socket.emit("quitter_salon", () => {
      router.push("/");
    });
  }

  function handleCopyCode() {
    if (!salon?.code || !navigator.clipboard) return;
    navigator.clipboard.writeText(salon.code).then(
      () => toast("Code copié"),
      () => toast("Copie impossible", "error")
    );
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white p-4">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 text-center space-y-2">
          <p className="text-sm font-semibold">Connexion au salon {roomCode}...</p>
          <p className="text-xs text-gray-400">Synchronisation avec le serveur en cours</p>
        </div>
      </div>
    );
  }

  if (status === "error" || !salon) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white p-4">
        <div className="max-w-md w-full bg-gray-900 border border-red-900/60 rounded-lg p-6 text-center space-y-4">
          <h1 className="text-lg font-bold text-red-400">Accès au salon impossible</h1>
          <p className="text-sm text-gray-300">{errorMessage}</p>
          <Link
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-semibold"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    );

  }

  const currentParticipant = salon.participants.find(
    (p) => p.id === myClientId
  );
  const isAdmin = Boolean(currentParticipant?.isAdmin);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-950 text-white">
      {/* Zone principale : En-tête + Vidéo + Playlist */}
      <main className="flex-1 flex flex-col p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-gray-900 border border-gray-800 rounded-lg p-3">
          <h1 className="text-lg font-bold">Nom du Salon : {salon.nom}</h1>
          {/* Groupe centré : Nom + Code + Badge Hôte */}
          <div className="flex-1 flex items-center justify-center gap-2.5 flex-wrap">
            

            <button
              type="button"
              onClick={handleCopyCode}
              title="Cliquer pour copier le code"
              className="text-xs px-2.5 py-1 rounded border font-mono cursor-pointer transition bg-gray-800 hover:bg-gray-700 border-gray-600 text-gray-200"
            >
              Code : {salon.code}
            </button>

            {isAdmin && (
              <span className="text-xs px-2 py-0.5 rounded bg-blue-950 border border-blue-800 text-blue-300">
                Hôte du salon
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleLeaveRoom}
            className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
          >
            Quitter le salon
          </button>
        </div>

        <div className="w-full max-w-3xl mx-auto">
          <VideoPlayer videoId={salon.videoState?.videoId || null} />
        </div>
        {/* durant le test
        <PlaylistManager items={salon.playlist || []} />
        */}
        {/* valeur test */}
        <PlaylistManager
          items={[
            { id: "1", title: "OPA GANG MA STYLE" },
            { id: "2", title: "BLI BLI PATAPIM" },
          ]}
        />
      </main>

      {/* Barre latérale : Membres + Chat */}
      <aside className="w-full md:w-80 md:h-screen md:sticky md:top-0 bg-gray-900 border-t md:border-t-0 md:border-l border-gray-800 p-4 flex flex-col">
        <MemberList
          members={salon.participants}
          maxParticipants={salon.maxParticipants}
          currentClientId={myClientId}
        />

        <ChatPanel
          messages={salon.messages}
          currentClientId={myClientId}
          chatError={chatError}
          onSendMessage={handleSendMessage}
        />
      </aside>
    </div>
  );
}
