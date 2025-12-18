import React, { useState, useRef } from 'react';
import axios from 'axios';

const BACKEND = 'http://localhost:4000';

const styles = {
  // --- 1. Background Design (Flexible & Textured) ---
  pageBackground: {
    minHeight: '100vh',
    width: '100%',
    // Layered background: A base green gradient + a subtle radial spotlight for depth
    background: `
      radial-gradient(circle at 50% 10%, rgba(255,255,255,0.4) 0%, transparent 60%),
      linear-gradient(135deg, #e0f2f1 0%, #a5d6a7 100%)
    `,
    display: 'flex',
    alignItems: 'flex-start', // Aligns to top so it doesn't center awkwardly on long forms
    justifyContent: 'center',
    padding: '40px 20px', // Flexible padding for mobile vs desktop
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    boxSizing: 'border-box',
  },

  // --- 2. Flexible Mix Width Card ---
  card: {
    width: '100%',        // Fluid width
    maxWidth: '800px',    // Maximum width cap
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Slight translucency
    borderRadius: '24px',
    boxShadow: '0 20px 50px rgba(0, 70, 0, 0.15)', // Deep soft shadow
    padding: '40px',
    position: 'relative',
    backdropFilter: 'blur(10px)', // Glassmorphism effect if supported
  },

  // Header
  headerContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '35px',
    marginTop: '-30px', // Pulls the badge up to overlap the top edge
  },
  headerPill: {
    background: 'linear-gradient(90deg, #43a047 0%, #2e7d32 100%)',
    color: 'white',
    padding: '15px 40px',
    borderRadius: '50px',
    fontSize: '1.4em',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 8px 20px rgba(46, 125, 50, 0.4)',
    letterSpacing: '0.5px',
  },

  sectionTitle: {
    fontSize: '1.2em',
    fontWeight: '700',
    color: '#2e7d32', // Dark green text
    marginBottom: '20px',
    marginTop: '10px',
    borderBottom: '2px solid #e8f5e9',
    paddingBottom: '8px',
  },

  // --- 3. Flexible Grid System ---
  row: {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px',
    flexWrap: 'wrap', // CRITICAL: Allows stacking on smaller screens
  },
  col: {
    flex: '1 1 300px', // Grow: 1, Shrink: 1, Basis: 300px (Triggers wrap if <300px)
    display: 'flex',
    flexDirection: 'column',
  },

  label: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#546e7a',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '12px 16px',
    border: '1px solid #cfd8dc',
    borderRadius: '10px',
    fontSize: '1rem',
    outline: 'none',
    transition: 'all 0.2s ease',
    backgroundColor: '#fff',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
  },
  
  // Findings Section
  findingsBox: {
    backgroundColor: '#f1f8e9', // Very light green tint
    borderRadius: '16px',
    padding: '25px',
    marginBottom: '25px',
    border: '1px dashed #a5d6a7',
  },
  textArea: {
    width: '100%',
    padding: '12px 5px',
    border: '1px solid #cfd8dc',
    borderRadius: '10px',
    minHeight: '100px',
    fontFamily: 'inherit',
    resize: 'vertical',
    marginRight: '20px',
    marginBottom: '20px',
    backgroundColor: '#fff',
  },

  // File Upload
  uploadBox: {
    border: '2px dashed #90a4ae',
    borderRadius: '10px',
    backgroundColor: '#eceff1',
    padding: '0',
    textAlign: 'center',
    cursor: 'pointer',
    height: '46px', 
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    transition: 'background-color 0.2s',
  },
  fileInputHidden: {
    position: 'absolute',
    opacity: 0,
    top: 0, 
    left: 0,
    width: '100%',
    height: '100%',
    cursor: 'pointer',
  },

  // Buttons
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '15px',
    marginTop: '40px',
    borderTop: '1px solid #eee',
    paddingTop: '20px',
  },
  btnPrimary: {
    background: 'linear-gradient(90deg, #66bb6a 0%, #43a047 100%)',
    color: 'white',
    padding: '14px 35px',
    borderRadius: '12px',
    border: 'none',
    fontWeight: '600',
    fontSize: '1rem',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(67, 160, 71, 0.3)',
    transition: 'transform 0.1s',
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    color: '#78909c',
    padding: '14px 25px',
    borderRadius: '12px',
    border: '1px solid #cfd8dc',
    fontWeight: '600',
    fontSize: '1rem',
    cursor: 'pointer',
  }
};

