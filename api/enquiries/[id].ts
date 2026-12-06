import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ObjectId, type Document } from "mongodb";
import { getAdminSession, setNoStore } from "../../server/auth";
import { getDatabase } from "../../server/db";

type EnquiryStatus = "New" | "In progress" | "Contacted";
type EnquiryDocument = Document & { status: EnquiryStatus; updatedAt?: Date };

function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return value === "New" || value === "In progress" || value === "Contacted";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);
  if (req.method !== "PATCH") {
    res.setHeader("Allow", "PATCH");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return res.status(401).json({ error: "Please sign in to update enquiries." });
    }

    const id = typeof req.query.id === "string" ? req.query.id : "";
    const status: unknown = req.body?.status;
    if (!ObjectId.isValid(id) || !isEnquiryStatus(status)) {
      return res.status(400).json({ error: "Invalid enquiry update." });
    }

    const database = await getDatabase();
    const result = await database.collection<EnquiryDocument>("enquiries").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Enquiry not found." });
    }
    return res.status(200).json({ updated: true });
  } catch (error) {
    console.error("Enquiry status update failed.", error);
    return res.status(500).json({ error: "Unable to update this enquiry right now." });
  }
}
