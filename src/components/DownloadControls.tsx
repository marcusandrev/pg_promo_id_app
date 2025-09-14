'use client';
import React from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type Props = {
  rows: any[];
  tableRef: HTMLElement | null;
};

export default function DownloadControls({ rows, tableRef }: Props) {
  const exportExcel = () => {
    if (!rows || rows.length === 0) {
      alert('No data to export');
      return;
    }
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'results.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    if (!rows || rows.length === 0) {
      alert('No data to export');
      return;
    }
    const ws = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (!rows || rows.length === 0) {
      alert('No data to export');
      return;
    }

    // Landscape orientation for better table fit
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    // Get columns from first row keys
    const columns = Object.keys(rows[0] || {});

    // Convert rows into array of arrays
    const body = rows.map((row) => columns.map((col) => row[col] ?? ''));

    autoTable(doc, {
      head: [columns],
      body,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: '#0037B1', textColor: '#FFFFFF' },
      theme: 'grid',
      startY: 40,
    });

    doc.save('results.pdf');
  };

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button className="btn" onClick={exportExcel}>
        Download .xlsx
      </button>
      <button className="btn ghost" onClick={exportCsv}>
        Download .csv
      </button>
      <button className="btn" onClick={exportPdf}>
        Download .pdf
      </button>
    </div>
  );
}
