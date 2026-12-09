<?php

namespace App\Enums;

enum ApplicationStatus: string
{
    case New = 'new';
    case InReview = 'in_review';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case OfferAccepted = 'offer_accepted';
    case Rejected = 'rejected';
    case Withdrawn = 'withdrawn';

    public function label(): string
    {
        return match ($this) {
            self::New => 'New',
            self::InReview => 'In Review',
            self::InProgress => 'In Progress',
            self::Completed => 'Completed',
            self::OfferAccepted => 'Offer Accepted',
            self::Rejected => 'Rejected',
            self::Withdrawn => 'Withdrawn',
        };
    }
}
