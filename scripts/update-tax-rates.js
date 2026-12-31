// Rewrites src/constants/cra-rates.json when the CRA publishes a new year's payroll tables (T4127).
// Run by .github/workflows/tax-rates.yml, or by hand: node scripts/update-tax-rates.js
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const RATES_FILE = new URL('../src/constants/cra-rates.json', import.meta.url);
const GUIDE = 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas';
const TABLES = 'https://www.canada.ca/content/dam/cra-arc/formspubs/pub/t4127-jan';
const RRSP_LIMITS = 'https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html';

const CODES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'SK', 'YT']; // Quebec's income tax isn't in the tables

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.text();
}

/** The number in a cell such as "58,523", "142,520*" or "$33,810". Throws if there isn't one. */
export function toNumber(cell) {
  const text = String(cell ?? '').replace(/[$,*\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(text)) throw new Error(`Expected a number, got "${cell}"`);
  return Number(text);
}

export function parseCsv(text) {
  return text.trim().split(/\r?\n/).map((line) =>
    [...`,${line}`.matchAll(/,(?:"([^"]*)"|([^,]*))/g)].map(([, quoted, plain]) => (quoted ?? plain).trim()));
}

function rowOf(rows, label) {
  const index = rows.findIndex(([first]) => first === label);
  if (index < 0) throw new Error(`No "${label}" row in the CRA's table`);
  return index;
}

/** The brackets of `label` in table 8.1: a row of where each one starts, then a row of rates. */
export function readBrackets(rows, label) {
  const index = rowOf(rows, label);
  const rates = rows[index + 1].slice(2).filter(Boolean).map(toNumber);
  const starts = rows[index].slice(3).filter(Boolean).map(toNumber); // the first always starts at 0
  const ascending = starts.every((start, i) => i === 0 || start > starts[i - 1]);
  if (rates.length < 3 || starts.length !== rates.length - 1 || !ascending || rates.some((rate) => rate <= 0 || rate > 0.4)) {
    throw new Error(`The brackets for ${label} don't look right`);
  }
  return rates.map((rate, i) => ({ upTo: starts[i] ?? null, rate }));
}

/** Everything in cra-rates.json for `year`, from the January tables. */
async function readRates(year) {
  const table = async (name) => parseCsv(await download(`${TABLES}/${name}-01-${String(year).slice(-2)}e.csv`));
  const [rates, amounts, cpp, baseCpp, cpp2, ei, qpip, limits, ...claims] = await Promise.all([
    ...['rtsncmtrshldcnstnt', 'thrrtsmnts', 'cpp-qpp-ttl', 'cpp-qpp-br', 'cpp-qpp-scnd-addntl', 'ei', 'qpip'].map(table),
    download(RRSP_LIMITS),
    ...['cc-fd', 'cc-mb', 'cc-yt'].map(table),
  ]);
  if (!rates[0][0].endsWith(String(year))) throw new Error(`The tables aren't for ${year}`);

  // Where the basic amount depends on income, the full one is the upper end of claim code 1.
  const [federalBpa, mbBpa, ytBpa] = claims.map((rows) => toNumber(rows[rowOf(rows, '1')][2]));
  const amount = (label, column) => toNumber(amounts[rowOf(amounts, label)][column]);
  const cell = (rows, label, column) => toNumber(rows[rowOf(rows, label)][column]);
  const CPP = 'CPP (Canada except QC)';
  const QPP = 'QPP (QC)';

  const withCredits = (label, bpa) => {
    const brackets = readBrackets(rates, label);
    return { brackets, bpa, creditRate: brackets[0].rate };
  };
  const provinces = Object.fromEntries(CODES.map((code) =>
    [code, withCredits(code, { MB: mbBpa, YT: ytBpa }[code] ?? amount(code, 1))]));
  provinces.BC.relief = { max: amount('BC', 6) };
  const surtaxRow = rowOf(amounts, 'ON') + 1;
  provinces.ON.surtax = amounts.slice(surtaxRow, surtaxRow + 2).map((row) => ({ over: toNumber(row[7]), rate: toNumber(row[8]) }));
  provinces.YT.employment = amount('YT', 5);
  provinces.QC = {
    federalAbatement: amount('QC', 9),
    cpp: { rate: cell(cpp, QPP, 4), baseRate: cell(baseCpp, QPP, 2) },
    ei: { rate: cell(ei, 'QC', 2), maxPremium: cell(ei, 'QC', 4) },
    qpip: { rate: cell(qpip, 'QC', 2), maxInsurable: cell(qpip, 'QC', 1) },
  };

  const limitRow = limits.match(new RegExp(`<th[^>]*>\\s*${year}(?:&nbsp;|\\s)*</th>(.*?)</tr>`, 's'));
  if (!limitRow) throw new Error(`No RRSP limit for ${year}`);
  const [, , rrspLimit] = [...limitRow[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(([, html]) => html.replace(/<[^>]*>|&nbsp;/g, ''));

  return {
    year,
    updated: new Date().toISOString().slice(0, 10),
    source: `${GUIDE}/t4127-jan.html`,
    rrspLimit: toNumber(rrspLimit),
    federal: { ...withCredits('Federal', federalBpa), employment: amount('Federal', 5) },
    cpp: {
      rate: cell(cpp, CPP, 4),
      baseRate: cell(baseCpp, CPP, 2),
      exemption: cell(cpp, CPP, 2),
      ympe: cell(cpp, CPP, 1),
      cpp2Rate: cell(cpp2, CPP, 4),
      cpp2Ceiling: cell(cpp2, CPP, 2),
    },
    ei: { rate: cell(ei, 'Canada except QC', 2), maxInsurable: cell(ei, 'Canada except QC', 1), maxPremium: cell(ei, 'Canada except QC', 4) },
    provinces,
  };
}

/** The year on a guide page that says "Effective January 1, 2027". */
const effectiveYear = (html, month) => Number(html.match(new RegExp(`Effective ${month} 1, (\\d{4})`))?.[1]);

async function main() {
  const current = JSON.parse(readFileSync(RATES_FILE, 'utf8'));

  const newest = effectiveYear(await download(`${GUIDE}/t4127-jan.html`), 'January');
  if (!newest) throw new Error("Couldn't find the year on the CRA's page");
  if (newest > current.year) {
    writeFileSync(RATES_FILE, `${JSON.stringify(await readRates(newest), null, 2)}\n`);
    console.log(`Updated from ${current.year} to ${newest}`);
    return;
  }
  console.log(`Already on ${current.year}`);

  // The CRA squeezes a mid-year change into July to December, so those tables are wrong for a whole
  // year and can't be copied. The workflow opens an issue instead. The page only exists for part of the year.
  const july = await fetch(`${GUIDE}/t4127-jul.html`);
  if (!july.ok && july.status !== 404) throw new Error(`${july.status} from the July guide`);
  if (july.ok && effectiveYear(await july.text(), 'July') === current.year) {
    console.log('The CRA published mid-year changes');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'midyear=true\n');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
