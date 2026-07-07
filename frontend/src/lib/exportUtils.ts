import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from 'docx';

interface ExportContent {
  title: string;
  sourceLabel: string;
  sourceText: string;
  targetLabel: string;
  translatedText: string;
}

export function exportToPdf({ title, sourceLabel, sourceText, targetLabel, translatedText }: ExportContent): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = margin;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, margin, y);
  y += 28;

  const writeSection = (label: string, text: string) => {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(label, margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    const lines: string[] = doc.splitTextToSize(text, pageWidth);
    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 15;
    }
    y += 12;
  };

  writeSection(sourceLabel, sourceText);
  writeSection(targetLabel, translatedText);

  doc.save('linguaai-translation.pdf');
}

export async function exportToWord({
  title,
  sourceLabel,
  sourceText,
  targetLabel,
  translatedText,
}: ExportContent): Promise<void> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: sourceLabel, heading: HeadingLevel.HEADING_3, spacing: { before: 200 } }),
          new Paragraph({ children: [new TextRun(sourceText)] }),
          new Paragraph({ text: targetLabel, heading: HeadingLevel.HEADING_3, spacing: { before: 200 } }),
          new Paragraph({ children: [new TextRun(translatedText)] }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'linguaai-translation.docx';
  a.click();
  URL.revokeObjectURL(url);
}
