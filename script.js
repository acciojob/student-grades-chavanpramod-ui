//your JS code here. If required.
function parseCSV(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] ?? "";
    });
    return row;
  });
}

function extractNumericGrades(record) {
  if (Array.isArray(record.grades)) {
    return record.grades.map(Number).filter((n) => !Number.isNaN(n));
  }
  if (Array.isArray(record.marks)) {
    return record.marks.map(Number).filter((n) => !Number.isNaN(n));
  }

  return Object.entries(record)
    .filter(([key]) => !["name", "student", "id", "roll", "email"].includes(key))
    .map(([, val]) => Number(val))
    .filter((n) => !Number.isNaN(n));
}

function calculateAverages(records) {
  return records.map((record, index) => {
    const name = record.name || record.student || `Student ${index + 1}`;
    const grades = extractNumericGrades(record);
    const average =
      grades.length > 0
        ? grades.reduce((sum, g) => sum + g, 0) / grades.length
        : 0;

    return { name, average: Number(average.toFixed(2)) };
  });
}

async function loadStudentGrades(url = "./students.json") {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }

    const rawText = await response.text();
    let records;

    try {
      const parsed = JSON.parse(rawText);
      records = Array.isArray(parsed) ? parsed : parsed.students || [];
    } catch {
      records = parseCSV(rawText);
    }

    const results = calculateAverages(records);
    console.log(results);
    results.forEach(({ name, average }) => {
      console.log(`${name}: ${average}`);
    });
  } catch (error) {
    console.error("Error loading student grades:", error);
  }
}

loadStudentGrades();