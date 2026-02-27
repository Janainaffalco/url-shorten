// apps/web/src/pages/Links.tsx

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Links.css';

const API_URL = 'http://localhost:3000';

interface Link {
  id: string;
  shortCode: string;
  longUrl: string;
  title: string | null;
  clicks: number;
  createdAt: string;
}

export function Links() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadLinks();
  }, []);

  const loadLinks = async () => {
    try {
      const response = await axios.get(`${API_URL}/server/links?limit=50`);
      setLinks(response.data.links);
    } catch (error) {
      console.error('Erro ao carregar links:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este link?')) return;

    try {
      await axios.delete(`${API_URL}/server/links/${id}`);
      setLinks(links.filter(link => link.id !== id));
    } catch (error) {
      alert('Erro ao remover link');
    }
  };

  const handleStats = (id: string) => {
    navigate(`/links/${id}/stats`);
  };

  if (loading) {
    return <div className="container">Carregando...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1>📊 Gerenciar Links</h1>
          <a href="/" className="btn-secondary">← Voltar</a>
        </div>

        {links.length === 0 ? (
          <p className="empty">Nenhum link cadastrado ainda.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Código</th>
                  <th>URL Original</th>
                  <th>Cliques</th>
                  <th>Criado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {links.map(link => (
                  <tr key={link.id}>
                    <td>{link.title || '-'}</td>
                    <td>
                      <a 
                        href={`${API_URL}/${link.shortCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="short-code"
                      >
                        {link.shortCode}
                      </a>
                    </td>
                    <td className="url-cell">
                      <a 
                        href={link.longUrl} 
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.longUrl.substring(0, 50)}...
                      </a>
                    </td>
                    <td className="clicks">{link.clicks}</td>
                    <td>{new Date(link.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td className="actions">
                      <button 
                        onClick={() => handleStats(link.id)}
                        className="btn-stats"
                      >
                        📈
                      </button>
                      <button 
                        onClick={() => handleDelete(link.id)}
                        className="btn-delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}