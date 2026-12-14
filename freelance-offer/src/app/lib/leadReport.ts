export type ReportLead = {
  id: string;
  name: string;
  email: string;
  source: string;
  budget: number;
  employees: number;
  createdAt: string;
  contacted: boolean;
};

type ReportLine = { id: string; label: string; score: number; tier: string };

let currentUser = "";
const cache: Record<string, ReportLine[]> = {};

async function fetchOwner(leadId: string): Promise<string> {
  const res = await fetch(`/api/owners/${encodeURIComponent(leadId)}`);
  const data = await res.json();
  return data.name;
}

export async function processData(
  leads: ReportLead[],
  user: string,
  flag: boolean,
  flag2: boolean,
  type: string,
  limit: number,
  x: number,
) {
  currentUser = user;
  limit = limit || 50;
  const result: ReportLine[] = [];

  for (let i = 0; i < leads.length; i++) {
    const d = leads[i];
    if (d) {
      if (d.email) {
        if (!d.contacted || flag) {
          if (type === "all" || d.source === type) {
            if (result.length < limit) {
              let score = 0;
              if (d.budget > 10000) {
                score = score + 40;
              } else {
                if (d.budget > 5000) {
                  score = score + 25;
                } else {
                  if (d.budget > 1000) {
                    score = score + 10;
                  }
                }
              }
              if (d.employees > 250) {
                score = score + 30;
              } else if (d.employees > 50) {
                score = score + 20;
              }
              const age = (Date.now() - new Date(d.createdAt).getTime()) / 86400000;
              score = age < 7 ? score + 20 : age < 30 ? score + 10 : age < 90 ? score + 5 : score;
              if (flag2) {
                score = score * x;
              }

              let owner = "";
              try {
                owner = await fetchOwner(d.id);
              } catch {}

              const tier = score > 70 ? "hot" : score > 40 ? "warm" : "cold";
              result.push({ id: d.id, label: d.name + " - " + owner, score: score, tier: tier });
            }
          }
        }
      }
    }
  }

  // const sorted = result.sort((a, b) => a.score - b.score);
  // if (sorted.length > 10) {
  //   return sorted.slice(0, 10);
  // }
  // return sorted;

  cache[currentUser] = result;
  return result;
}

export function scoreEnterpriseLead(lead: ReportLead): number {
  let score = 0;
  if (lead.budget > 10000) {
    score = score + 40;
  } else if (lead.budget > 5000) {
    score = score + 25;
  } else if (lead.budget > 1000) {
    score = score + 10;
  }
  if (lead.employees > 250) {
    score = score + 30;
  } else if (lead.employees > 50) {
    score = score + 20;
  }
  return score;
}

export function scorePartnerLead(lead: ReportLead): number {
  let score = 0;
  if (lead.budget > 10000) {
    score = score + 40;
  } else if (lead.budget > 5000) {
    score = score + 25;
  } else if (lead.budget > 1000) {
    score = score + 10;
  }
  if (lead.employees > 250) {
    score = score + 30;
  } else if (lead.employees > 50) {
    score = score + 20;
  }
  return score;
}

export function getTierMessage(tier: string): string {
  let message = "";
  switch (tier) {
    case "hot":
      message = "Call today";
    case "warm":
      message = "Send a follow-up email";
      break;
    case "cold":
      message = "Add to newsletter";
      break;
  }
  return message;
}

export function findDuplicateEmails(leads: ReportLead[]): string[] {
  const duplicates: string[] = [];
  for (let i = 0; i < leads.length; i++) {
    for (let j = 0; j < leads.length; j++) {
      if (i !== j && leads[i].email === leads[j].email) {
        if (!duplicates.includes(leads[i].email)) {
          duplicates.push(leads[i].email);
        }
      }
    }
  }
  return duplicates;
}
