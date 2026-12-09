<?php

namespace App\Enums;

enum PortalWebhookStatus: string
{
    case Received = 'received';
    case Processed = 'processed';
    case Duplicate = 'duplicate';
    case Failed = 'failed';
}
