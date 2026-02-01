import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/prisma";

const MODEL_NAME = process.env.GEMINI_CHAT_MODEL ?? "gemini-2.5-flash";

const formatCurrency = (value) => {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Number(value.toFixed(2));
};

const formatDate = (date) => {
  if (!date) return null;
  try {
    return new Date(date).toISOString().split("T")[0];
  } catch {
    return null;
  }
};

const buildContext = async (userId) => {
  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) {
    return { error: "User not found" };
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [accounts, recentTransactions, budget, monthlyIncome, monthlyExpenses, topCategories] =
    await Promise.all([
      db.account.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      db.transaction.findMany({
        where: { userId: user.id },
        orderBy: { date: "desc" },
        take: 50,
        include: {
          account: {
            select: { name: true, type: true },
          },
        },
      }),
      db.budget.findUnique({
        where: { userId: user.id },
      }),
      db.transaction.aggregate({
        where: { userId: user.id, type: "INCOME", date: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { userId: user.id, type: "EXPENSE", date: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      db.transaction.groupBy({
        by: ["category"],
        where: { userId: user.id, type: "EXPENSE", date: { gte: startOfMonth } },
        _sum: { amount: true },
        orderBy: { _sum: { amount: "desc" } },
        take: 5,
      }),
    ]);

  const serializedAccounts = accounts.map((account) => ({
    id: account.id,
    name: account.name,
    type: account.type,
    balance: formatCurrency(account.balance.toNumber()),
    isDefault: account.isDefault,
  }));

  const totalBalance = serializedAccounts.reduce(
    (sum, account) => sum + account.balance,
    0
  );

  const serializedTransactions = recentTransactions.map((transaction) => ({
    id: transaction.id,
    date: formatDate(transaction.date),
    type: transaction.type,
    amount: formatCurrency(transaction.amount.toNumber()),
    category: transaction.category,
    description: transaction.description,
    account: transaction.account?.name ?? "Unknown",
  }));

  return {
    user: {
      name: user.name ?? "Customer",
      email: user.email,
    },
    accounts: serializedAccounts,
    totalBalance: formatCurrency(totalBalance),
    budget: budget
      ? {
          amount: formatCurrency(budget.amount.toNumber()),
          lastAlertSent: formatDate(budget.lastAlertSent),
        }
      : null,
    monthlySnapshot: {
      income: formatCurrency(monthlyIncome._sum.amount?.toNumber() ?? 0),
      expenses: formatCurrency(monthlyExpenses._sum.amount?.toNumber() ?? 0),
      topCategories: topCategories.map((category) => ({
        name: category.category,
        amount: formatCurrency(category._sum.amount?.toNumber() ?? 0),
      })),
    },
    recentTransactions: serializedTransactions,
  };
};

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const messages = Array.isArray(payload?.messages) ? payload.messages : null;
  if (!messages || messages.length === 0) {
    return Response.json({ error: "Messages are required" }, { status: 400 });
  }

  const context = await buildContext(userId);
  if (context?.error) {
    return Response.json({ error: context.error }, { status: 404 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return Response.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const conversation = messages
    .filter((message) => message?.content)
    .map((message) => {
      const role = message.role === "assistant" ? "Coach" : "User";
      return `${role}: ${message.content}`;
    })
    .join("\n");

  const systemPrompt = `You are an AI-powered financial coach for a banking dashboard.
Use the context to give concise, actionable, and friendly guidance.
Be precise with numbers and reference recent transactions or accounts when relevant.
Format responses for readability using short paragraphs, bullet points, and headings when helpful.
If you emphasize a term, wrap it in **double asterisks** for bold.
If the user asks for something that requires action (like creating a transaction),
explain what you would do and ask for confirmation.`;

  const prompt = `${systemPrompt}

Context (JSON):
${JSON.stringify(context, null, 2)}

Conversation:
${conversation}

Coach:`;

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();

    return Response.json({ reply: text });
  } catch (error) {
    console.error("Coach chat error:", error);
    return Response.json(
      { error: "Unable to generate a response right now." },
      { status: 500 }
    );
  }
}
