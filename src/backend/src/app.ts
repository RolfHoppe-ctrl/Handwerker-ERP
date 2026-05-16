import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import invoicesRouter from "./routes/invoices";
import deliveryNotesRouter from "./routes/deliveryNotes";
import productsRouter from "./routes/products";
import catalogRouter from "./routes/catalog";
import suppliersRouter from "./routes/suppliers";
import stockRouter from "./routes/stock";
import toursRouter from "./routes/tours";
import timesheetsRouter from "./routes/timesheets";
import masterDataRouter from "./routes/masterData";
import requestsRouter from "./routes/requests";
import projectsRouter from "./routes/projects";
import ordersRouter from "./routes/orders";
import materialOrdersRouter from "./routes/materialOrders";
import deliveriesRouter from "./routes/deliveries";
import customersRouter from "./routes/customers";
import offersRouter from "./routes/offers";
import remindersRouter from "./routes/reminders";
import pdfRouter from "./routes/pdf";
import feedbackRouter from "./routes/feedback";

const app = express();
app.use(cors());
app.use(express.json());

const sourceFrontendPath = path.resolve(__dirname, "../../frontend");
const distFrontendPath = path.resolve(__dirname, "../frontend");
const frontendPath = fs.existsSync(sourceFrontendPath) ? sourceFrontendPath : distFrontendPath;
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath, { index: false }));
  app.get("/", (_, res) => res.sendFile(path.join(frontendPath, "dashboard.html")));
  app.get("/dashboard", (_, res) => res.sendFile(path.join(frontendPath, "dashboard.html")));
}

app.use("/api/invoices", invoicesRouter);
app.use("/api/delivery-notes", deliveryNotesRouter);
app.use("/api/products", productsRouter);
app.use("/api/catalog", catalogRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/material-orders", materialOrdersRouter);
app.use("/api/deliveries", deliveriesRouter);
app.use("/api/suppliers", suppliersRouter);
app.use("/api/customers", customersRouter);
app.use("/api/offers", offersRouter);
app.use("/api/reminders", remindersRouter);
app.use("/api/feedback", feedbackRouter);
app.use("/api/pdf", pdfRouter);
app.use("/api/stock", stockRouter);
app.use("/api/timesheets", timesheetsRouter);
app.use("/api/master-data", masterDataRouter);

app.get("/api/health", (_, res) => res.json({ status: "ok" }));

export default app;
