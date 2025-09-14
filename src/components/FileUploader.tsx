'use client';
import React, { useState } from 'react';
import * as XLSX from 'xlsx';

type Props = {
  onBaseParsed: (rows: any[]) => void;
  onSchemesParsed: (collection: any[][]) => void;
};

export default function FileUploader({ onBaseParsed, onSchemesParsed }: Props) {
  const [baseName, setBaseName] = useState<string | null>(null);
  const [schemeNames, setSchemeNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const validateExt = (name: string) => /\.(xlsx|xls)$/i.test(name);

  async function parseFile(file: File) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    return rows;
  }

  const onBaseChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    if (!validateExt(f.name)) {
      setError('Base file must be .xlsx or .xls');
      return;
    }
    setBaseName(f.name);
    try {
      const rows = await parseFile(f);
      onBaseParsed(rows);
    } catch (err) {
      console.error(err);
      setError('Failed to parse base file');
    }
  };

  const onSchemesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (files.some((f) => !validateExt(f.name))) {
      setError('All scheme files must be .xlsx or .xls');
      return;
    }
    setSchemeNames(files.map((f) => f.name));
    const parsed: any[][] = [];
    try {
      for (const f of files) {
        const rows = await parseFile(f);
        parsed.push(rows);
      }
      onSchemesParsed(parsed);
    } catch (err) {
      console.error(err);
      setError('Failed to parse one or more scheme files');
    }
  };

  const maxDisplay = 4;
  const displayed = schemeNames.slice(0, maxDisplay);
  const remaining = Math.max(0, schemeNames.length - maxDisplay);

  return (
    <>
      <div className='card uploader' style={{ marginBottom: 12 }}>
        <div className='field'>
          <div className='label'>Base file (single)</div>
          <input type='file' accept='.xlsx,.xls' onChange={onBaseChange} />
          {baseName && (
            <div className='file-list'>
              <span className='badge'>{baseName}</span>
            </div>
          )}
        </div>
      </div>

      <div className='card uploader'>
        <div className='field'>
          <div className='label'>Scheme files (multiple)</div>
          <input
            type='file'
            accept='.xlsx,.xls'
            multiple
            onChange={onSchemesChange}
          />
          <div className='file-list' style={{ marginTop: 8 }}>
            {displayed.map((n, i) => (
              <span className='badge' key={i}>
                {n}
              </span>
            ))}
            {remaining > 0 && (
              <span className='badge'>and {remaining} more</span>
            )}
          </div>
        </div>
      </div>

      {error && <div className='error'>{error}</div>}
    </>
  );
}
