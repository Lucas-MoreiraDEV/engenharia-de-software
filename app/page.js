'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [user, setUser] = useState(null)
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    fetchPosts()
  }, [])

  async function fetchPosts() {
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
    setPosts(data || [])
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  const filtered = filter === 'todos' ? posts : posts.filter(p => p.type === filter)

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pt-4">
        <h1 className="text-2xl font-bold text-gray-800">🔍 Achados & Perdidos</h1>
        <div className="flex gap-2">
          {user ? (
            <>
              <Link href="/novo" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700">
                + Novo Post
              </Link>
              <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-800">
                Sair
              </button>
            </>
          ) : (
            <Link href="/auth" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700">
              Entrar
            </Link>
          )}
        </div>
      </div>

      {/* Filtro */}
      <div className="flex gap-2 mb-4">
        {['todos', 'achado', 'perdido'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <p className="text-center text-gray-400 py-12">Nenhum item encontrado.</p>
        )}
        {filtered.map(post => (
          <div key={post.id} className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-start gap-3">
              {post.image_url && (
                <img src={post.image_url} alt="" className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    post.type === 'achado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {post.type === 'achado' ? '✅ Achado' : '❌ Perdido'}
                  </span>
                </div>
                <h2 className="font-semibold text-gray-800 truncate">{post.title}</h2>
                <p className="text-sm text-gray-500 line-clamp-2">{post.description}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(post.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}