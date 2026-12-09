<?php

namespace App\Events;

use App\Models\Application;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ApplicationReceived implements ShouldBroadcast, ShouldDispatchAfterCommit
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Application $application) {}

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        $channels = [
            new PrivateChannel('ats.pipeline'),
        ];

        if ($this->application->property_id !== null) {
            $channels[] = new PrivateChannel("ats.property.{$this->application->property_id}");
        }

        return $channels;
    }

    public function broadcastAs(): string
    {
        return 'application.received';
    }

    /**
     * Broadcast non-PII summary metadata so live dashboards reload safely.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'application_ulid' => $this->application->ulid,
            'property_id' => $this->application->property_id,
            'job_requisition_id' => $this->application->job_requisition_id,
            'position_applied_for' => $this->application->position_applied_for,
            'stage' => $this->application->stage->value,
            'status' => $this->application->status->value,
            'source_portal' => $this->application->source_portal,
            'created_at' => $this->application->created_at?->toIso8601String(),
        ];
    }
}
