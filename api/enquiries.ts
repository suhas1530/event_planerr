import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { Document } from "mongodb";
import { getAdminSession, setNoStore } from "../server/auth";
import { getDatabase } from "../server/db";

type EnquiryStatus = "New" | "In progress" | "Contacted";

type EnquiryDocument = Document & {
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  message: string;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt?: Date;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);

  if (req.method === "POST") {
    if (!isRecord(req.body)) {
      return res.status(400).json({ error: "Please complete the enquiry form." });
    }

    const enquiry = {
      name: text(req.body.name),
      phone: text(req.body.phone),
      email: text(req.body.email).toLowerCase(),
      eventType: text(req.body.eventType),
      eventDate: text(req.body.date),
      message: text(req.body.message),
    };

    if (
      enquiry.name.length < 2 ||
      enquiry.name.length > 100 ||
      !/^[+()\d\s-]{7,25}$/.test(enquiry.phone) ||
      enquiry.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) ||
      enquiry.eventType.length === 0 ||
      enquiry.eventType.length > 80 ||
      enquiry.message.length > 2000 ||
      !validDate(enquiry.eventDate)
    ) {
      return res.status(400).json({ error: "Please check your details and try again." });
    }

    try {
      const database = await getDatabase();
      const result = await database.collection<EnquiryDocument>("enquiries").insertOne({
        ...enquiry,
        status: "New",
        createdAt: new Date(),
      });

      return res.status(201).json({ id: result.insertedId.toString() });
    } catch (error) {
      console.error("Enquiry could not be saved.", error);
      return res.status(500).json({ error: "We could not save your enquiry. Please try again." });
    }
  }

  if (req.method === "GET") {
    try {
      const admin = await getAdminSession(req);
      if (!admin) {
        return res.status(401).json({ error: "Please sign in to view enquiries." });
      }

      const database = await getDatabase();
      const collection = database.collection<EnquiryDocument>("enquiries");
      const [documents, total, newCount] = await Promise.all([
        collection.find({}).sort({ createdAt: -1 }).limit(100).toArray(),
        collection.countDocuments(),
        collection.countDocuments({ status: "New" }),
      ]);

      return res.status(200).json({
        total,
        newCount,
        items: documents.map((item) => ({
          id: item._id.toString(),
          name: item.name,
          phone: item.phone,
          email: item.email,
          eventType: item.eventType,
          eventDate: item.eventDate,
          message: item.message,
          status: item.status,
          createdAt: item.createdAt.toISOString(),
        })),
      });
    } catch (error) {
      console.error("Enquiries could not be loaded.", error);
      return res.status(500).json({ error: "Unable to load enquiries right now." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed." });
}
