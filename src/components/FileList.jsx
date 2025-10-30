import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fileService } from '../services/fileService';
import EditFileModal from './EditFileModal';

export default function FileList({ refresh }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingFile, setEditingFile] = useState(null);
  const { user } = useAuth();

  const loadFiles = async () => {
    try {
      const data = await fileService.getFiles();
      setFiles(data);
    } catch (err) {
      console.error('Error loading files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [refresh]);

  const handleDownload = async (file) => {
    try {
      const blob = await fileService.downloadFile(file.file_path);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert('Error al descargar el archivo: ' + err.message);
    }
  };

  const handleDelete = async (file) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este archivo?')) {
      return;
    }

    try {
      await fileService.deleteFile(file.id, file.file_path);
      loadFiles();
    } catch (err) {
      alert('Error al eliminar el archivo: ' + err.message);
    }
  };

  const handleEditSuccess = () => {
    setEditingFile(null);
    loadFiles();
  };

  if (loading) {
    return <div style={styles.loading}>Cargando archivos...</div>;
  }

  if (files.length === 0) {
    return (
      <div style={styles.empty}>
        <p>No hay archivos disponibles</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Archivos Disponibles</h2>
      <div style={styles.table}>
        <div style={styles.headerRow}>
          <div style={styles.headerCell}>Nombre</div>
          <div style={styles.headerCell}>Tipo</div>
          <div style={styles.headerCell}>Autor</div>
          <div style={styles.headerCell}>Fecha Publicación</div>
          <div style={styles.headerCell}>Subido por</div>
          <div style={styles.headerCell}>Acciones</div>
        </div>
        {files.map((file) => (
          <div key={file.id} style={styles.row}>
            <div style={styles.cell}>{file.file_name}</div>
            <div style={styles.cell}>{file.requirement_type}</div>
            <div style={styles.cell}>{file.author}</div>
            <div style={styles.cell}>{new Date(file.publication_date).toLocaleDateString()}</div>
            <div style={styles.cell}>{file.profiles?.full_name || file.profiles?.email || 'Unknown'}</div>
            <div style={styles.cell}>
              <div style={styles.actions}>
                <button
                  onClick={() => handleDownload(file)}
                  style={styles.downloadButton}
                  title="Descargar"
                >
                  ⬇
                </button>
                {file.user_id === user.id && (
                  <>
                    <button
                      onClick={() => setEditingFile(file)}
                      style={styles.editButton}
                      title="Editar"
                    >
                      ✏
                    </button>
                    <button
                      onClick={() => handleDelete(file)}
                      style={styles.deleteButton}
                      title="Eliminar"
                    >
                      🗑
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingFile && (
        <EditFileModal
          file={editingFile}
          onClose={() => setEditingFile(null)}
          onSuccess={handleEditSuccess}
        />
      )}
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
  title: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '20px',
    color: '#1a202c',
  },
  loading: {
    padding: '40px',
    textAlign: 'center',
    color: '#4a5568',
  },
  empty: {
    padding: '40px',
    textAlign: 'center',
    color: '#4a5568',
    background: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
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
    gridTemplateColumns: '2fr 1.5fr 1.5fr 1.2fr 1.5fr 1.2fr',
    background: '#667eea',
    color: 'white',
    fontWeight: '600',
    fontSize: '14px',
  },
  headerCell: {
    padding: '12px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 1.5fr 1.2fr 1.5fr 1.2fr',
    background: 'white',
    fontSize: '14px',
  },
  cell: {
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  downloadButton: {
    padding: '6px 10px',
    background: '#48bb78',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  editButton: {
    padding: '6px 10px',
    background: '#ed8936',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  deleteButton: {
    padding: '6px 10px',
    background: '#f56565',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
};
