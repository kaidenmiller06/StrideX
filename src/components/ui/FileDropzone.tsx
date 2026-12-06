import { useState } from 'react';
import { CloudArrowUpFill } from 'react-bootstrap-icons';

type FileDropzoneProps = {
  id?: string;
  type?: string;
  onFilesAdded: (files: File[]) => void;
};

/**
 * FileDropzone component that allows users to drag and drop files or click to upload them.
 * It accepts a file type and a callback function to handle the added files.
 * @param type - The type of file to accept (e.g., 'image', 'video').
 * @param onFilesAdded - Callback function that is called when files are added. 
 */
function FileDropzone({ id, type='image', onFilesAdded }: FileDropzoneProps) {
  const [dragging, setDragging] = useState<boolean>(false);

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    onFilesAdded(files);
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    onFilesAdded(files);
  }

  return (
    <label
      id={id}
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
      <span className="font-semibold text-white">Click to upload a {type}</span>
      <span className="text-sm text-stridex-lightgrey">or drag and drop it here</span>
      <input
        type="file"
        accept={`${type}/*`}
        onChange={onFileChange}
        className="sr-only"
      />
    </label>
  );
}

export default FileDropzone;