const PDFDocument = require("pdfkit");
const {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} = require("docx");

const buildPdfBuffer = (research) =>
  new Promise((resolve, reject) => {
    const document = new PDFDocument({
      margin: 48,
      size: "A4",
    });
    const chunks = [];

    document.on("data", (chunk) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);

    document.fontSize(22).text(research.topic, { underline: true });
    document.moveDown(0.5);
    document.fontSize(11).text(`Category: ${research.category}`);
    document.text(`Generated: ${new Date(research.created_at).toLocaleString()}`);
    document.moveDown();

    document.fontSize(16).text("Executive Summary");
    document.moveDown(0.4);
    document.fontSize(11).text(research.summary, {
      align: "left",
    });
    document.moveDown();

    document.fontSize(16).text("Key Points");
    document.moveDown(0.4);
    research.key_points.forEach((point) => {
      document.fontSize(11).text(`• ${point}`);
    });
    document.moveDown();

    document.fontSize(16).text("Detailed Explanation");
    document.moveDown(0.4);
    document.fontSize(11).text(research.detailed_content);
    document.moveDown();

    document.fontSize(16).text("Suggested Sources To Verify");
    document.moveDown(0.4);
    research.references.forEach((reference) => {
      document.fontSize(11).text(`• ${reference}`);
    });

    if (research.notes.length) {
      document.addPage();
      document.fontSize(16).text("Research Notes");
      document.moveDown(0.4);
      research.notes.forEach((note) => {
        document.fontSize(12).text(`${note.title} (${note.category})`);
        document.fontSize(10).text(note.note_content);
        document.moveDown(0.8);
      });
    }

    document.end();
  });

const bulletParagraphs = (items) =>
  items.map(
    (item) =>
      new Paragraph({
        text: item,
        bullet: {
          level: 0,
        },
        spacing: {
          after: 120,
        },
      }),
  );

const buildDocxBuffer = async (research) => {
  const document = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: research.topic,
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Category: ${research.category}`,
              }),
            ],
          }),
          new Paragraph({
            text: `Generated: ${new Date(research.created_at).toLocaleString()}`,
          }),
          new Paragraph({
            text: "Executive Summary",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            text: research.summary,
          }),
          new Paragraph({
            text: "Key Points",
            heading: HeadingLevel.HEADING_1,
          }),
          ...bulletParagraphs(research.key_points),
          new Paragraph({
            text: "Detailed Explanation",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            text: research.detailed_content,
          }),
          new Paragraph({
            text: "Suggested Sources To Verify",
            heading: HeadingLevel.HEADING_1,
          }),
          ...bulletParagraphs(research.references),
          new Paragraph({
            text: "Follow-up Questions",
            heading: HeadingLevel.HEADING_1,
          }),
          ...bulletParagraphs(research.follow_up_questions),
          ...(research.notes.length
            ? [
                new Paragraph({
                  text: "Research Notes",
                  heading: HeadingLevel.HEADING_1,
                }),
                ...research.notes.flatMap((note) => [
                  new Paragraph({
                    text: `${note.title} (${note.category})`,
                    heading: HeadingLevel.HEADING_2,
                  }),
                  new Paragraph({
                    text: note.note_content,
                  }),
                ]),
              ]
            : []),
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
};

const exportResearchRecord = async (research, format) => {
  if (format === "docx") {
    return {
      buffer: await buildDocxBuffer(research),
      extension: "docx",
      contentType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  return {
    buffer: await buildPdfBuffer(research),
    extension: "pdf",
    contentType: "application/pdf",
  };
};

module.exports = {
  exportResearchRecord,
};
