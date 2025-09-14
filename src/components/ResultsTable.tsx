'use client';
import React from 'react';

type Props = {
  rows: Record<string, any>[];
  setTableRef?: (el: HTMLElement | null) => void;
};

export default function ResultsTable({ rows, setTableRef }: Props) {
  if (!rows || rows.length === 0) {
    return (
      <div className='card results'>
        <div className='empty'>No results yet. Upload and process files.</div>
      </div>
    );
  }

  // Collect all keys across rows to make columns
  const columns = Array.from(
    rows.reduce((s, r) => {
      Object.keys(r).forEach((k) => s.add(k));
      return s;
    }, new Set<string>())
  );

  return (
    <div className='card results'>
      <div className='top'>
        <h3 style={{ margin: 0 }}>Results</h3>
        <div style={{ color: '#6b7280', fontSize: 13 }}>{rows.length} rows</div>
      </div>

      <div className='table-wrap' ref={(el) => setTableRef && setTableRef(el)}>
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col + i}>{String(r[col] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
