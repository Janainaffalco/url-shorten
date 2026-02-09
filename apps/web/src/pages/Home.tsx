/* eslint-disable @typescript-eslint/no-unused-vars */
// apps/web/src/pages/Home.tsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import './Home.css';

const API_URL = 'http://localhost:3000';

export function Home() {
  const [longUrl, setLongUrl] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API_URL}/api/links`, {
        url: longUrl,
        customCode: shortCode || undefined,
      });

      // Limpar formulário
      setLongUrl('');
      setShortCode('');
      
      // Atualizar lista
      setRefreshKey(prev => prev + 1);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao encurtar link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="left-panel">
        <div className="form-card">
          <h2>Novo link</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>LINK ORIGINAL</label>
              <input
                type="url"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                placeholder="www.exemplo.com.br"
                required
              />
            </div>

            <div className="input-group">
              <label>LINK ENCURTADO</label>
              <input
                type="text"
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                placeholder="brev.ly/"
                pattern="[a-zA-Z0-9-_]*"
              />
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar link'}
            </button>
          </form>
        </div>
      </div>

      <div className="right-panel">
        <div className="links-card">
          <div className="links-header">
            <h2>Meus links</h2>
            <button className="export-btn">
              ⬇ Baixar CSV
            </button>
          </div>

          <LinksTable key={refreshKey} />
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE DA TABELA (SEPARADO)
// ============================================

function LinksTable() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ DECLARAR loadLinks ANTES de usar
  const loadLinks = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/links?limit=10`);
      setLinks(response.data.links);
    } catch (error) {
      console.error('Erro ao carregar links:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ AGORA pode chamar loadLinks
  useEffect(() => {
    loadLinks();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Remover este link?')) return;

    try {
      await axios.delete(`${API_URL}/api/links/${id}`);
      setLinks(links.filter(link => link.id !== id));
    } catch (error) {
      alert('Erro ao remover link');
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner"></div>
        <p>Carregando...</p>
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔗</div>
        <p>AINDA NÃO EXISTEM LINKS CADASTRADOS</p>
      </div>
    );
  }

  return (
    <div className="links-table">
      <table>
        <thead>
          <tr>
            <th>Link Original</th>
            <th>Link Encurtado</th>
            <th>Cliques</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr key={link.id}>
              <td className="url-cell">
                <a href={link.longUrl} target="_blank" rel="noopener noreferrer">
                  {link.longUrl}
                </a>
              </td>
              <td className="short-cell">
                <a href={`${API_URL}/${link.shortCode}`} target="_blank" rel="noopener noreferrer">
                  brev.ly/{link.shortCode}
                </a>
              </td>
              <td className="clicks-cell">{link.clicks}</td>
              <td className="actions-cell">
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(link.id)}
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}