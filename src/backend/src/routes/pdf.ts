import { Router } from "express";
import PDFDocument from "pdfkit";
import db from "../services/dbService";

const router = Router();

function sendPdf(res: any, filename: string, build: (doc: PDFKit.PDFDocument) => void) {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  build(doc);
  doc.pipe(res);
  doc.end();
}

router.get("/offer/:id", (req, res) => {
  const offer: any = db.getOfferById(Number(req.params.id));
  if (!offer) return res.status(404).json({ error: "Angebot nicht gefunden" });
  const customer: any = db.getCustomerById(offer.customerId);
  const project: any = db.getProjectById(offer.projectId);

  sendPdf(res, `angebot-${offer.id}.pdf`, (doc) => {
    doc.fontSize(18).text("Hoppe.home Angebot", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Angebot Nr.: ${offer.id}`);
    doc.text(`Projekt: ${project?.projectName || "-"}`);
    doc.text(`Kunde: ${customer?.name || "-"}`);
    doc.moveDown();
    doc.text("Leistungen & Material", { underline: true });
    const items = JSON.parse(offer.lineItems || "[]");
    items.forEach((item: any) => {
      doc.text(`${item.name} x ${item.quantity} ${item.unit || "Stück"} @ €${item.price.toFixed(2)} = €${(item.price * item.quantity).toFixed(2)}`);
    });
    doc.moveDown();
    doc.fontSize(14).text(`Gesamtsumme: €${offer.total.toFixed(2)}`);
  });
});

router.get("/invoice/:id", (req, res) => {
  const invoice: any = db.getInvoiceById(Number(req.params.id));
  if (!invoice) return res.status(404).json({ error: "Rechnung nicht gefunden" });
  const customer: any = db.getCustomerById(invoice.customerId);
  const order: any = db.getOrderById(invoice.orderId);

  sendPdf(res, `rechnung-${invoice.invoiceNumber || invoice.id}.pdf`, (doc) => {
    doc.fontSize(18).text("Hoppe.home Rechnung", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Rechnungsnummer: ${invoice.invoiceNumber}`);
    doc.text(`Datum: ${invoice.date}`);
    doc.text(`Kunde: ${customer?.name || "-"}`);
    doc.text(`Adresse: ${customer?.address || "-"}`);
    doc.moveDown();
    doc.text(`Auftrags-ID: ${order?.id || "-"}`);
    doc.moveDown();
    doc.text(`Betrag: €${invoice.amount.toFixed(2)}`);
    doc.text(`Fälligkeitsdatum: ${invoice.dueDate}`);
  });
});

router.get("/delivery/:id", (req, res) => {
  const delivery: any = db.getDeliveryById(Number(req.params.id));
  if (!delivery) return res.status(404).json({ error: "Lieferung nicht gefunden" });
  const materialOrder: any = db.getMaterialOrders().find((entry: any) => entry.id === delivery.materialOrderId);
  const supplier: any = db.getSupplierById(materialOrder?.supplierId);

  sendPdf(res, `lieferschein-${delivery.id}.pdf`, (doc) => {
    doc.fontSize(18).text("Hoppe.home Lieferschein", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Lieferung Nr.: ${delivery.id}`);
    doc.text(`Lieferant: ${supplier?.name || "-"}`);
    doc.text(`Eingangsdatum: ${delivery.receivedDate}`);
    doc.text(`Lieferort: ${delivery.location}`);
    doc.moveDown();
    doc.text(`Menge: ${delivery.quantity}`);
    doc.text(`Materialbestellung: ${materialOrder?.id || "-"}`);
  });
});

export default router;
