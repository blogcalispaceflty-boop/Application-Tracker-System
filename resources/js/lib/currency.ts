/**
 * Mirror of App\Services\Formatting\CurrencyFormatter::withDollarSign() for
 * live previews before a pay value is saved (e.g. "28.50/hour" → "$28.50/hour").
 */
export function withDollarSign(value: string | null | undefined): string {
    const trimmed = (value ?? '').trim();

    if (trimmed === '' || trimmed.includes('$') || !/\d/.test(trimmed)) {
        return trimmed;
    }

    if (/\b(usd|eur|gbp|inr|cad|aud)\b|[€£₹¥]/i.test(trimmed)) {
        return trimmed;
    }

    return trimmed.replace(
        /(?<![\d.,\w])(\d[\d,]*(?:\.\d+)?k?)(?![\d.,]|\s*(?:%|percent\b))/gi,
        (amount) => `$${amount}`,
    );
}

