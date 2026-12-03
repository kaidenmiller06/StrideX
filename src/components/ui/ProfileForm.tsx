import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Cropper, { type Area } from "react-easy-crop";
import { Person, PencilFill, CloudArrowUpFill, ChevronLeft, XLg, ZoomIn, ZoomOut } from "react-bootstrap-icons";
import { toast } from "react-hot-toast";

import FormInput from "./FormInput";
import Button from "./Button";
import type { ProfileFormProps } from "../../types/profile";
import { authClient } from "../../lib/authClient";
import { handleInvalid } from "../../lib/formValidation";
import { getCroppedBlob } from "../../lib/cropImage";

function ProfileForm({ profile, onSave, onCancel, canDelete }: ProfileFormProps) {
  const { refetch: refetchSession } = authClient.useSession();
  const navigate = useNavigate();

  const [avatarBlob, setAvatarBlob] = useState<Blob | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);

  const [username, setUsername] = useState<string>(profile?.username ?? '');
  const [bio, setBio] = useState<string>(profile?.bio ?? '');
  const [tags, setTags] = useState<string[]>(profile?.tags ?? []);

  const [dragging, setDragging] = useState<boolean>(false);
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  const [editingImage, setEditingImage] = useState<boolean>(false);
  const [savingImage, setSavingImage] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  const displayImage = avatarPreview ?? profile?.image ?? null;

  // revoke on unmount
  useEffect(() => {
    return () => { if (avatarPreview) URL.revokeObjectURL(avatarPreview); };
  }, [avatarPreview]);

  /**
   * Save the profile data to the server and call the onSave callback with the updated data.
   * @param e - The form submission event.
   */
  const submitProfile = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      body.append('username', username);
      body.append('bio', bio);
      body.append('tags', JSON.stringify(tags));
      if (avatarBlob) body.append('image', avatarBlob, 'avatar.webp');

      const res = await fetch("/api/profile/me", { method: "PUT", body });

      // If the user is not authenticated, redirect to the auth page.
      if (res.status === 401) {
        toast.error(
          "You must be signed in to save your profile",
          { id: 'profile-error' }
        );
        navigate("/auth");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(
          data?.error ?? "Could not save profile",
          { id: 'profile-error' }
        );
        return;
      }

      const { profile: saved } = await res.json();
      toast.success("Profile saved", { id: 'profile-success' });
      if (avatarBlob) refetchSession().catch((err) => console.error("Failed to refetch session after profile save", err));
      onSave(saved);
    } catch {
      toast.error(
        "Network error, please try again",
        { id: 'profile-error' }
      );
    } finally {
      setSaving(false);
    }
  }

  /**
   * Delete the current user's account and profile. Signs the user out and redirects to the home page.
   */
  const deleteAccount = async () => {
    if (!confirm("Delete your account? Your profile and login will be permanently removed. This cannot be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/me", { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error(`Delete request failed: ${res.status}`);

      // Ensure user is no longer authenticated after account deletion
      try {
        await authClient.signOut();
      } catch {
        console.error("Failed to sign out after account deletion");
      }

      toast.success("Account deleted", { id: 'profile-success' });
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      toast.error(
        "Failed to delete account. Please try again.",
        { id: 'profile-error' }
      );
      setDeleting(false);
    }
  };

  // When crop finished, save cropped area pixels
  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = '';
  }

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  /**
   * If the file is an image, set it as the avatar blob and create a preview URL for it.
   * @param file - The image to set as the avatar
   */
  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
    setSourceUrl(URL.createObjectURL(file));
  }

  const closeImageEditor = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceUrl(null);
    setEditingImage(false);
  }

  /**
   * Save the cropped image to the server and call the onImageCropped callback with the new image blob and preview URL.
   * @returns 
   */
  const handleSaveImage = async () => {
    if (!sourceUrl || !croppedAreaPixels) return;
    setSavingImage(true);
    try {
      const blob = await getCroppedBlob(sourceUrl, croppedAreaPixels, rotation);
      setAvatarBlob(blob);
      setAvatarPreview(URL.createObjectURL(blob));
      closeImageEditor();
    } catch (err) {
      console.error(err);
      toast.error('Could not process that image. Please try another.', { id: 'profile-error' });
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <main className="flex-1 bg-stridex-grey">
      {editingImage ? (
        <div className="mx-auto mt-10 flex max-w-sm flex-col gap-3 rounded-2xl bg-stridex-black p-6 text-white">
          {/* Image editor header */}
          <div className="flex flex-row justify-between items-center mb-2">
            {sourceUrl && (
              <Button
                variant="grey"
                onClick={() => { URL.revokeObjectURL(sourceUrl); setSourceUrl(null); }}
                aria-label="Back to upload profile photo step"
                className="px-2!"
              >
                <ChevronLeft size={20} />
              </Button>
            )}

            <h1 className="text-xl font-bold">{sourceUrl ? "Crop and Rotate" : "Upload Profile Photo"}</h1>

            <Button
              variant="grey"
              onClick={closeImageEditor}
              aria-label="Back to profile form"
              className="px-2!"
            >
              <XLg size={20} />
            </Button>
          </div>

          {sourceUrl ? (
            <>
              {/* Image crop and rotate section */}
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black">
                <Cropper
                  image={sourceUrl}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  objectFit="contain"
                  minZoom={1}
                  maxZoom={3}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={onCropComplete}
                />
              </div>

              <div className="mt-2 flex items-center gap-2">
                <Button
                  variant="grey"
                  onClick={() => setZoom((z) => Math.max(3, z + 0.5))}
                  disabled={zoom >= 3}
                  className="px-2!">
                  <ZoomIn size={20} />
                </Button>

                <Button
                  variant="grey"
                  onClick={() => setZoom((z) => Math.min(1, z - 0.5))}
                  disabled={zoom <= 1}
                  className="px-2!">
                  <ZoomOut size={20} />
                </Button>

                <Button
                  variant="grey"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="w-full px-2!">
                  Rotate 90°
                </Button>
              </div>

              <Button
                variant="primary"
                onClick={handleSaveImage}
                loading={savingImage}
                disabled={!croppedAreaPixels}>
                Save
              </Button>
            </>
          ) : (
            <>
              {/* Image upload area */}
              <label
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-stridex-green ${
                  dragging
                    ? 'border-stridex-green bg-stridex-green/10'
                    : 'border-stridex-lightgrey hover:border-stridex-lightgrey-hover hover:bg-stridex-black-hover'
                }`}
              >
                <CloudArrowUpFill size={36} className="text-stridex-lightgrey" />
                <span className="font-semibold text-white">Click to upload an image</span>
                <span className="text-sm text-stridex-lightgrey">or drag and drop it here</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onFileChange}
                  className="sr-only"
                />
              </label>
            </>
          )}
        </div>
      ) : (
        <form
          onSubmit={submitProfile} onInvalidCapture={handleInvalid}
          className="mx-auto mt-10 flex max-w-sm flex-col gap-3 rounded-2xl bg-stridex-black p-6 text-white"
        >
          <div className="flex flex-col gap-2 mb-4">
            {/* Form Header */}
            <div className="flex flex-row justify-between gap-2 mb-2">
              <h1 className="text-2xl font-bold">
                {profile ? "Edit Profile" : "Create Profile"}
              </h1>

              {onCancel && (
                <Button
                  variant="grey"
                  type="button"
                  onClick={onCancel}
                  aria-label="Back to profile page"
                  className="px-2!"
                >
                  <XLg size={20} />
                </Button>
              )}
            </div>
            <div className="flex flex-row justify-between gap-2 mb-2">
              <p className="text-sm">
                {profile ? "Update your profile information below." : "Tell us a bit about yourself to get started."} Click on the avatar to upload a profile photo.
              </p>

              <button
                type="button"
                onClick={() => setEditingImage(true)}
                aria-label="Change profile photo"
                className="group relative size-[75px] shrink-0 cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stridex-green"
              >
                {displayImage ? (
                  <img src={displayImage} alt="" className="size-full rounded-full object-cover transition group-hover:brightness-75" />
                ) : (
                  <Person size={75} className="text-stridex-lightgrey transition group-hover:text-stridex-lightgrey-hover group-active:text-stridex-lightgrey-active" />
                )}

                <PencilFill
                  size={30}
                  className="absolute bottom-0 right-0 rounded-full bg-stridex-black p-1.5 text-stridex-lightgrey transition-colors group-hover:bg-stridex-black-hover group-hover:text-stridex-lightgrey-hover group-active:bg-stridex-black-active group-active:text-stridex-lightgrey-active"
                />
              </button>
            </div>

            {/* Form inputs */}
            <FormInput id="username" label="Username" type="text" placeholder="Enter Username"
              value={username} onChange={(e) => setUsername(e.target.value)}
              required pattern="[a-zA-Z0-9_]{3,20}" title="3-20 letters, numbers, or underscores" />

            <FormInput id="bio" label="Bio" multiline placeholder="Enter User Bio"
              value={bio ?? ''} onChange={(e) => setBio(e.target.value)}
              maxLength={150} />

            <FormInput id="tags" label="Tags" type="text" placeholder="Enter Tags (comma-separated)"
              value={tags.join(', ')} onChange={(e) => setTags(e.target.value.split(',').map((t) => t.trim()))}
              maxLength={100} />
            
            {/* Action buttons */}
            {onCancel && <Button type="button" variant="grey" className="mb-2" onClick={onCancel}>
              Cancel
            </Button>}

            <Button type="submit" variant="primary" className="mb-2"  loading={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </Button>

            {canDelete && <Button
              type="button" variant="danger" onClick={deleteAccount} loading={deleting}>
              {deleting ? "Deleting..." : "Delete Account"}
            </Button>}
          </div>
        </form>
      )}
    </main>
  );
}

export default ProfileForm;