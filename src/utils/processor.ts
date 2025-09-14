// utils/processor.ts
export type Row = Record<string, any>;

/**
 * Determine program label from scheme code (mirrors your python rules).
 */
function getProgramLabel(schemeCode: string | null | undefined): string | null {
  if (!schemeCode) return null;
  if (schemeCode.includes('_BB_')) return 'Bill Buster';

  const containsAny = (arr: string[]) => arr.some(x => schemeCode.includes(x));

  if (containsAny(['GTX_HFS L_2XBonanza', 'GTX_HFS M_2XBonanza', 'GTX_HFS S_2XBonanza'])) return 'GTX 2X';
  if (containsAny(['HFS L_2XBonanza', 'HFS M_2XBonanza', 'HFS S_2XBonanza'])) return 'HFS 2X';
  if (containsAny(['GTX_HFS L', 'GTX_HFS M', 'GTX_HFS S'])) return 'GTX Base Lotsell';
  if (containsAny(['HFS L', 'HFS M', 'HFS S'])) return 'HFS Base Lotsell';
  return null;
}

/**
 * Process base rows + schemes collection and return combined result
 */
export function processFiles(baseRows: Row[], schemesCollection: Row[][]): Row[] {
  const outputData: Row[] = [];

  for (const schemeRows of schemesCollection) {
    // group by Scheme_Code (try several possible column names)
    const groups = new Map<string, Row[]>();
    for (const r of schemeRows) {
      const code =
        (r['Scheme_Code'] ?? r['scheme_code'] ?? r['Scheme code'] ?? r['SchemeCode'] ?? '') as string;
      const key = String(code ?? '');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(r);
    }

    for (const [schemeCode, group] of groups.entries()) {
      const programLabel = getProgramLabel(schemeCode || '');

      if (programLabel === 'Bill Buster') {
        // For bill buster: one row per Promotion_Slab_Buy_Min -> GENERAL + MORE
        for (const row of group) {
          const minValue = row['Promotion_Slab_Buy_Min'] ?? row['Promotion Slab Buy Min'] ?? row['promotion_min'] ?? '';
          outputData.push({
            'Promo ID': `${schemeCode}_${minValue}`,
            'Scheme Code': schemeCode,
            'Scheme Description': group[0]['Description'] ?? group[0]['description'] ?? '',
            'Slab': 'GENERAL',
            'Program': 'Bill Buster',
            'CoreOrMore': 'MORE'
          });
        }
      } else {
        // Normal logic: get distinct sorted Promotion_Slab_Buy_Min
        const mins = Array.from(new Set(
          group.map(r => {
            const v = r['Promotion_Slab_Buy_Min'] ?? r['Promotion Slab Buy Min'] ?? r['promotion_min'] ?? 0;
            const n = Number(v);
            return isNaN(n) ? 0 : n;
          })
        )).sort((a, b) => a - b);

        const slab1_min = mins[0] ?? 0;
        const slab2_min = mins[1] ?? slab1_min;

        outputData.push({
          'Promo ID': `${schemeCode}_${slab1_min}`,
          'Scheme Code': schemeCode,
          'Scheme Description': group[0]['Description'] ?? group[0]['description'] ?? '',
          'Slab': 'SLAB 1',
          'Program': programLabel ?? '',
          'CoreOrMore': 'GENERAL'
        });

        outputData.push({
          'Promo ID': `${schemeCode}_${slab2_min}`,
          'Scheme Code': schemeCode,
          'Scheme Description': group[0]['Description'] ?? group[0]['description'] ?? '',
          'Slab': 'SLAB 2',
          'Program': programLabel ?? '',
          'CoreOrMore': 'GENERAL'
        });
      }
    }
  }

  const combined = [...(baseRows ?? []), ...outputData];
  return combined;
}
