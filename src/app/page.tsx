'use client';
import React, { useState } from 'react';
import Header from '../components/Header';
import FileUploader from '../components/FileUploader';
import ResultsTable from '../components/ResultsTable';
import DownloadControls from '../components/DownloadControls';
import { processFiles } from '../utils/processor';
import './globals.css';

export default function Page() {
  const [baseRows, setBaseRows] = useState<any[]>([]);
  const [schemesCollection, setSchemesCollection] = useState<any[][]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [tableRef, setTableRef] = useState<HTMLElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleProcess = () => {
    setMessage(null);
    if (!baseRows || baseRows.length === 0) {
      setMessage('Please upload a base file first.');
      return;
    }
    if (!schemesCollection || schemesCollection.length === 0) {
      setMessage('Please upload at least one scheme file.');
      return;
    }
    setProcessing(true);
    try {
      const combined = processFiles(baseRows, schemesCollection);
      setResults(combined);
    } catch (err) {
      console.error(err);
      setMessage('Processing failed. Check console for errors.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main>
      <div className='container'>
        <Header />
        <div className='grid'>
          <div>
            <FileUploader
              onBaseParsed={setBaseRows}
              onSchemesParsed={setSchemesCollection}
            />
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
              }}
            >
              <button
                className='btn secondary'
                onClick={handleProcess}
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Process Files'}
              </button>
            </div>
            {message && (
              <div className='error' style={{ marginTop: 12 }}>
                {message}
              </div>
            )}
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <div style={{ fontWeight: 700 }}>Preview</div>
              <DownloadControls rows={results} tableRef={tableRef} />
            </div>

            <ResultsTable rows={results} setTableRef={setTableRef} />
          </div>
        </div>
      </div>
    </main>
  );
}
