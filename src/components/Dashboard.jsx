import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import FileUploadForm from './FileUploadForm';
import FileList from './FileList';
import Reports from './Reports';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('files');
  const [refreshKey, setRefreshKey] = useState(0);
  const { user, signOut } = useAuth();

  const handleUploadSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Repositorio de Archivos</h1>
        <div style={styles.userInfo}>
          <span style={styles.userEmail}>{user?.email}</span>
          <button onClick={handleSignOut} style={styles.signOutButton}>
            Cerrar Sesión
          </button>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('files')}
          style={{
            ...styles.tab,
            ...(activeTab === 'files' ? styles.activeTab : {}),
          }}
        >
          Archivos
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          style={{
            ...styles.tab,
            ...(activeTab === 'reports' ? styles.activeTab : {}),
          }}
        >
          Informes
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'files' ? (
          <>
            <FileUploadForm onUploadSuccess={handleUploadSuccess} />
            <FileList refresh={refreshKey} />
          </>
        ) : (
          <Reports />
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f7fafc',
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '24px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: '28px',
    fontWeight: '700',
    margin: 0,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userEmail: {
    fontSize: '14px',
    opacity: 0.9,
  },
  signOutButton: {
    padding: '8px 16px',
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background 0.2s',
  },
  tabs: {
    background: 'white',
    display: 'flex',
    gap: '2px',
    padding: '0 32px',
    borderBottom: '2px solid #e2e8f0',
  },
  tab: {
    padding: '16px 24px',
    background: 'transparent',
    border: 'none',
    fontSize: '16px',
    fontWeight: '500',
    color: '#4a5568',
    cursor: 'pointer',
    borderBottom: '3px solid transparent',
    transition: 'all 0.2s',
  },
  activeTab: {
    color: '#667eea',
    borderBottom: '3px solid #667eea',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px',
  },
};
