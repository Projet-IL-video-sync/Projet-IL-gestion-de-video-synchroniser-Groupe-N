// 1. Fichier enfant : src/components/PlaylistManager.jsx
"use client";

export default function PlaylistManager({items = []}) {
  return (
        /* Encart Playlist collaborative */
        <div className="flex-1 flex flex-col mt-4 bg-gray-900 rounded-lg border border-gray-800 p-4">
          <h2 className="text-xs font-semibold uppercase text-gray-400 mb-3">
            Playlist ({items.length})
          </h2>

          {/* Barre d'ajout d'une URL YouTube */}
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              placeholder="Ajouter le lien Vidéo Youtube"
              className="flex-1 p-2 text-sm rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
            />
            <button className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-sm font-semibold">
              Ajouter
            </button>
          </div>

          {/* Liste bornée en hauteur avec défilement interne */}
          {items.length === 0 ? (
            <p className="text-xs text-gray-500 italic">
              Aucune vidéo dans la playlist pour le moment.
            </p> 
            ) : (
            <ul className="space-y-1.5 text-xs max-h-48 overflow-y-auto pr-1">
              {items.map((item, index) => (
                <li
                  key={item.id || index}
                  className="flex items-center justify-between bg-gray-800/80 px-2.5 py-1.5 rounded"
                >
                  <span className="truncate pr-2 text-gray-200">
                    {index + 1}. {item.title || item.videoUrl}
                  </span>
                  <button
                    type="button"
                    className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
          )}
          
        </div>
  );
}