import { useState } from 'react';
import { uploadFileToStorage } from '../services/supabase';

export default function TestUploadPreview() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<{ url: string | null; type: string | null; isBase64: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    try {
      // Detect file type
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'file';
      let fileType = 'pdf';
      if (file.type === 'application/pdf' || fileExt === 'pdf') {
        fileType = 'pdf';
      } else if (file.type.includes('presentation') || file.type.includes('powerpoint') || fileExt === 'ppt' || fileExt === 'pptx') {
        fileType = 'ppt';
      } else if (file.type.includes('document') || file.type.includes('word') || fileExt === 'doc' || fileExt === 'docx') {
        fileType = 'doc';
      } else if (file.type.includes('image') || ['jpg', 'jpeg', 'png', 'gif'].includes(fileExt)) {
        fileType = 'image';
      }

      // Try Supabase upload
      const fileName = `test_${Date.now()}.${fileExt}`;
      const filePath = `materials/${fileName}`;
      const result = await uploadFileToStorage(file, filePath, 'files');

      let finalUrl = result.url;
      let isBase64 = false;

      if (!finalUrl) {
        // Fallback to base64
        const base64 = await fileToBase64(file);
        finalUrl = base64;
        isBase64 = true;
      }

      setUploadResult({
        url: finalUrl,
        type: fileType,
        isBase64
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error);
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleDownload = () => {
    if (uploadResult?.url) {
      if (uploadResult.isBase64) {
        // Download base64
        const link = document.createElement('a');
        link.href = uploadResult.url;
        link.download = file?.name || 'file';
        link.click();
      } else {
        // Open URL
        window.open(uploadResult.url, '_blank');
      }
    }
  };

  return (
    <div style={{ 
      padding: '40px', 
      maxWidth: '1200px', 
      margin: '0 auto',
      fontFamily: 'Work Sans, sans-serif'
    }}>
      <h1 style={{ 
        fontFamily: 'Pixelify Sans, cursive',
        fontSize: '48px',
        color: '#4fb6e1',
        marginBottom: '20px'
      }}>
        🧪 TEST Upload & Preview
      </h1>

      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        marginBottom: '30px'
      }}>
        <h2 style={{ marginBottom: '20px', fontFamily: 'Pixelify Sans' }}>1. Select File</h2>
        <input 
          type="file" 
          accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.gif"
          onChange={handleFileChange}
          style={{
            padding: '12px',
            border: '2px solid #4fb6e1',
            borderRadius: '8px',
            marginBottom: '20px',
            width: '100%'
          }}
        />

        {file && (
          <div style={{ 
            padding: '15px', 
            background: '#f0f9ff', 
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <strong>Selected:</strong> {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          style={{
            background: file && !loading ? '#4fb6e1' : '#ccc',
            color: 'white',
            padding: '15px 30px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 600,
            cursor: file && !loading ? 'pointer' : 'not-allowed',
            fontFamily: 'Pixelify Sans'
          }}
        >
          {loading ? '⏳ Uploading...' : '🚀 Upload & Test'}
        </button>
      </div>

      {uploadResult && (
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '20px', fontFamily: 'Pixelify Sans' }}>2. Preview Result</h2>

          {/* Info Badge */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '20px',
            flexWrap: 'wrap'
          }}>
            <span style={{
              background: uploadResult.isBase64 ? '#fbbf24' : '#10b981',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 600
            }}>
              {uploadResult.isBase64 ? '📦 Base64 Storage' : '☁️ Supabase Cloud'}
            </span>
            <span style={{
              background: '#6366f1',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 600
            }}>
              📄 Type: {uploadResult.type?.toUpperCase()}
            </span>
            <button
              onClick={handleDownload}
              style={{
                background: '#4fb6e1',
                color: 'white',
                padding: '8px 16px',
                border: 'none',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              ⬇️ Download
            </button>
          </div>

          {/* Preview Container */}
          <div style={{
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            background: '#f9fafb'
          }}>
            {/* PDF Preview */}
            {uploadResult.type === 'pdf' && (
              <iframe 
                src={uploadResult.url?.startsWith('data:') ? uploadResult.url : `${uploadResult.url}#toolbar=0`}
                title="PDF Preview"
                style={{ 
                  width: '100%', 
                  height: '600px', 
                  border: 'none', 
                  borderRadius: '8px',
                  background: 'white'
                }}
              />
            )}

            {/* PPT Preview */}
            {uploadResult.type === 'ppt' && !uploadResult.isBase64 && (
              <iframe 
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(uploadResult.url!)}`}
                title="PowerPoint Preview"
                style={{ 
                  width: '100%', 
                  height: '600px', 
                  border: 'none', 
                  borderRadius: '8px',
                  background: 'white'
                }}
              />
            )}

            {/* DOC Preview */}
            {uploadResult.type === 'doc' && !uploadResult.isBase64 && (
              <iframe 
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(uploadResult.url!)}`}
                title="Word Preview"
                style={{ 
                  width: '100%', 
                  height: '600px', 
                  border: 'none', 
                  borderRadius: '8px',
                  background: 'white'
                }}
              />
            )}

            {/* Image Preview */}
            {uploadResult.type === 'image' && (
              <img 
                src={uploadResult.url!} 
                alt="Preview"
                style={{ 
                  width: '100%', 
                  maxHeight: '600px', 
                  objectFit: 'contain', 
                  borderRadius: '8px',
                  background: 'white'
                }}
              />
            )}

            {/* Fallback for PPT/DOC with base64 */}
            {(uploadResult.type === 'ppt' || uploadResult.type === 'doc') && uploadResult.isBase64 && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '400px',
                gap: '16px',
                background: 'white',
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '80px' }}>📄</div>
                <div style={{ fontSize: '20px', fontWeight: 600, fontFamily: 'Pixelify Sans' }}>
                  {uploadResult.type === 'ppt' ? 'PowerPoint' : 'Word'} Document
                </div>
                <div style={{ fontSize: '14px', color: '#666', textAlign: 'center', maxWidth: '400px' }}>
                  Preview tidak tersedia untuk file base64. Klik download untuk melihat file.
                </div>
              </div>
            )}
          </div>

          {/* URL Info */}
          <div style={{
            marginTop: '20px',
            padding: '15px',
            background: '#f3f4f6',
            borderRadius: '8px',
            fontSize: '12px',
            wordBreak: 'break-all',
            fontFamily: 'monospace'
          }}>
            <strong>URL/Data:</strong><br />
            {uploadResult.url?.substring(0, 200)}
            {uploadResult.url && uploadResult.url.length > 200 && '...'}
            <br /><br />
            <strong>Length:</strong> {uploadResult.url?.length} chars ({(uploadResult.url!.length / 1024).toFixed(1)} KB)
          </div>
        </div>
      )}

      <div style={{
        marginTop: '30px',
        padding: '20px',
        background: '#fef3c7',
        borderRadius: '12px',
        border: '2px solid #f59e0b'
      }}>
        <h3 style={{ fontFamily: 'Pixelify Sans', marginBottom: '10px' }}>📝 Test Instructions:</h3>
        <ol style={{ marginLeft: '20px', lineHeight: '1.8' }}>
          <li><strong>PDF:</strong> Should preview directly (both Supabase URL and base64)</li>
          <li><strong>PPT:</strong> Supabase URL → Office preview | Base64 → Download only</li>
          <li><strong>DOC:</strong> Supabase URL → Office preview | Base64 → Download only</li>
          <li><strong>Image:</strong> Should preview directly (both Supabase URL and base64)</li>
        </ol>
      </div>

      <div style={{
        marginTop: '20px',
        textAlign: 'center'
      }}>
        <button
          onClick={() => window.location.href = '/teacher/dashboard'}
          style={{
            background: '#6b7280',
            color: 'white',
            padding: '12px 24px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'Pixelify Sans'
          }}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
