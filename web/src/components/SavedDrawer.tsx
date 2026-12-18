import { useState } from 'react';
import { X, Plus, Pencil, Trash2, ExternalLink, FolderPlus, Bookmark } from 'lucide-react';
import type { Inspiration, Moodboard } from '@/types';
import type { SavedApi } from '@/hooks/useSaved';

interface SavedDrawerProps {
  open: boolean;
  onClose: () => void;
  savedApi: SavedApi;
  onSelectItem: (item: Inspiration) => void;
}

type Tab = 'saved' | 'boards';

export default function SavedDrawer({ open, onClose, savedApi, onSelectItem }: SavedDrawerProps) {
  const { saved, boards, unsave, createBoard, renameBoard, deleteBoard, addToBoard, removeFromBoard } = savedApi;
  const [tab, setTab] = useState<Tab>('saved');
  const [newBoard, setNewBoard] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [addTo, setAddTo] = useState<string | null>(null);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-cocoa-ink/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-label="Saved inspiration and moodboards"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-cocoa/10 px-6 py-5">
          <h2 className="font-serif text-2xl text-cocoa">Your library</h2>
          <button
            onClick={onClose}
            aria-label="Close saved panel"
            className="flex h-9 w-9 items-center justify-center rounded-full text-cocoa/60 transition-colors hover:bg-cocoa/5 hover:text-cocoa"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4">
          {(['saved', 'boards'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-5 py-2 text-sm transition-colors ${
                tab === t ? 'bg-cocoa text-ivory' : 'bg-cocoa/5 text-cocoa/60 hover:bg-cocoa/10'
              }`}
            >
              {t === 'saved' ? `Saved (${saved.length})` : `Moodboards (${boards.length})`}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'saved' && (
            saved.length === 0 ? (
              <div className="flex flex-col items-center gap-3 pt-16 text-center">
                <Bookmark size={32} className="text-cocoa/25" aria-hidden />
                <p className="font-serif text-lg text-cocoa">Nothing saved yet</p>
                <p className="max-w-xs text-sm text-cocoa/60">
                  Tap the bookmark on any inspiration card and it will wait for you here.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {saved.map((item) => (
                  <li key={item.id} className="rounded-2xl bg-white p-3 shadow-sm">
                    <div className="flex gap-3">
                      <button onClick={() => onSelectItem(item)} className="h-20 w-16 shrink-0 overflow-hidden rounded-lg">
                        <img src={item.image} alt="" className="h-full w-full object-cover" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-[15px] text-cocoa">{item.title}</p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-widest2 text-cocoa/50">
                          {item.category} · {item.aesthetic}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          {addTo === item.id ? (
                            boards.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {boards.map((b) => (
                                  <button
                                    key={b.id}
                                    onClick={() => { addToBoard(b.id, item); setAddTo(null); }}
                                    className="rounded-full bg-champagne-light px-2.5 py-1 text-[11px] text-cocoa transition-colors hover:bg-champagne"
                                  >
                                    {b.name}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[11px] text-cocoa/50">Create a moodboard first.</p>
                            )
                          ) : (
                            <button
                              onClick={() => setAddTo(item.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-cocoa/5 px-2.5 py-1 text-[11px] text-cocoa/70 transition-colors hover:bg-cocoa/10"
                            >
                              <FolderPlus size={11} aria-hidden /> Add to moodboard
                            </button>
                          )}
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open original of ${item.title}`}
                            className="text-cocoa/40 transition-colors hover:text-cocoa"
                          >
                            <ExternalLink size={13} />
                          </a>
                          <button
                            onClick={() => unsave(item.id)}
                            aria-label={`Remove ${item.title} from saved`}
                            className="ml-auto text-cocoa/40 transition-colors hover:text-rose-deep"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === 'boards' && (
            <>
              <form
                onSubmit={(e) => { e.preventDefault(); if (createBoard(newBoard)) setNewBoard(''); }}
                className="mb-5 flex gap-2"
              >
                <input
                  value={newBoard}
                  onChange={(e) => setNewBoard(e.target.value)}
                  placeholder="New moodboard name…"
                  aria-label="New moodboard name"
                  className="flex-1 rounded-full border border-cocoa/20 bg-white px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-rose-deep focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newBoard.trim()}
                  className="flex items-center gap-1.5 rounded-full bg-cocoa px-4 py-2.5 text-sm text-ivory transition-colors hover:bg-cocoa-deep disabled:opacity-40"
                >
                  <Plus size={14} aria-hidden /> Create
                </button>
              </form>

              {boards.length === 0 ? (
                <p className="pt-8 text-center text-sm text-cocoa/60">
                  Moodboards are empty canvases — group saved inspiration into
                  themes like “autumn layers” or “shoot ideas”.
                </p>
              ) : (
                <ul className="space-y-3">
                  {boards.map((b: Moodboard) => (
                    <li key={b.id} className="rounded-2xl bg-white p-4 shadow-sm">
                      {editing === b.id ? (
                        <form
                          onSubmit={(e) => { e.preventDefault(); renameBoard(b.id, editName); setEditing(null); }}
                          className="flex gap-2"
                        >
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            autoFocus
                            aria-label="Rename moodboard"
                            className="flex-1 rounded-full border border-cocoa/20 px-4 py-2 text-sm focus:border-rose-deep focus:outline-none"
                          />
                          <button type="submit" className="rounded-full bg-cocoa px-4 py-2 text-xs text-ivory">Save</button>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-serif text-lg text-cocoa">{b.name}</p>
                            <p className="text-[11px] uppercase tracking-widest2 text-cocoa/50">
                              {b.items.length} {b.items.length === 1 ? 'piece' : 'pieces'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => { setEditing(b.id); setEditName(b.name); }}
                              aria-label={`Rename ${b.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa/50 transition-colors hover:bg-cocoa/5 hover:text-cocoa"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => deleteBoard(b.id)}
                              aria-label={`Delete ${b.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa/50 transition-colors hover:bg-rose/10 hover:text-rose-deep"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                      {b.items.length > 0 && (
                        <div className="mt-3 grid grid-cols-4 gap-1.5">
                          {b.items.map(({ inspiration: item }) => (
                            <div key={item.id} className="group relative aspect-square overflow-hidden rounded-lg">
                              <img src={item.image} alt="" className="h-full w-full object-cover" />
                              <button
                                onClick={() => removeFromBoard(b.id, item.id)}
                                aria-label={`Remove ${item.title} from ${b.name}`}
                                className="absolute inset-0 flex items-center justify-center bg-cocoa-ink/50 opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100"
                              >
                                <Trash2 size={14} className="text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <p className="border-t border-cocoa/10 px-6 py-4 text-[11px] leading-relaxed text-cocoa/50">
          Saved locally in your browser for this demo. Accounts and cloud sync
          arrive in a later phase.
        </p>
      </aside>
    </>
  );
}
