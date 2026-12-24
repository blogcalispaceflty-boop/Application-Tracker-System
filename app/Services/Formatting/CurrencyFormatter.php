<?php

namespace App\Services\Formatting;

class CurrencyFormatter
{
    /**
     * Ensure free-text pay values (e.g. "28.50/hour", "24 - 28/hr", "75,000/year")
     * always display with a dollar sign. Values that already contain a currency
     * symbol, or contain no numbers (e.g. "Competitive"), are returned unchanged.
     */
    public static function withDollarSign(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);

        if ($trimmed === '' || str_contains($trimmed, '$') || preg_match('/\d/', $trimmed) !== 1) {
            return $trimmed;
        }

        if (preg_match('/\b(usd|eur|gbp|inr|cad|aud)\b|[€£₹¥]/iu', $trimmed) === 1) {
            return $trimmed;
        }

        return (string) preg_replace(
            '/(?<![\d.,\w])(\d[\d,]*+(?:\.\d++)?+k?+)(?!\s*(?:%|percent\b))/i',
            '\$$1',
            $trimmed,
        );
    }
}
