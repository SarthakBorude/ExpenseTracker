import { Category } from '@/constants/categories';

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

interface Expense {
    id: number;
    title: string;
    amount: number;
    date: string;
    category?: string;
}

interface SpendingData {
    expenses: Expense[];
    categories: Category[];
    income: number;
    currency: string;
}

function buildPrompt(data: SpendingData): string {
    const { expenses, categories, income, currency } = data;

    if (expenses.length === 0) {
        return 'The user has no expenses logged yet. Give a brief encouraging message to start tracking.';
    }

    const categoryTotals: Record<string, { name: string; total: number; count: number }> = {};
    let totalSpent = 0;

    expenses.forEach((exp) => {
        totalSpent += exp.amount;
        const catId = exp.category || 'other';
        const cat = categories.find((c) => c.id === catId);
        const catName = cat?.name || 'Other';

        if (!categoryTotals[catId]) {
            categoryTotals[catId] = { name: catName, total: 0, count: 0 };
        }
        categoryTotals[catId].total += exp.amount;
        categoryTotals[catId].count++;
    });

    const sorted = Object.values(categoryTotals).sort((a, b) => b.total - a.total);

    const breakdown = sorted
        .map(
            (c) =>
                `${c.name}: ${currency}${c.total.toLocaleString()} (${c.count} transactions, ${Math.round((c.total / totalSpent) * 100)}%)`
        )
        .join('\n');

    const dates = expenses
        .map((e) => new Date(e.date).getTime())
        .filter((d) => !isNaN(d));
    const dateRange =
        dates.length > 0
            ? `${new Date(Math.min(...dates)).toLocaleDateString()} to ${new Date(Math.max(...dates)).toLocaleDateString()}`
            : 'Unknown';

    return `You are a personal finance advisor analyzing a user's spending data. Give a brief, friendly summary (3-4 short bullet points max) of their spending habits. Be specific with numbers. Include one actionable tip.

User's Data:
- Monthly Income: ${currency}${income.toLocaleString()}
- Total Spent: ${currency}${totalSpent.toLocaleString()}
- Balance Remaining: ${currency}${(income - totalSpent).toLocaleString()}
- Period: ${dateRange}
- Total Transactions: ${expenses.length}

Category Breakdown:
${breakdown}

Rules:
- Keep it very short and conversational
- Use emoji for each bullet point
- Mention the top 2-3 spending categories
- If overspending, warn gently
- Give one specific, actionable saving tip
- Do NOT use markdown headers or bold text, just plain text with emoji bullets`;
}

export async function getSpendingInsights(data: SpendingData): Promise<string> {
    const prompt = buildPrompt(data);

    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content:
                        'You are a helpful, concise personal finance assistant. Keep responses under 150 words.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 300,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error('Groq API error:', response.status, errorText);
        throw new Error(`API request failed (${response.status})`);
    }

    const result = await response.json();
    return result.choices?.[0]?.message?.content || 'Unable to generate insights.';
}
