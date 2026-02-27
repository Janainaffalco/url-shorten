// apps/web/src/pages/Stats.tsx

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Stats.css';

const API_URL = 'http://localhost:3000';

interface StatsData {
  link: {
    id: string;
    shortCode: string;
    longUrl: string;
    title: string | null;
  };
  totalClicks: number;
  accessesByDay: Record<string, number>;
  recentAccesses: Array<{
    ipAddress: string;
    userAgent: string;
    accessedAt: string;
  }>;
}

export function Stats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [id]);

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/server/links/${id}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      alert('Erro ao carregar estatísticas');
      navigate('/links');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Carregando...</div>;
  }

  if (!stats) {
    return <div className="container">Erro ao carregar dados</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1>📊 Estatísticas do Link</h1>
          <a href="/links" className="btn-secondary">← Voltar</a>
        </div>

        <div className="stats-header">
          <div>
            <h3>{stats.link.title || 'Sem título'}</h3>
            <p className="short-code">
              <a 
                href={`${API_URL}/${stats.link.shortCode}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {API_URL}/{stats.link.shortCode}
              </a>
            </p>
            <p className="long-url">{stats.link.longUrl}</p>
          </div>
          <div className="total-clicks">
            <span className="number">{stats.totalClicks}</span>
            <span className="label">Total de Cliques</span>
          </div>
        </div>

        <div className="section">
          <h2>Acessos por Dia</h2>
          <div className="chart">
            {Object.entries(stats.accessesByDay)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([day, count]) => (
                <div key={day} className="bar-container">
                  <div className="bar-label">
                    {new Date(day).toLocaleDateString('pt-BR')}
                  </div>
                  <div className="bar-wrapper">
                    <div 
                      className="bar" 
                      style={{ 
                        width: `${(count / stats.totalClicks) * 100}%` 
                      }}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="section">
          <h2>Acessos Recentes</h2>
          <table>
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>IP</th>
                <th>Navegador</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentAccesses.map((access, index) => (
                <tr key={index}>
                  <td>
                    {new Date(access.accessedAt).toLocaleString('pt-BR')}
                  </td>
                  <td>{access.ipAddress || 'N/A'}</td>
                  <td className="user-agent">
                    {access.userAgent?.substring(0, 50) || 'N/A'}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}