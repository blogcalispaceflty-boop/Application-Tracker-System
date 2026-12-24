<?php

use App\Services\Formatting\CurrencyFormatter;

test('pay values get a dollar sign when it is missing', function (?string $input, ?string $expected): void {
    expect(CurrencyFormatter::withDollarSign($input))->toBe($expected);
})->with([
    'hourly' => ['28.50/hour', '$28.50/hour'],
    'hourly range' => ['24.00 - 28.00/hour', '$24.00 - $28.00/hour'],
    'dash range' => ['24-28 per hour', '$24-$28 per hour'],
    'annual' => ['75,000/year', '$75,000/year'],
    'thousands shorthand' => ['65k annually', '$65k annually'],
    'already formatted' => ['$24/hr', '$24/hr'],
    'no amount' => ['Competitive', 'Competitive'],
    'percentage untouched' => ['10% bonus', '10% bonus'],
    'other currency untouched' => ['USD 30/hr', 'USD 30/hr'],
    'null' => [null, null],
]);
