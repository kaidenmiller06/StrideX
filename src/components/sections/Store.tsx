import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

import Header from './Header';
import StoreForm from '../ui/StoreForm';

import { authClient } from '../../lib/authClient'
import type { StoreItem } from '../../types/store'

function Store(){
  const { data: session } = authClient.useSession();
  const [items, setItems] = useState<StoreItem[]>([]);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/store')
      .then((r) => (r.ok ? r.json() : {items: []}))
      .then(({items}) => setItems(items))
      .catch((err) => {
        console.error(err);
        toast.error('Failed to load store items');
      });
  }, []);

  const closeForm = () => {
    setCreating(false);
    setError(null);
  }

  const handleSave = (saved: StoreItem) => {
    setItems((prev) => [saved, ...prev]);
    setCreating(false);
  }

  // Asks the server to delete one item
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/store/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        toast.success('Item deleted', { id: 'store-success' });
      }
    } catch {
      // network error: server leaves the item alone
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      {creating ? (
        <StoreForm onSave={handleSave} onCancel={closeForm} saving={saving} />
      ) : (
        <main className="flex-1 bg-stridex-grey p-4 text-white">
          <div className="mx-auto max-w-7xl">
            {session && (
              <button
                onClick={() => setCreating(true)}
                className="mb-6 rounded-full border border-white px-4 py-2 hover:bg-stridex-lightgrey"
              >
                Add to Store
              </button>
            )}

            {items.length === 0 ? (
              <p>Nothing here yet.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {items.map((item) => (
                  <li key={item.id}>

                    {/* Clicking the image opens the owner's profile */}
                    <Link to={`/profile/${item.username}`} className="block">
                      <img
                        src={item.image}
                        alt={item.name || 'Store item'}
                        loading="lazy"
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                      {item.name && <p className="mt-1 text-sm">{item.name}</p>}
                      {item.description && <p className="mt-1 text-sm">{item.description}</p>}
                    </Link>

                    {/* Only the user who posted it sees this button.*/}
                    {session?.user.id === item.sellerId && (
                      <button
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="mt-1 rounded-full border border-red-400 px-3 py-1 text-sm text-red-400 hover:bg-white/10"
                      >
                        Delete
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      )}
    </div>
  )
}

export default Store;