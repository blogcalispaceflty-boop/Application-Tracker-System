<?php

namespace App\Services\Assessments;

use DOMDocument;
use ZipArchive;

class DocxQuestionParser
{
    /**
     * Parse a structured Skills Assessment .docx file into MCQ rows ready for AssessmentQuestion.
     *
     * @return array<int, array{
     *     department: string,
     *     category: string,
     *     difficulty: string,
     *     question_text: string,
     *     option_a: string,
     *     option_b: string,
     *     option_c: string,
     *     option_d: string,
     *     correct_option: string,
     *     marks: int,
     *     is_active: bool
     * }>
     */
    public function parse(string $docxPath, string $department): array
    {
        $zip = new ZipArchive;
        if ($zip->open($docxPath) !== true) {
            return [];
        }

        $xml = $zip->getFromName('word/document.xml');
        $zip->close();

        if ($xml === false) {
            return [];
        }

        $dom = new DOMDocument;
        $loaded = @$dom->loadXML($xml);
        if (! $loaded) {
            return [];
        }

        $lines = [];
        foreach ($dom->getElementsByTagName('p') as $paragraph) {
            $text = '';
            foreach ($paragraph->getElementsByTagName('t') as $node) {
                $text .= $node->textContent;
            }
            $cleaned = trim((string) preg_replace('/\s+/', ' ', $text));
            if ($cleaned !== '') {
                $lines[] = $cleaned;
            }
        }

        $rawQuestions = [];
        $answers = [];
        $currentCategory = 'General';
        $inAnswerGuide = false;

        $count = count($lines);
        for ($i = 0; $i < $count; $i++) {
            $line = $lines[$i];

            if (preg_match('/^(Answer\s+(Guide|Key)|1\s+[—-]\s+Multiple)/i', $line) === 1) {
                $inAnswerGuide = true;

                continue;
            }

            if ($inAnswerGuide) {
                if (preg_match_all('/\b(\d+)\.\s*([A-D])\b/', $line, $matches, PREG_SET_ORDER) > 0) {
                    foreach ($matches as $match) {
                        $answers[(int) $match[1]] = strtoupper($match[2]);
                    }
                }

                continue;
            }

            if (
                preg_match('/^(\d+)\.\s+([^\[]+)$/', $line, $sectionMatch) === 1
                && ! str_contains($line, '?')
                && strlen($sectionMatch[2]) < 85
            ) {
                $nextLine = $lines[$i + 1] ?? '';
                if (preg_match('/^A\.\s+/', $nextLine) !== 1) {
                    $currentCategory = trim($sectionMatch[2]);

                    continue;
                }
            }

            if (preg_match('/^(\d+)\.\s*\[Multiple\s+choice\]\s*(.+)$/i', $line, $qMatch) === 1) {
                $num = (int) $qMatch[1];
                $qText = trim($qMatch[2]);
                $opts = [];
                $j = $i + 1;

                while ($j < $count && count($opts) < 4) {
                    $optLine = $lines[$j];
                    if (preg_match('/^([A-D])\.\s*(.+)$/', $optLine, $optMatch) === 1) {
                        $opts[$optMatch[1]] = trim($optMatch[2]);
                        $j++;
                    } else {
                        break;
                    }
                }

                if (isset($opts['A'], $opts['B'], $opts['C'], $opts['D'])) {
                    $rawQuestions[$num] = [
                        'category' => $currentCategory,
                        'question_text' => $qText,
                        'option_a' => $opts['A'],
                        'option_b' => $opts['B'],
                        'option_c' => $opts['C'],
                        'option_d' => $opts['D'],
                    ];
                    $i = $j - 1;
                }
            }
        }

        $result = [];
        $index = 0;
        foreach ($rawQuestions as $num => $q) {
            if (! isset($answers[$num])) {
                continue;
            }

            $index++;
            // Distribute realistic difficulty tiers across the bank so tough-question shuffling works out of the box
            $difficulty = match (true) {
                $index % 3 === 0 => 'hard',
                $index % 3 === 1 => 'medium',
                default => 'easy',
            };

            $result[] = [
                'department' => $department,
                'category' => $q['category'],
                'difficulty' => $difficulty,
                'question_text' => $q['question_text'],
                'option_a' => $q['option_a'],
                'option_b' => $q['option_b'],
                'option_c' => $q['option_c'],
                'option_d' => $q['option_d'],
                'correct_option' => $answers[$num],
                'marks' => 1,
                'is_active' => true,
            ];
        }

        return $result;
    }
}
