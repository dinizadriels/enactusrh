export type SignatureRecipient = {
  memberId: number;
  name: string;
  approved: boolean;
};

export type SignatureSubmission = {
  id: string;
  receivedAt: string;
  size: string;
  status: "waiting" | "approved" | "rejected";
  memberId: number | null;
  reason: string;
  reviewer: string;
  reviewedAt: string | null;
};

export type SignatureCollection = {
  id: string;
  sourceId: number | null;
  code: string;
  title: string;
  description: string;
  deadline: string;
  status: "open" | "expired" | "closed";
  createdAt: string;
  recipients: SignatureRecipient[];
  submissions: SignatureSubmission[];
};
