'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function NovoPost() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [type, setType] = useState('perdido')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/auth')
      else setUser(data.user)
    })
  }, [])

  async function handleSubmit() {
    if (!title || !description) return setError('Preencha título e descrição.')
    setLoading(true)
    setError('')

    let image_url = null

    if (image) {
      const ext = image.name.split('.').pop()
      const filename = `${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filename, image)

      if (uploadError) {
        setError('Erro ao fazer upload da imagem.')
        setLoading(false)
        return
      }

      const { data: urlData } = supabase.storage.from('post-images').getPublicUrl(filename)
      image_url = urlData.publicUrl
    }

    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      type,
      title,
      description,
      image_url,
    })

    setLoading(false)
    if (error) return setError(error.message)
    router.push('/')
  }

  return (
    <div className="max-w-lg mx-auto p-4 pt-8">
      <button onClick={() => router.push('/')} className="text-sm text-gray-500 mb-4">← Voltar</button>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Novo Post</h1>

      <div className="flex flex-col gap-4">
        {/* Tipo */}
        <div className="flex gap-2">
          {['perdido', 'achado'].map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize ${
                type === t
                  ? t === 'perdido' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                  : 'bg-white border text-gray-600'
              }`}
            >
              {t === 'perdido' ? '❌ Perdido' : '✅ Achado'}
            </button>
          ))}
        </div>

        <input
          placeholder="Título (ex: Chave prata com chaveiro azul)"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />

        <textarea
          placeholder="Descrição (local, data, detalhes...)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={4}
          className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />

        <div>
          <label className="text-sm text-gray-500 mb-1 block">Foto (opcional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={e => setImage(e.target.files[0])}
            className="text-sm text-gray-600"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Publicando...' : 'Publicar'}
        </button>
      </div>
    </div>
  )
}