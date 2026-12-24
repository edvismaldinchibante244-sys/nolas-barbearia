/** Ficheiro de calendário: abre no Google, Apple ou Outlook. A hora é a de Moçambique (UTC+2). */
export function guardarNoCalendario(titulo: string, dia: string, hora: string, min: number, notas: string) {
  const i = new Date(`${dia}T${hora}:00+02:00`); const f = new Date(i.getTime() + min * 60000);
  const z = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, ''); const limpa = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BSN Nolas//Marcacoes//PT', 'BEGIN:VEVENT', `UID:${i.getTime()}@bsnnolas`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(i)}`, `DTEND:${z(f)}`, `SUMMARY:${limpa(titulo)}`, `DESCRIPTION:${limpa(notas)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = u; a.download = 'marcacao-bsn-nolas.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
}
