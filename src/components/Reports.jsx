import { useState, useEffect } from 'react';
import { fileService } from '../services/fileService';

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await fileService.getFileStats();
      setStats(data);
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Cargando reportes...</div>;
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.mainTitle}>Informes y Estadísticas</h2>

      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryNumber}>{stats?.total || 0}</div>
          <div style={styles.summaryLabel}>Total de Archivos</div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryNumber}>{stats?.byUser?.length || 0}</div>
          <div style={styles.summaryLabel}>Usuarios Activos</div>
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.title}>Archivos por Usuario</h3>
        <div style={styles.table}>
          <div style={styles.headerRow}>
            <div style={styles.headerCell}>Usuario</div>
            <div style={styles.headerCell}>Nombre Completo</div>
            <div style={styles.headerCell}>Cantidad de Archivos</div>
          </div>
          {stats?.byUser?.map((user, index) => (
            <div key={index} style={styles.row}>
              <div style={styles.cell}>{user.email}</div>
              <div style={styles.cell}>{user.fullName}</div>
              <div style={styles.cell}>{user.count}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.title}>Archivos por Fecha de Publicación</h3>
        <div style={styles.table}>
          <div style={styles.headerRow}>
            <div style={styles.headerCell}>Fecha de Publicación</div>
            <div style={styles.headerCell}>Cantidad de Archivos</div>
          </div>
          {stats?.byDate
            ?.sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((item, index) => (
              <div key={index} style={styles.row}>
                <div style={styles.cell}>{new Date(item.date).toLocaleDateString()}</div>
                <div style={styles.cell}>{item.count}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '24px',
  },
  mainTitle: {
    fontSize: '24px',
    fontWeight: '600',
    marginBottom: '24px',
    color: '#1a202c',
  },
  loading: {
    padding: '40px',
    textAlign: 'center',
    color: '#4a5568',
  },
  summary: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  summaryCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '24px',
    borderRadius: '8px',
    textAlign: 'center',
    color: 'white',
  },
  summaryNumber: {
    fontSize: '36px',
    fontWeight: '700',
    marginBottom: '8px',
  },
  summaryLabel: {
    fontSize: '14px',
    opacity: 0.9,
  },
  section: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#1a202c',
  },
  table: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
    background: '#e2e8f0',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  headerRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 2fr 1fr',
    background: '#4a5568',
    color: 'white',
    fontWeight: '600',
    fontSize: '14px',
  },
  headerCell: {
    padding: '12px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '2fr 2fr 1fr',
    background: 'white',
    fontSize: '14px',
  },
  cell: {
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
  },
};
