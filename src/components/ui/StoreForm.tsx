import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { XLg } from 'react-bootstrap-icons';

import Button from './Button';
import FormInput from './FormInput';
import FileDropzone from './FileDropzone';
import FileCard from './FileCard';

import type { StoreFormProps } from '../../types/store';
import { handleInvalid } from '../../lib/formValidation';

function StoreForm({ onSave, onCancel }: StoreFormProps){
  const navigate = useNavigate();

  const [image, setImage] = useState<File | null>(null);
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const [saving, setSaving] = useState<boolean>(false);

  const uploadHandler = (files: File[]) => {
    if (files.length > 0) {
      setImage(files[0]);
    }
  }

  const submitStoreItem = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (!image) {
      toast.error("Please select an image to upload", { id: 'store-error' });
      document.getElementById('file-dropzone')?.focus();
      return;
    }

    setSaving(true);
    try {
      const body = new FormData();
      body.append('image', image);
      body.append('name', name);
      body.append('description', description);

      const res = await fetch('/api/store', { method: 'POST', body });

      // If the user is not authenticated, redirect to the auth page.
      if (res.status === 401) {
        toast.error(
          "You must be signed in to create store listings",
          { id: 'store-error' }
        );
        navigate("/auth");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(
          data?.error ?? "Could not save store item",
          { id: 'store-error' }
        );
        return;
      }

      const { item: saved } = await res.json();
      toast.success("Store item saved", { id: 'store-success' });
      onSave(saved);
    } catch {
      toast.error(
        "Network error, please try again",
        { id: 'store-error' }
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex-1 bg-stridex-grey">
      <form
        onSubmit={submitStoreItem} onInvalidCapture={handleInvalid}
        className="mx-auto mt-10 flex max-w-sm flex-col gap-3 rounded-2xl bg-stridex-black p-6 text-white"
      >
        {/* Form Header */}
        <div className="flex flex-row justify-between gap-2 mb-2">
          <h1 className="text-2xl font-bold">List a new item</h1>

          <Button
            variant="grey"
            type="button"
            onClick={onCancel}
            aria-label="Back to store page"
            className="px-2!"
          >
            <XLg size={20} />
          </Button>
        </div>

        <FileDropzone id="file-dropzone" type="image" onFilesAdded={uploadHandler} />

        {image && (
          <FileCard file={image} onRemove={() => setImage(null)} />
        )}

        <FormInput id="name" label="Name" type="text" placeholder="Adidas Evo SL Mens Size 10"
          value={name} onChange={(e) => setName(e.target.value)} required maxLength={75} />

        <FormInput id="description" label="Description" multiline placeholder="Brand new pair of Adidas Evo SL trainers. Size 10, in perfect condition."
          value={description} onChange={(e) => setDescription(e.target.value)}
          maxLength={150} />

        <Button type="button" variant="grey" className="mb-2" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" variant="primary" className="mb-2" loading={saving}>
          {saving ? "Adding..." : "Add to Store"}
        </Button>
      </form>
    </main>
  )
}

export default StoreForm;