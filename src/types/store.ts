export type StoreItem = {
  id: string,
  image: string,
  name: string,
  description: string,
  sellerId: string,
  username: string | null
};

export type StoreFormData = {
  image: File
  name: string
  description?: string
}

export type StoreFormProps = {
  onSave: (saved: StoreItem) => void
  onCancel: () => void
  error?: string | null
  saving?: boolean
}