export default function App() {
  const [form, setForm] = useState({
    project: '',
    site: '',
    inspector: '',
    date: new Date().toISOString().slice(0, 10),
    hazards: '',
    actions: '',
    typedSignature: ''
  });
  const [signatureFile, setSignatureFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f) setSignatureFile(f);
  };

  const handleClear = () => {
    setForm({
      project: '',
      site: '',
      inspector: '',
      date: '',
      hazards: '',
      actions: '',
      typedSignature: ''
    });
    setSignatureFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (signatureFile) fd.append('signature', signatureFile);

      const res = await axios.post(`${BACKEND}/generate-pdf`, fd, {
        responseType: 'arraybuffer',
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Safety_Report_${form.project || 'Form'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.pageBackground}>
      <div style={styles.card}>
        
        {/* Header Badge */}
        <div style={styles.headerContainer}>
          <div style={styles.headerPill}>
            <span>🛡️</span> Site Safety Inspection
          </div>
        </div>

        <form onSubmit={submit}>
          
          <h3 style={styles.sectionTitle}>1. Inspection Details</h3>
          
          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Project Name</label>
              <input 
                style={styles.input}
                name="project"
                value={form.project}
                onChange={handleChange}
                placeholder="e.g. Skyline Renovation"
              />
            </div>
            <div style={styles.col}>
              <label style={styles.label}>Location / Nature</label>
              <input 
                style={styles.input}
                name="site"
                value={form.site}
                onChange={handleChange}
                placeholder="e.g. Sector 4 - Electrical"
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Inspector Name</label>
              <input 
                style={styles.input}
                name="inspector"
                value={form.inspector}
                onChange={handleChange}
                placeholder="Full Name"
              />
            </div>
            <div style={styles.col}>
              <label style={styles.label}>Date of Inspection</label>
              <input 
                type="date"
                style={styles.input}
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3 style={styles.sectionTitle}>2. Findings & Actions</h3>
          <div style={styles.findingsBox}>
            <label style={styles.label}>⚠️ Hazards Identified</label>
            <textarea 
              style={styles.textArea}
              name="hazards"
              value={form.hazards}
              onChange={handleChange}
              placeholder="List all observed safety hazards..."
            />

            <label style={styles.label}>✅ Corrective Actions</label>
            <textarea 
              style={{...styles.textArea, marginBottom: 0}}
              name="actions"
              value={form.actions}
              onChange={handleChange}
              placeholder="Steps taken to mitigate risks..."
            />
          </div>

          <h3 style={styles.sectionTitle}>3. Verification</h3>
          <div style={{...styles.row, alignItems: 'flex-end'}}>
            <div style={styles.col}>
              <label style={styles.label}>Digital Signature (Type Name)</label>
              <input 
                style={styles.input}
                name="typedSignature"
                value={form.typedSignature}
                onChange={handleChange}
                placeholder="I confirm the above is true"
              />
            </div>
            
            <div style={styles.col}>
              <label style={styles.label}>OR Upload Signature Image</label>
              <div style={styles.uploadBox}>
                <span style={{fontSize: '0.9rem', color: '#546e7a', fontWeight: '500'}}>
                  {signatureFile ? `📄 ${signatureFile.name}` : '📁 Click to Browse Image'}
                </span>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFile}
                  ref={fileInputRef}
                  style={styles.fileInputHidden}
                />
              </div>
            </div>
          </div>

          <div style={styles.buttonGroup}>
            <button 
              type="button" 
              onClick={handleClear} 
              style={styles.btnSecondary}
            >
              Reset
            </button>
            <button 
              type="submit" 
              disabled={loading}
              style={{...styles.btnPrimary, opacity: loading ? 0.7 : 1}}
            >
              {loading ? 'Processing...' : 'Generate PDF Report'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}