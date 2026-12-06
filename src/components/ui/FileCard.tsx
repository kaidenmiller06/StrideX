import { useEffect, useState } from 'react';
import { CheckCircleFill, XLg } from 'react-bootstrap-icons';

type FileCardProps = {
  file: File;
  onRemove: () => void;
};

function FileCard({ file, onRemove }: FileCardProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="mb-2 flex h-10 w-full items-center gap-2 rounded-lg bg-stridex-grey px-2 text-white">
      {previewUrl && <img src={previewUrl} alt="" className="size-7 shrink-0 rounded object-cover" />}
      <span className="min-w-0 flex-1 truncate text-sm">{file.name}</span>
      <CheckCircleFill size={18} className="shrink-0 text-stridex-green" aria-label="Image ready" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove image"
        className="shrink-0 rounded-full p-1 text-stridex-lightgrey hover:bg-stridex-grey-hover hover:text-stridex-lightgrey-hover"
      >
        <XLg size={14} />
      </button>
    </div>
  );
}

export default FileCard;