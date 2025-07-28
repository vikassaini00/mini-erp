export function downloadAsCSV<T extends Record<string, unknown>>(data: T[], fileName = "export.csv") {
  if (!data.length) {
    console.warn("No data to export.");
    return;
  }

  const csvRows: string[] = [];

  // Extract headers
  const headers = Object.keys(data[0]);
  csvRows.push(headers.join(","));

  // Add rows
  for (const row of data) {
    const values = headers.map((header) => {
      const cellValue = row[header];
      const escaped = String(cellValue ?? '').replace(/"/g, '""'); // Escape quotes, handle null/undefined
      return `"${escaped}"`;
    });
    csvRows.push(values.join(","));
  }

  const csvContent = csvRows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
